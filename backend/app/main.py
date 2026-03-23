from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
from app.routers import auth, students, schools, admin, public
import os

app = FastAPI(title="Rwanda Online Apply - Private TVET Schools Platform")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include routers
app.include_router(auth.router)
app.include_router(public.router)
app.include_router(students.router)
app.include_router(schools.router)
app.include_router(admin.router)

# Serve uploaded files
UPLOAD_DIR = os.getenv("UPLOAD_DIR", os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "uploads"))
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


@app.on_event("startup")
async def startup():
    init_db()
    from app.database import get_db
    from app.utils.auth import hash_password
    with get_db() as db:
        admin_user = db.execute("SELECT password_hash FROM users WHERE id = 1").fetchone()
        if admin_user and not admin_user["password_hash"]:
            db.execute("UPDATE users SET password_hash = ? WHERE id = 1",
                       (hash_password("admin123"),))


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}
