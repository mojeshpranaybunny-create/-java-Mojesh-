from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-this')
ALGORITHM = "HS256"

# File upload directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Models
class Admin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AdminLogin(BaseModel):
    username: str
    password: str

class Year(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    display_name: str
    order: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class YearCreate(BaseModel):
    name: str
    display_name: str
    order: int

class Branch(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    year_id: str
    name: str
    display_name: str
    description: Optional[str] = None
    order: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BranchCreate(BaseModel):
    year_id: str
    name: str
    display_name: str
    description: Optional[str] = None
    order: int

class Subject(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    branch_id: str
    name: str
    display_name: str
    code: Optional[str] = None
    order: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SubjectCreate(BaseModel):
    branch_id: str
    name: str
    display_name: str
    code: Optional[str] = None
    order: int

class Unit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    subject_id: str
    name: str
    display_name: str
    order: int
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UnitCreate(BaseModel):
    subject_id: str
    name: str
    display_name: str
    order: int

class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    unit_id: str
    title: str
    type: str  # pdf_notes, ppt, question_bank, previous_papers, external_link
    file_path: Optional[str] = None
    external_url: Optional[str] = None
    file_size: Optional[int] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DocumentCreate(BaseModel):
    unit_id: str
    title: str
    type: str
    external_url: Optional[str] = None

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Initialize default admin
@app.on_event("startup")
async def startup():
    admin = await db.admins.find_one({"username": "admin"})
    if not admin:
        admin_obj = Admin(
            username="admin",
            password_hash=pwd_context.hash("admin123")
        )
        doc = admin_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.admins.insert_one(doc)
        logger.info("Default admin created: username=admin, password=admin123")

# Auth routes
@api_router.post("/auth/login")
async def login(credentials: AdminLogin):
    admin = await db.admins.find_one({"username": credentials.username}, {"_id": 0})
    if not admin or not pwd_context.verify(credentials.password, admin['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"username": admin['username'], "id": admin['id']})
    return {"token": token, "username": admin['username']}

# Year routes
@api_router.get("/years", response_model=List[Year])
async def get_years():
    years = await db.years.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    for year in years:
        if isinstance(year.get('created_at'), str):
            year['created_at'] = datetime.fromisoformat(year['created_at'])
    return years

@api_router.post("/years", response_model=Year)
async def create_year(year: YearCreate, _=Depends(verify_token)):
    year_obj = Year(**year.model_dump())
    doc = year_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.years.insert_one(doc)
    return year_obj

@api_router.delete("/years/{year_id}")
async def delete_year(year_id: str, _=Depends(verify_token)):
    await db.years.delete_one({"id": year_id})
    return {"message": "Year deleted"}

# Branch routes
@api_router.get("/branches", response_model=List[Branch])
async def get_branches(year_id: Optional[str] = None):
    query = {"year_id": year_id} if year_id else {}
    branches = await db.branches.find(query, {"_id": 0}).sort("order", 1).to_list(1000)
    for branch in branches:
        if isinstance(branch.get('created_at'), str):
            branch['created_at'] = datetime.fromisoformat(branch['created_at'])
    return branches

@api_router.post("/branches", response_model=Branch)
async def create_branch(branch: BranchCreate, _=Depends(verify_token)):
    branch_obj = Branch(**branch.model_dump())
    doc = branch_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.branches.insert_one(doc)
    return branch_obj

@api_router.delete("/branches/{branch_id}")
async def delete_branch(branch_id: str, _=Depends(verify_token)):
    await db.branches.delete_one({"id": branch_id})
    return {"message": "Branch deleted"}

# Subject routes
@api_router.get("/subjects", response_model=List[Subject])
async def get_subjects(branch_id: Optional[str] = None):
    query = {"branch_id": branch_id} if branch_id else {}
    subjects = await db.subjects.find(query, {"_id": 0}).sort("order", 1).to_list(1000)
    for subject in subjects:
        if isinstance(subject.get('created_at'), str):
            subject['created_at'] = datetime.fromisoformat(subject['created_at'])
    return subjects

@api_router.post("/subjects", response_model=Subject)
async def create_subject(subject: SubjectCreate, _=Depends(verify_token)):
    subject_obj = Subject(**subject.model_dump())
    doc = subject_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.subjects.insert_one(doc)
    return subject_obj

@api_router.delete("/subjects/{subject_id}")
async def delete_subject(subject_id: str, _=Depends(verify_token)):
    await db.subjects.delete_one({"id": subject_id})
    return {"message": "Subject deleted"}

# Unit routes
@api_router.get("/units", response_model=List[Unit])
async def get_units(subject_id: Optional[str] = None):
    query = {"subject_id": subject_id} if subject_id else {}
    units = await db.units.find(query, {"_id": 0}).sort("order", 1).to_list(1000)
    for unit in units:
        if isinstance(unit.get('created_at'), str):
            unit['created_at'] = datetime.fromisoformat(unit['created_at'])
    return units

@api_router.post("/units", response_model=Unit)
async def create_unit(unit: UnitCreate, _=Depends(verify_token)):
    unit_obj = Unit(**unit.model_dump())
    doc = unit_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.units.insert_one(doc)
    return unit_obj

@api_router.delete("/units/{unit_id}")
async def delete_unit(unit_id: str, _=Depends(verify_token)):
    await db.units.delete_one({"id": unit_id})
    return {"message": "Unit deleted"}

# Document routes
@api_router.get("/documents", response_model=List[Document])
async def get_documents(unit_id: Optional[str] = None):
    query = {"unit_id": unit_id} if unit_id else {}
    documents = await db.documents.find(query, {"_id": 0}).to_list(1000)
    for doc in documents:
        if isinstance(doc.get('created_at'), str):
            doc['created_at'] = datetime.fromisoformat(doc['created_at'])
    return documents

@api_router.post("/documents", response_model=Document)
async def create_document(
    unit_id: str = Form(...),
    title: str = Form(...),
    doc_type: str = Form(...),
    external_url: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    _=Depends(verify_token)
):
    file_path = None
    file_size = None
    
    if file:
        file_path = f"uploads/{uuid.uuid4()}_{file.filename}"
        full_path = ROOT_DIR / file_path
        with open(full_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        file_size = full_path.stat().st_size
    
    doc_obj = Document(
        unit_id=unit_id,
        title=title,
        type=doc_type,
        file_path=file_path,
        external_url=external_url,
        file_size=file_size
    )
    doc = doc_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.documents.insert_one(doc)
    return doc_obj

@api_router.delete("/documents/{document_id}")
async def delete_document(document_id: str, _=Depends(verify_token)):
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if document and document.get('file_path'):
        file_path = ROOT_DIR / document['file_path']
        if file_path.exists():
            file_path.unlink()
    await db.documents.delete_one({"id": document_id})
    return {"message": "Document deleted"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()