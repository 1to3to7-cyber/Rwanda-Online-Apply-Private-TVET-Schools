from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from app.database import get_db
from app.utils.auth import get_current_user, require_role, generate_school_code
from datetime import datetime

router = APIRouter(prefix="/api/school-admin", tags=["School Admin"])


class VerifyCode(BaseModel):
    verification_code: str


class SchoolProfileUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    province: str | None = None
    district: str | None = None
    sector: str | None = None
    address: str | None = None
    phone: str | None = None
    email: str | None = None
    website: str | None = None


class ProgramCreate(BaseModel):
    name: str
    description: str | None = None
    duration: str | None = None
    level: str | None = None
    requirements: str | None = None
    capacity: int = 0
    tuition_fee: float | None = None
    deadline: str | None = None


class ProgramUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    duration: str | None = None
    level: str | None = None
    requirements: str | None = None
    capacity: int | None = None
    tuition_fee: float | None = None
    deadline: str | None = None
    is_active: bool | None = None


class ReviewApplication(BaseModel):
    status: str
    admin_comments: str | None = None


def get_school_for_admin(db, user_id: int):
    school = db.execute("SELECT * FROM schools WHERE admin_user_id = ?", (user_id,)).fetchone()
    if not school:
        raise HTTPException(status_code=404, detail="No school found for this admin")
    return school


