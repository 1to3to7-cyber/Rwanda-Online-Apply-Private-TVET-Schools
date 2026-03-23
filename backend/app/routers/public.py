from fastapi import APIRouter, Query
from app.database import get_db

router = APIRouter(prefix="/api", tags=["Public"])


@router.get("/schools")
async def browse_schools(
    search: str | None = Query(None),
    province: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50)
):
    with get_db() as db:
        query = """SELECT s.id, s.name, s.code, s.description, s.province, s.district,
                          s.address, s.phone, s.email, s.website, s.logo_path,
                          (SELECT COUNT(*) FROM programs WHERE school_id = s.id AND is_active = 1) as program_count
                   FROM schools s WHERE s.status = 'approved'"""
        count_query = "SELECT COUNT(*) as count FROM schools WHERE status = 'approved'"
        params: list = []
        count_params: list = []

        if search:
            query += " AND (s.name LIKE ? OR s.description LIKE ? OR s.code LIKE ?)"
            count_query += " AND (name LIKE ? OR description LIKE ? OR code LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])
            count_params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])
        if province:
            query += " AND s.province = ?"
            count_query += " AND province = ?"
            params.append(province)
            count_params.append(province)

        total = db.execute(count_query, count_params).fetchone()["count"]

        query += " ORDER BY s.name LIMIT ? OFFSET ?"
        params.extend([per_page, (page - 1) * per_page])

        schools = db.execute(query, params).fetchall()
        return {
            "schools": [dict(s) for s in schools],
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }


@router.get("/schools/{school_id}")
async def get_school(school_id: int):
    with get_db() as db:
        school = db.execute(
            """SELECT s.id, s.name, s.code, s.description, s.province, s.district,
                      s.address, s.phone, s.email, s.website, s.logo_path, s.created_at
               FROM schools s WHERE s.id = ? AND s.status = 'approved'""",
            (school_id,)
        ).fetchone()
        if not school:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="School not found")

        result = dict(school)
        programs = db.execute(
            "SELECT id, name, description, duration, level, requirements, capacity, enrolled, tuition_fee, deadline FROM programs WHERE school_id = ? AND is_active = 1",
            (school_id,)
        ).fetchall()
        result["programs"] = [dict(p) for p in programs]
        return result


@router.get("/programs")
async def browse_programs(
    search: str | None = Query(None),
    school_id: int | None = Query(None),
    level: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50)
):
    with get_db() as db:
        query = """SELECT p.id, p.name, p.description, p.duration, p.level, p.requirements,
                          p.capacity, p.enrolled, p.tuition_fee, p.deadline,
                          s.name as school_name, s.id as school_id, s.province
                   FROM programs p
                   JOIN schools s ON p.school_id = s.id
                   WHERE p.is_active = 1 AND s.status = 'approved'"""
        count_query = """SELECT COUNT(*) as count FROM programs p
                        JOIN schools s ON p.school_id = s.id
                        WHERE p.is_active = 1 AND s.status = 'approved'"""
        params: list = []
        count_params: list = []

        if search:
            query += " AND (p.name LIKE ? OR p.description LIKE ?)"
            count_query += " AND (p.name LIKE ? OR p.description LIKE ?)"
            params.extend([f"%{search}%", f"%{search}%"])
            count_params.extend([f"%{search}%", f"%{search}%"])
        if school_id:
            query += " AND p.school_id = ?"
            count_query += " AND p.school_id = ?"
            params.append(school_id)
            count_params.append(school_id)
        if level:
            query += " AND p.level = ?"
            count_query += " AND p.level = ?"
            params.append(level)
            count_params.append(level)

        total = db.execute(count_query, count_params).fetchone()["count"]

        query += " ORDER BY p.name LIMIT ? OFFSET ?"
        params.extend([per_page, (page - 1) * per_page])

        programs = db.execute(query, params).fetchall()
        return {
            "programs": [dict(p) for p in programs],
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": (total + per_page - 1) // per_page
        }


@router.get("/programs/{program_id}")
async def get_program(program_id: int):
    with get_db() as db:
        program = db.execute(
            """SELECT p.*, s.name as school_name, s.id as school_id,
                      s.province, s.district, s.address as school_address,
                      s.phone as school_phone, s.email as school_email
               FROM programs p
               JOIN schools s ON p.school_id = s.id
               WHERE p.id = ? AND p.is_active = 1 AND s.status = 'approved'""",
            (program_id,)
        ).fetchone()
        if not program:
            from fastapi import HTTPException
            raise HTTPException(status_code=404, detail="Program not found")
        return dict(program)


@router.get("/announcements")
async def public_announcements():
    with get_db() as db:
        announcements = db.execute(
            "SELECT id, title, content, created_at FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 10"
        ).fetchall()
        return [dict(a) for a in announcements]


@router.get("/stats")
async def public_stats():
    with get_db() as db:
        schools = db.execute("SELECT COUNT(*) as count FROM schools WHERE status = 'approved'").fetchone()["count"]
        programs = db.execute(
            "SELECT COUNT(*) as count FROM programs p JOIN schools s ON p.school_id = s.id WHERE p.is_active = 1 AND s.status = 'approved'"
        ).fetchone()["count"]
        students = db.execute("SELECT COUNT(*) as count FROM users WHERE role = 'student'").fetchone()["count"]
        applications = db.execute("SELECT COUNT(*) as count FROM applications").fetchone()["count"]
        return {
            "approved_schools": schools,
            "active_programs": programs,
            "registered_students": students,
            "total_applications": applications
        }
