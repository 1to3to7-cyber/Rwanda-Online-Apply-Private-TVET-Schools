from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Query
from pydantic import BaseModel
from app.database import get_db
from app.utils.auth import get_current_user, require_role, generate_application_number
import os
import uuid
from datetime import datetime

router = APIRouter(prefix="/api/students", tags=["Students"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data", "uploads"))


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    date_of_birth: str | None = None
    gender: str | None = None
    national_id: str | None = None
    province: str | None = None
    district: str | None = None
    sector: str | None = None
    education_level: str | None = None
    previous_school: str | None = None
    graduation_year: str | None = None
    bio: str | None = None


class ApplicationSubmit(BaseModel):
    program_id: int
    motivation_letter: str | None = None
    document_ids: list[int] | None = None


@router.get("/profile")
async def get_profile(current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        user = db.execute("SELECT id, email, full_name, phone, created_at FROM users WHERE id = ?",
                          (current_user["user_id"],)).fetchone()
        profile = db.execute("SELECT * FROM student_profiles WHERE user_id = ?",
                             (current_user["user_id"],)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        result = dict(user)
        if profile:
            result["profile"] = dict(profile)
        return result


@router.put("/profile")
async def update_profile(data: ProfileUpdate, current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        if data.full_name or data.phone:
            updates = []
            values = []
            if data.full_name:
                updates.append("full_name = ?")
                values.append(data.full_name)
            if data.phone:
                updates.append("phone = ?")
                values.append(data.phone)
            values.append(current_user["user_id"])
            db.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", values)

        profile_fields = ["date_of_birth", "gender", "national_id", "province", "district",
                          "sector", "education_level", "previous_school", "graduation_year", "bio"]
        updates = []
        values = []
        for field in profile_fields:
            val = getattr(data, field, None)
            if val is not None:
                updates.append(f"{field} = ?")
                values.append(val)

        if updates:
            updates.append("updated_at = datetime('now')")
            values.append(current_user["user_id"])
            db.execute(f"UPDATE student_profiles SET {', '.join(updates)} WHERE user_id = ?", values)

        return {"message": "Profile updated successfully"}


@router.post("/documents")
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(require_role("student"))
):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    ext = os.path.splitext(file.filename or "file")[1]
    unique_name = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    with get_db() as db:
        cursor = db.execute(
            "INSERT INTO documents (user_id, name, file_path, file_type, file_size) VALUES (?, ?, ?, ?, ?)",
            (current_user["user_id"], file.filename, file_path, file.content_type, len(content))
        )
        return {
            "id": cursor.lastrowid,
            "name": file.filename,
            "file_type": file.content_type,
            "file_size": len(content),
            "message": "Document uploaded successfully"
        }


@router.get("/documents")
async def list_documents(current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        docs = db.execute(
            "SELECT id, name, file_type, file_size, uploaded_at FROM documents WHERE user_id = ?",
            (current_user["user_id"],)
        ).fetchall()
        return [dict(d) for d in docs]


@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: int, current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        doc = db.execute("SELECT * FROM documents WHERE id = ? AND user_id = ?",
                         (doc_id, current_user["user_id"])).fetchone()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
        if os.path.exists(doc["file_path"]):
            os.remove(doc["file_path"])
        db.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
        return {"message": "Document deleted"}


@router.post("/applications")
async def submit_application(data: ApplicationSubmit, current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        program = db.execute(
            "SELECT p.*, s.id as school_id, s.status as school_status FROM programs p JOIN schools s ON p.school_id = s.id WHERE p.id = ? AND p.is_active = 1",
            (data.program_id,)
        ).fetchone()
        if not program:
            raise HTTPException(status_code=404, detail="Program not found or inactive")
        if program["school_status"] != "approved":
            raise HTTPException(status_code=400, detail="School is not approved")

        existing = db.execute(
            "SELECT id FROM applications WHERE student_id = ? AND program_id = ? AND status != 'rejected'",
            (current_user["user_id"], data.program_id)
        ).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="You have already applied to this program")

        if program["capacity"] > 0 and program["enrolled"] >= program["capacity"]:
            raise HTTPException(status_code=400, detail="Program is at full capacity")

        app_number = generate_application_number()
        cursor = db.execute(
            """INSERT INTO applications (application_number, student_id, program_id, school_id, motivation_letter)
               VALUES (?, ?, ?, ?, ?)""",
            (app_number, current_user["user_id"], data.program_id, program["school_id"], data.motivation_letter)
        )
        app_id = cursor.lastrowid

        if data.document_ids:
            for doc_id in data.document_ids:
                db.execute("UPDATE documents SET application_id = ? WHERE id = ? AND user_id = ?",
                           (app_id, doc_id, current_user["user_id"]))

        db.execute(
            "INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)",
            (current_user["user_id"], "Application Submitted",
             f"Your application {app_number} has been submitted successfully.",
             "success", f"/student/applications/{app_id}")
        )

        school_admin = db.execute("SELECT admin_user_id FROM schools WHERE id = ?", (program["school_id"],)).fetchone()
        if school_admin:
            db.execute(
                "INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)",
                (school_admin["admin_user_id"], "New Application Received",
                 f"New application {app_number} received for {program['name']}.",
                 "info", f"/school/applications/{app_id}")
            )

        return {"id": app_id, "application_number": app_number, "message": "Application submitted successfully"}


@router.get("/applications")
async def list_applications(current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        apps = db.execute(
            """SELECT a.*, p.name as program_name, p.duration, p.level, s.name as school_name
               FROM applications a
               JOIN programs p ON a.program_id = p.id
               JOIN schools s ON a.school_id = s.id
               WHERE a.student_id = ?
               ORDER BY a.submitted_at DESC""",
            (current_user["user_id"],)
        ).fetchall()
        return [dict(a) for a in apps]


@router.get("/applications/{app_id}")
async def get_application(app_id: int, current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        app = db.execute(
            """SELECT a.*, p.name as program_name, p.description as program_description,
                      p.duration, p.level, p.requirements, p.tuition_fee,
                      s.name as school_name, s.address as school_address, s.phone as school_phone
               FROM applications a
               JOIN programs p ON a.program_id = p.id
               JOIN schools s ON a.school_id = s.id
               WHERE a.id = ? AND a.student_id = ?""",
            (app_id, current_user["user_id"])
        ).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")

        docs = db.execute(
            "SELECT id, name, file_type, file_size, uploaded_at FROM documents WHERE application_id = ?",
            (app_id,)
        ).fetchall()

        result = dict(app)
        result["documents"] = [dict(d) for d in docs]
        return result


@router.get("/notifications")
async def list_notifications(
    current_user: dict = Depends(require_role("student")),
    unread_only: bool = Query(False)
):
    with get_db() as db:
        query = "SELECT * FROM notifications WHERE user_id = ?"
        params: list = [current_user["user_id"]]
        if unread_only:
            query += " AND is_read = 0"
        query += " ORDER BY created_at DESC LIMIT 50"
        notifs = db.execute(query, params).fetchall()
        return [dict(n) for n in notifs]


@router.put("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: int, current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        db.execute("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
                   (notif_id, current_user["user_id"]))
        return {"message": "Notification marked as read"}


@router.put("/notifications/read-all")
async def mark_all_notifications_read(current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        db.execute("UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0",
                   (current_user["user_id"],))
        return {"message": "All notifications marked as read"}


@router.get("/dashboard")
async def student_dashboard(current_user: dict = Depends(require_role("student"))):
    with get_db() as db:
        total_apps = db.execute("SELECT COUNT(*) as count FROM applications WHERE student_id = ?",
                                (current_user["user_id"],)).fetchone()["count"]
        pending = db.execute("SELECT COUNT(*) as count FROM applications WHERE student_id = ? AND status = 'pending'",
                             (current_user["user_id"],)).fetchone()["count"]
        accepted = db.execute("SELECT COUNT(*) as count FROM applications WHERE student_id = ? AND status = 'accepted'",
                              (current_user["user_id"],)).fetchone()["count"]
        rejected = db.execute("SELECT COUNT(*) as count FROM applications WHERE student_id = ? AND status = 'rejected'",
                              (current_user["user_id"],)).fetchone()["count"]
        unread_notifs = db.execute("SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0",
                                  (current_user["user_id"],)).fetchone()["count"]

        recent_apps = db.execute(
            """SELECT a.id, a.application_number, a.status, a.submitted_at,
                      p.name as program_name, s.name as school_name
               FROM applications a
               JOIN programs p ON a.program_id = p.id
               JOIN schools s ON a.school_id = s.id
               WHERE a.student_id = ?
               ORDER BY a.submitted_at DESC LIMIT 5""",
            (current_user["user_id"],)
        ).fetchall()

        announcements = db.execute(
            "SELECT * FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 5"
        ).fetchall()

        return {
            "stats": {
                "total_applications": total_apps,
                "pending": pending,
                "accepted": accepted,
                "rejected": rejected,
                "unread_notifications": unread_notifs
            },
            "recent_applications": [dict(a) for a in recent_apps],
            "announcements": [dict(a) for a in announcements]
        }
