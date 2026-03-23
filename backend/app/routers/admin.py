from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from app.database import get_db
from app.utils.auth import require_role, generate_verification_code, generate_school_code
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/api/admin", tags=["Platform Admin"])


class UserUpdate(BaseModel):
    is_active: bool | None = None
    role: str | None = None


class SchoolAction(BaseModel):
    action: str
    reason: str | None = None


class AnnouncementCreate(BaseModel):
    title: str
    content: str


class AnnouncementUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    is_active: bool | None = None


class SettingsUpdate(BaseModel):
    settings: dict[str, str]


@router.get("/dashboard")
async def admin_dashboard(current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        total_users = db.execute("SELECT COUNT(*) as count FROM users").fetchone()["count"]
        total_students = db.execute("SELECT COUNT(*) as count FROM users WHERE role = 'student'").fetchone()["count"]
        total_school_admins = db.execute("SELECT COUNT(*) as count FROM users WHERE role = 'school_admin'").fetchone()["count"]
        total_schools = db.execute("SELECT COUNT(*) as count FROM schools").fetchone()["count"]
        pending_schools = db.execute("SELECT COUNT(*) as count FROM schools WHERE status = 'pending'").fetchone()["count"]
        approved_schools = db.execute("SELECT COUNT(*) as count FROM schools WHERE status = 'approved'").fetchone()["count"]
        total_programs = db.execute("SELECT COUNT(*) as count FROM programs").fetchone()["count"]
        total_applications = db.execute("SELECT COUNT(*) as count FROM applications").fetchone()["count"]
        pending_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE status = 'pending'").fetchone()["count"]
        accepted_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE status = 'accepted'").fetchone()["count"]
        rejected_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE status = 'rejected'").fetchone()["count"]

        recent_schools = db.execute(
            "SELECT id, name, status, created_at FROM schools ORDER BY created_at DESC LIMIT 5"
        ).fetchall()

        recent_apps = db.execute(
            """SELECT a.id, a.application_number, a.status, a.submitted_at,
                      u.full_name as student_name, s.name as school_name, p.name as program_name
               FROM applications a
               JOIN users u ON a.student_id = u.id
               JOIN schools s ON a.school_id = s.id
               JOIN programs p ON a.program_id = p.id
               ORDER BY a.submitted_at DESC LIMIT 10"""
        ).fetchall()

        monthly_registrations = db.execute(
            """SELECT strftime('%Y-%m', created_at) as month,
                      SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students,
                      SUM(CASE WHEN role = 'school_admin' THEN 1 ELSE 0 END) as school_admins
               FROM users GROUP BY month ORDER BY month DESC LIMIT 6"""
        ).fetchall()

        return {
            "stats": {
                "total_users": total_users,
                "total_students": total_students,
                "total_school_admins": total_school_admins,
                "total_schools": total_schools,
                "pending_schools": pending_schools,
                "approved_schools": approved_schools,
                "total_programs": total_programs,
                "total_applications": total_applications,
                "pending_applications": pending_apps,
                "accepted_applications": accepted_apps,
                "rejected_applications": rejected_apps
            },
            "recent_schools": [dict(s) for s in recent_schools],
            "recent_applications": [dict(a) for a in recent_apps],
            "monthly_registrations": [dict(m) for m in monthly_registrations]
        }


@router.get("/users")
async def list_users(
    current_user: dict = Depends(require_role("platform_admin")),
    role: str | None = Query(None),
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100)
):
    with get_db() as db:
        query = "SELECT id, email, role, full_name, phone, is_active, created_at FROM users WHERE 1=1"
        count_query = "SELECT COUNT(*) as count FROM users WHERE 1=1"
        params: list = []
        count_params: list = []

        if role:
            query += " AND role = ?"
            count_query += " AND role = ?"
            params.append(role)
            count_params.append(role)
        if search:
            query += " AND (full_name LIKE ? OR email LIKE ?)"
            count_query += " AND (full_name LIKE ? OR email LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
            count_params.extend([f"%{search}%", f"%{search}%"])

        total = db.execute(count_query, count_params).fetchone()["count"]

        query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
        params.extend([per_page, (page - 1) * per_page])

        users = db.execute(query, params).fetchall()
        return {
            "users": [dict(u) for u in users],
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }


@router.get("/users/{user_id}")
async def get_user(user_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        user = db.execute(
            "SELECT id, email, role, full_name, phone, is_active, created_at FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        result = dict(user)

        if user["role"] == "student":
            profile = db.execute("SELECT * FROM student_profiles WHERE user_id = ?", (user_id,)).fetchone()
            if profile:
                result["profile"] = dict(profile)
            apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE student_id = ?", (user_id,)).fetchone()
            result["applications_count"] = apps["count"]

        elif user["role"] == "school_admin":
            school = db.execute("SELECT * FROM schools WHERE admin_user_id = ?", (user_id,)).fetchone()
            if school:
                result["school"] = dict(school)

        return result


@router.put("/users/{user_id}")
async def update_user(user_id: int, data: UserUpdate, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        user = db.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        updates = []
        values = []
        if data.is_active is not None:
            updates.append("is_active = ?")
            values.append(1 if data.is_active else 0)
        if data.role is not None:
            updates.append("role = ?")
            values.append(data.role)

        if updates:
            values.append(user_id)
            db.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", values)

        action = "activated" if data.is_active else "deactivated" if data.is_active is not None else "updated"
        db.execute(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
            (user_id, f"Account {action.title()}", f"Your account has been {action} by the platform administrator.", "info")
        )

        return {"message": f"User {action} successfully"}


@router.delete("/users/{user_id}")
async def delete_user(user_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    if user_id == current_user["user_id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    with get_db() as db:
        user = db.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        db.execute("DELETE FROM users WHERE id = ?", (user_id,))
        return {"message": "User deleted successfully"}


@router.get("/schools")
async def list_schools(
    current_user: dict = Depends(require_role("platform_admin")),
    status: str | None = Query(None),
    search: str | None = Query(None)
):
    with get_db() as db:
        query = """SELECT s.*, u.full_name as admin_name, u.email as admin_email,
                          (SELECT COUNT(*) FROM programs WHERE school_id = s.id) as program_count,
                          (SELECT COUNT(*) FROM applications WHERE school_id = s.id) as application_count
                   FROM schools s JOIN users u ON s.admin_user_id = u.id WHERE 1=1"""
        params: list = []
        if status:
            query += " AND s.status = ?"
            params.append(status)
        if search:
            query += " AND (s.name LIKE ? OR s.code LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
        query += " ORDER BY s.created_at DESC"
        schools = db.execute(query, params).fetchall()
        return [dict(s) for s in schools]


@router.get("/schools/{school_id}")
async def get_school_detail(school_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        school = db.execute(
            """SELECT s.*, u.full_name as admin_name, u.email as admin_email
               FROM schools s JOIN users u ON s.admin_user_id = u.id WHERE s.id = ?""",
            (school_id,)
        ).fetchone()
        if not school:
            raise HTTPException(status_code=404, detail="School not found")

        result = dict(school)
        programs = db.execute("SELECT * FROM programs WHERE school_id = ?", (school_id,)).fetchall()
        result["programs"] = [dict(p) for p in programs]

        apps_count = db.execute("SELECT COUNT(*) as count FROM applications WHERE school_id = ?", (school_id,)).fetchone()
        result["total_applications"] = apps_count["count"]

        return result


@router.put("/schools/{school_id}/approve")
async def approve_school(school_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        school = db.execute("SELECT * FROM schools WHERE id = ?", (school_id,)).fetchone()
        if not school:
            raise HTTPException(status_code=404, detail="School not found")

        school_code = generate_school_code(school_id)
        db.execute(
            "UPDATE schools SET status = 'approved', code = ?, verified_at = datetime('now') WHERE id = ?",
            (school_code, school_id)
        )

        db.execute(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
            (school["admin_user_id"], "School Approved",
             f"Your school '{school['name']}' has been approved. School code: {school_code}", "success")
        )

        return {"message": "School approved", "school_code": school_code}


@router.put("/schools/{school_id}/reject")
async def reject_school(school_id: int, data: SchoolAction, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        school = db.execute("SELECT * FROM schools WHERE id = ?", (school_id,)).fetchone()
        if not school:
            raise HTTPException(status_code=404, detail="School not found")

        db.execute(
            "UPDATE schools SET status = 'rejected', rejection_reason = ? WHERE id = ?",
            (data.reason, school_id)
        )

        db.execute(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
            (school["admin_user_id"], "School Registration Rejected",
             f"Your school registration has been rejected." + (f" Reason: {data.reason}" if data.reason else ""),
             "warning")
        )

        return {"message": "School rejected"}


@router.post("/schools/{school_id}/verification-code")
async def generate_school_verification_code(school_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        school = db.execute("SELECT * FROM schools WHERE id = ?", (school_id,)).fetchone()
        if not school:
            raise HTTPException(status_code=404, detail="School not found")

        if school["status"] == "approved":
            raise HTTPException(status_code=400, detail="School is already approved")

        wait_hours = db.execute(
            "SELECT value FROM platform_settings WHERE key = 'verification_wait_hours'"
        ).fetchone()
        wait_h = int(wait_hours["value"]) if wait_hours else 24

        created = datetime.fromisoformat(school["created_at"])
        if datetime.now() - created < timedelta(hours=wait_h):
            remaining = timedelta(hours=wait_h) - (datetime.now() - created)
            hours_left = remaining.total_seconds() / 3600
            raise HTTPException(
                status_code=400,
                detail=f"Must wait {wait_h} hours after registration. {hours_left:.1f} hours remaining."
            )

        code = generate_verification_code()
        db.execute(
            "UPDATE schools SET verification_code = ?, verification_code_generated_at = datetime('now') WHERE id = ?",
            (code, school_id)
        )

        db.execute(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
            (school["admin_user_id"], "Verification Code Generated",
             f"Your verification code is: {code}. Please enter it to complete verification.", "info")
        )

        return {"message": "Verification code generated", "code": code}


@router.get("/applications")
async def list_all_applications(
    current_user: dict = Depends(require_role("platform_admin")),
    status: str | None = Query(None),
    school_id: int | None = Query(None),
    search: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100)
):
    with get_db() as db:
        query = """SELECT a.*, p.name as program_name, u.full_name as student_name,
                          u.email as student_email, s.name as school_name
                   FROM applications a
                   JOIN programs p ON a.program_id = p.id
                   JOIN users u ON a.student_id = u.id
                   JOIN schools s ON a.school_id = s.id
                   WHERE 1=1"""
        count_query = "SELECT COUNT(*) as count FROM applications a WHERE 1=1"
        params: list = []
        count_params: list = []

        if status:
            query += " AND a.status = ?"
            count_query += " AND a.status = ?"
            params.append(status)
            count_params.append(status)
        if school_id:
            query += " AND a.school_id = ?"
            count_query += " AND a.school_id = ?"
            params.append(school_id)
            count_params.append(school_id)
        if search:
            query += " AND (a.application_number LIKE ? OR u.full_name LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])

        total = db.execute(count_query, count_params).fetchone()["count"]

        query += " ORDER BY a.submitted_at DESC LIMIT ? OFFSET ?"
        params.extend([per_page, (page - 1) * per_page])

        apps = db.execute(query, params).fetchall()
        return {
            "applications": [dict(a) for a in apps],
            "total": total,
            "page": page,
            "per_page": per_page
        }


@router.post("/announcements")
async def create_announcement(data: AnnouncementCreate, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO announcements (admin_id, title, content) VALUES (?, ?, ?)",
            (current_user["user_id"], data.title, data.content)
        )
        return {"id": cursor.lastrowid, "message": "Announcement created"}


@router.get("/announcements")
async def list_announcements(current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        announcements = db.execute(
            "SELECT a.*, u.full_name as author FROM announcements a JOIN users u ON a.admin_id = u.id ORDER BY a.created_at DESC"
        ).fetchall()
        return [dict(a) for a in announcements]


@router.put("/announcements/{ann_id}")
async def update_announcement(ann_id: int, data: AnnouncementUpdate, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        ann = db.execute("SELECT id FROM announcements WHERE id = ?", (ann_id,)).fetchone()
        if not ann:
            raise HTTPException(status_code=404, detail="Announcement not found")

        updates = []
        values = []
        if data.title is not None:
            updates.append("title = ?")
            values.append(data.title)
        if data.content is not None:
            updates.append("content = ?")
            values.append(data.content)
        if data.is_active is not None:
            updates.append("is_active = ?")
            values.append(1 if data.is_active else 0)

        if updates:
            values.append(ann_id)
            db.execute(f"UPDATE announcements SET {', '.join(updates)} WHERE id = ?", values)

        return {"message": "Announcement updated"}


@router.delete("/announcements/{ann_id}")
async def delete_announcement(ann_id: int, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        db.execute("DELETE FROM announcements WHERE id = ?", (ann_id,))
        return {"message": "Announcement deleted"}


@router.get("/analytics")
async def get_analytics(current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        monthly_apps = db.execute(
            """SELECT strftime('%Y-%m', submitted_at) as month, COUNT(*) as total,
                      SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
                      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
               FROM applications GROUP BY month ORDER BY month DESC LIMIT 12"""
        ).fetchall()

        monthly_users = db.execute(
            """SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as total,
                      SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students,
                      SUM(CASE WHEN role = 'school_admin' THEN 1 ELSE 0 END) as school_admins
               FROM users GROUP BY month ORDER BY month DESC LIMIT 12"""
        ).fetchall()

        top_schools = db.execute(
            """SELECT s.name, COUNT(a.id) as total_applications,
                      SUM(CASE WHEN a.status = 'accepted' THEN 1 ELSE 0 END) as accepted
               FROM schools s
               LEFT JOIN applications a ON s.id = a.school_id
               WHERE s.status = 'approved'
               GROUP BY s.id
               ORDER BY total_applications DESC LIMIT 10"""
        ).fetchall()

        top_programs = db.execute(
            """SELECT p.name, s.name as school_name, COUNT(a.id) as total_applications
               FROM programs p
               JOIN schools s ON p.school_id = s.id
               LEFT JOIN applications a ON p.id = a.program_id
               GROUP BY p.id
               ORDER BY total_applications DESC LIMIT 10"""
        ).fetchall()

        province_distribution = db.execute(
            """SELECT COALESCE(province, 'Unknown') as province, COUNT(*) as count
               FROM schools WHERE status = 'approved'
               GROUP BY province ORDER BY count DESC"""
        ).fetchall()

        return {
            "monthly_applications": [dict(m) for m in monthly_apps],
            "monthly_users": [dict(m) for m in monthly_users],
            "top_schools": [dict(s) for s in top_schools],
            "top_programs": [dict(p) for p in top_programs],
            "province_distribution": [dict(p) for p in province_distribution]
        }


@router.get("/settings")
async def get_settings(current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        settings = db.execute("SELECT key, value FROM platform_settings").fetchall()
        return {s["key"]: s["value"] for s in settings}


@router.put("/settings")
async def update_settings(data: SettingsUpdate, current_user: dict = Depends(require_role("platform_admin"))):
    with get_db() as db:
        for key, value in data.settings.items():
            db.execute(
                "INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))",
                (key, value)
            )
        return {"message": "Settings updated"}
