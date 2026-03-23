from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.database import get_db
from app.utils.auth import (
    hash_password, verify_password, create_access_token,
    generate_reset_token, get_current_user
)
from fastapi import Depends
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class StudentRegister(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str | None = None


class SchoolRegister(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str | None = None
    school_name: str
    school_description: str | None = None
    province: str | None = None
    district: str | None = None
    sector: str | None = None
    school_address: str | None = None
    school_phone: str | None = None
    school_email: str | None = None
    school_website: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


@router.post("/register/student")
async def register_student(data: StudentRegister):
    with get_db() as db:
        existing = db.execute("SELECT id FROM users WHERE email = ?", (data.email,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        password_hash = hash_password(data.password)
        cursor = db.execute(
            "INSERT INTO users (email, password_hash, role, full_name, phone) VALUES (?, ?, 'student', ?, ?)",
            (data.email, password_hash, data.full_name, data.phone)
        )
        user_id = cursor.lastrowid
        db.execute(
            "INSERT INTO student_profiles (user_id) VALUES (?)",
            (user_id,)
        )

        token = create_access_token({"user_id": user_id, "email": data.email, "role": "student", "full_name": data.full_name})
        return {"message": "Student registered successfully", "token": token, "user": {"id": user_id, "email": data.email, "role": "student", "full_name": data.full_name}}


@router.post("/register/school")
async def register_school(data: SchoolRegister):
    with get_db() as db:
        existing = db.execute("SELECT id FROM users WHERE email = ?", (data.email,)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        password_hash = hash_password(data.password)
        cursor = db.execute(
            "INSERT INTO users (email, password_hash, role, full_name, phone) VALUES (?, ?, 'school_admin', ?, ?)",
            (data.email, password_hash, data.full_name, data.phone)
        )
        user_id = cursor.lastrowid

        db.execute(
            """INSERT INTO schools (admin_user_id, name, description, province, district, sector, address, phone, email, website)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (user_id, data.school_name, data.school_description, data.province, data.district,
             data.sector, data.school_address, data.school_phone, data.school_email, data.school_website)
        )

        token = create_access_token({"user_id": user_id, "email": data.email, "role": "school_admin", "full_name": data.full_name})
        return {"message": "School registered successfully. Pending approval.", "token": token,
                "user": {"id": user_id, "email": data.email, "role": "school_admin", "full_name": data.full_name}}


@router.post("/login")
async def login(data: LoginRequest):
    with get_db() as db:
        user = db.execute("SELECT * FROM users WHERE email = ?", (data.email,)).fetchone()
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        if not user["is_active"]:
            raise HTTPException(status_code=403, detail="Account is deactivated")

        if not verify_password(data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        token = create_access_token({
            "user_id": user["id"],
            "email": user["email"],
            "role": user["role"],
            "full_name": user["full_name"]
        })

        user_data = {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"],
            "full_name": user["full_name"],
            "phone": user["phone"],
        }

        if user["role"] == "school_admin":
            school = db.execute("SELECT id, name, status, code FROM schools WHERE admin_user_id = ?", (user["id"],)).fetchone()
            if school:
                user_data["school"] = dict(school)

        return {"token": token, "user": user_data}


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    with get_db() as db:
        user = db.execute("SELECT id FROM users WHERE email = ?", (data.email,)).fetchone()
        if not user:
            return {"message": "If the email exists, a reset link has been sent."}

        token = generate_reset_token()
        expires = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
        db.execute("UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?",
                   (token, expires, user["id"]))

        return {"message": "If the email exists, a reset link has been sent.", "reset_token": token}


@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    with get_db() as db:
        user = db.execute(
            "SELECT id, reset_token_expires FROM users WHERE reset_token = ?",
            (data.token,)
        ).fetchone()
        if not user:
            raise HTTPException(status_code=400, detail="Invalid or expired reset token")

        if user["reset_token_expires"]:
            expires = datetime.fromisoformat(user["reset_token_expires"])
            if datetime.now(timezone.utc) > expires.replace(tzinfo=timezone.utc):
                raise HTTPException(status_code=400, detail="Reset token has expired")

        password_hash = hash_password(data.new_password)
        db.execute("UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?",
                   (password_hash, user["id"]))

        return {"message": "Password reset successfully"}


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    with get_db() as db:
        user = db.execute("SELECT id, email, role, full_name, phone, is_active, created_at FROM users WHERE id = ?",
                          (current_user["user_id"],)).fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        user_data = dict(user)

        if user["role"] == "student":
            profile = db.execute("SELECT * FROM student_profiles WHERE user_id = ?", (user["id"],)).fetchone()
            if profile:
                user_data["profile"] = dict(profile)

        elif user["role"] == "school_admin":
            school = db.execute("SELECT * FROM schools WHERE admin_user_id = ?", (user["id"],)).fetchone()
            if school:
                user_data["school"] = dict(school)

        return user_data