@router.post("/verify")
async def verify_school(data: VerifyCode, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        if school["status"] == "approved":
            raise HTTPException(status_code=400, detail="School is already verified")
        if school["verification_code"] != data.verification_code:
            raise HTTPException(status_code=400, detail="Invalid verification code")

        school_code = generate_school_code(school["id"])
        db.execute(
            "UPDATE schools SET status = 'approved', code = ?, verified_at = datetime('now') WHERE id = ?",
            (school_code, school["id"])
        )

        db.execute(
            "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)",
            (current_user["user_id"], "School Verified",
             f"Your school has been verified. School code: {school_code}", "success")
        )

        return {"message": "School verified successfully", "school_code": school_code}


@router.get("/school")
async def get_school_profile(current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        return dict(school)


@router.put("/school")
async def update_school_profile(data: SchoolProfileUpdate, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])

        updates = []
        values = []
        for field in ["name", "description", "province", "district", "sector", "address", "phone", "email", "website"]:
            val = getattr(data, field, None)
            if val is not None:
                updates.append(f"{field} = ?")
                values.append(val)

        if updates:
            updates.append("updated_at = datetime('now')")
            values.append(school["id"])
            db.execute(f"UPDATE schools SET {', '.join(updates)} WHERE id = ?", values)

        return {"message": "School profile updated successfully"}


@router.post("/programs")
async def create_program(data: ProgramCreate, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        if school["status"] != "approved":
            raise HTTPException(status_code=400, detail="School must be approved before adding programs")

        cursor = db.execute(
            """INSERT INTO programs (school_id, name, description, duration, level, requirements, capacity, tuition_fee, deadline)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (school["id"], data.name, data.description, data.duration, data.level,
             data.requirements, data.capacity, data.tuition_fee, data.deadline)
        )
        return {"id": cursor.lastrowid, "message": "Program created successfully"}


@router.get("/programs")
async def list_programs(current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        programs = db.execute(
            "SELECT * FROM programs WHERE school_id = ? ORDER BY created_at DESC",
            (school["id"],)
        ).fetchall()
        return [dict(p) for p in programs]


@router.get("/programs/{program_id}")
async def get_program(program_id: int, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        program = db.execute(
            "SELECT * FROM programs WHERE id = ? AND school_id = ?",
            (program_id, school["id"])
        ).fetchone()
        if not program:
            raise HTTPException(status_code=404, detail="Program not found")
        return dict(program)


@router.put("/programs/{program_id}")
async def update_program(program_id: int, data: ProgramUpdate, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        program = db.execute("SELECT id FROM programs WHERE id = ? AND school_id = ?",
                             (program_id, school["id"])).fetchone()
        if not program:
            raise HTTPException(status_code=404, detail="Program not found")

        updates = []
        values = []
        for field in ["name", "description", "duration", "level", "requirements", "capacity", "tuition_fee", "deadline"]:
            val = getattr(data, field, None)
            if val is not None:
                updates.append(f"{field} = ?")
                values.append(val)

        if data.is_active is not None:
            updates.append("is_active = ?")
            values.append(1 if data.is_active else 0)

        if updates:
            updates.append("updated_at = datetime('now')")
            values.append(program_id)
            db.execute(f"UPDATE programs SET {', '.join(updates)} WHERE id = ?", values)

        return {"message": "Program updated successfully"}


@router.delete("/programs/{program_id}")
async def delete_program(program_id: int, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        program = db.execute("SELECT id FROM programs WHERE id = ? AND school_id = ?",
                             (program_id, school["id"])).fetchone()
        if not program:
            raise HTTPException(status_code=404, detail="Program not found")

        active_apps = db.execute(
            "SELECT COUNT(*) as count FROM applications WHERE program_id = ? AND status IN ('pending', 'under_review')",
            (program_id,)
        ).fetchone()["count"]
        if active_apps > 0:
            raise HTTPException(status_code=400, detail="Cannot delete program with active applications")

        db.execute("DELETE FROM programs WHERE id = ?", (program_id,))
        return {"message": "Program deleted successfully"}


@router.get("/applications")
async def list_school_applications(
    current_user: dict = Depends(require_role("school_admin")),
    status: str | None = Query(None),
    program_id: int | None = Query(None)
):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])

        query = """SELECT a.*, p.name as program_name, u.full_name as student_name, u.email as student_email
                   FROM applications a
                   JOIN programs p ON a.program_id = p.id
                   JOIN users u ON a.student_id = u.id
                   WHERE a.school_id = ?"""
        params: list = [school["id"]]

        if status:
            query += " AND a.status = ?"
            params.append(status)
        if program_id:
            query += " AND a.program_id = ?"
            params.append(program_id)

        query += " ORDER BY a.submitted_at DESC"
        apps = db.execute(query, params).fetchall()
        return [dict(a) for a in apps]


@router.get("/applications/{app_id}")
async def get_school_application(app_id: int, current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        app = db.execute(
            """SELECT a.*, p.name as program_name, p.description as program_description,
                      u.full_name as student_name, u.email as student_email, u.phone as student_phone
               FROM applications a
               JOIN programs p ON a.program_id = p.id
               JOIN users u ON a.student_id = u.id
               WHERE a.id = ? AND a.school_id = ?""",
            (app_id, school["id"])
        ).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")

        result = dict(app)

        docs = db.execute(
            "SELECT id, name, file_type, file_size, uploaded_at FROM documents WHERE application_id = ? OR (user_id = ? AND application_id IS NULL)",
            (app_id, app["student_id"])
        ).fetchall()
        result["documents"] = [dict(d) for d in docs]

        profile = db.execute("SELECT * FROM student_profiles WHERE user_id = ?", (app["student_id"],)).fetchone()
        if profile:
            result["student_profile"] = dict(profile)

        return result


@router.put("/applications/{app_id}/review")
async def review_application(app_id: int, data: ReviewApplication, current_user: dict = Depends(require_role("school_admin"))):
    if data.status not in ["accepted", "rejected", "under_review"]:
        raise HTTPException(status_code=400, detail="Status must be 'accepted', 'rejected', or 'under_review'")

    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])
        app = db.execute("SELECT * FROM applications WHERE id = ? AND school_id = ?",
                         (app_id, school["id"])).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")

        db.execute(
            "UPDATE applications SET status = ?, admin_comments = ?, reviewed_at = datetime('now'), reviewed_by = ? WHERE id = ?",
            (data.status, data.admin_comments, current_user["user_id"], app_id)
        )

        if data.status == "accepted":
            db.execute(
                "UPDATE programs SET enrolled = enrolled + 1 WHERE id = ?",
                (app["program_id"],)
            )

        program = db.execute("SELECT name FROM programs WHERE id = ?", (app["program_id"],)).fetchone()
        status_text = data.status.replace("_", " ").title()
        db.execute(
            "INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)",
            (app["student_id"], f"Application {status_text}",
             f"Your application {app['application_number']} for {program['name']} has been {status_text.lower()}." +
             (f" Comment: {data.admin_comments}" if data.admin_comments else ""),
             "success" if data.status == "accepted" else "warning" if data.status == "rejected" else "info",
             f"/student/applications/{app_id}")
        )

        return {"message": f"Application {status_text.lower()} successfully"}


@router.get("/dashboard")
async def school_dashboard(current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])

        total_programs = db.execute("SELECT COUNT(*) as count FROM programs WHERE school_id = ?",
                                    (school["id"],)).fetchone()["count"]
        active_programs = db.execute("SELECT COUNT(*) as count FROM programs WHERE school_id = ? AND is_active = 1",
                                     (school["id"],)).fetchone()["count"]
        total_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE school_id = ?",
                                (school["id"],)).fetchone()["count"]
        pending_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE school_id = ? AND status = 'pending'",
                                  (school["id"],)).fetchone()["count"]
        accepted_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE school_id = ? AND status = 'accepted'",
                                   (school["id"],)).fetchone()["count"]
        rejected_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE school_id = ? AND status = 'rejected'",
                                   (school["id"],)).fetchone()["count"]

        recent_apps = db.execute(
            """SELECT a.id, a.application_number, a.status, a.submitted_at,
                      p.name as program_name, u.full_name as student_name
               FROM applications a
               JOIN programs p ON a.program_id = p.id
               JOIN users u ON a.student_id = u.id
               WHERE a.school_id = ?
               ORDER BY a.submitted_at DESC LIMIT 10""",
            (school["id"],)
        ).fetchall()

        programs_stats = db.execute(
            """SELECT p.id, p.name, p.capacity, p.enrolled,
                      COUNT(a.id) as total_applications
               FROM programs p
               LEFT JOIN applications a ON p.id = a.program_id
               WHERE p.school_id = ?
               GROUP BY p.id
               ORDER BY total_applications DESC""",
            (school["id"],)
        ).fetchall()

        return {
            "school": dict(school),
            "stats": {
                "total_programs": total_programs,
                "active_programs": active_programs,
                "total_applications": total_apps,
                "pending_applications": pending_apps,
                "accepted_applications": accepted_apps,
                "rejected_applications": rejected_apps
            },
            "recent_applications": [dict(a) for a in recent_apps],
            "programs_stats": [dict(p) for p in programs_stats]
        }


@router.get("/reports")
async def school_reports(current_user: dict = Depends(require_role("school_admin"))):
    with get_db() as db:
        school = get_school_for_admin(db, current_user["user_id"])

        monthly_apps = db.execute(
            """SELECT strftime('%Y-%m', submitted_at) as month, COUNT(*) as count,
                      SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
                      SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
               FROM applications WHERE school_id = ?
               GROUP BY month ORDER BY month DESC LIMIT 12""",
            (school["id"],)
        ).fetchall()

        program_breakdown = db.execute(
            """SELECT p.name, COUNT(a.id) as total,
                      SUM(CASE WHEN a.status = 'accepted' THEN 1 ELSE 0 END) as accepted,
                      SUM(CASE WHEN a.status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                      SUM(CASE WHEN a.status = 'pending' THEN 1 ELSE 0 END) as pending
               FROM programs p
               LEFT JOIN applications a ON p.id = a.program_id
               WHERE p.school_id = ?
               GROUP BY p.id""",
            (school["id"],)
        ).fetchall()

        return {
            "monthly_applications": [dict(m) for m in monthly_apps],
            "program_breakdown": [dict(p) for p in program_breakdown]
        }
