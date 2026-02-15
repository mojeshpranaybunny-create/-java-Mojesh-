import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_data():
    # Clear existing data
    await db.years.delete_many({})
    await db.branches.delete_many({})
    await db.subjects.delete_many({})
    await db.units.delete_many({})
    await db.documents.delete_many({})
    
    # Create Years
    years_data = [
        {"id": "year_1", "name": "first_year", "display_name": "1st Year", "order": 1, "created_at": "2026-01-01T00:00:00"},
        {"id": "year_2", "name": "second_year", "display_name": "2nd Year", "order": 2, "created_at": "2026-01-01T00:00:00"},
        {"id": "year_3", "name": "third_year", "display_name": "3rd Year", "order": 3, "created_at": "2026-01-01T00:00:00"},
        {"id": "year_4", "name": "fourth_year", "display_name": "4th Year", "order": 4, "created_at": "2026-01-01T00:00:00"},
    ]
    await db.years.insert_many(years_data)
    
    # Create Branches for 1st Year
    branches_data = [
        {
            "id": "branch_cse", 
            "year_id": "year_1", 
            "name": "CSE", 
            "display_name": "Computer Science Engineering",
            "description": "Core computing and software development",
            "order": 1,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "branch_aiml", 
            "year_id": "year_1", 
            "name": "AIML", 
            "display_name": "Artificial Intelligence & ML",
            "description": "AI, machine learning, and data science",
            "order": 2,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "branch_it", 
            "year_id": "year_1", 
            "name": "IT", 
            "display_name": "Information Technology",
            "description": "IT infrastructure and systems",
            "order": 3,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "branch_ece", 
            "year_id": "year_1", 
            "name": "ECE", 
            "display_name": "Electronics & Communication",
            "description": "Electronics and communication systems",
            "order": 4,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "branch_eee", 
            "year_id": "year_1", 
            "name": "EEE", 
            "display_name": "Electrical & Electronics",
            "description": "Electrical power and electronics",
            "order": 5,
            "created_at": "2026-01-01T00:00:00"
        },
    ]
    await db.branches.insert_many(branches_data)
    
    # Create Subjects for CSE
    subjects_data = [
        {
            "id": "subject_math", 
            "branch_id": "branch_cse", 
            "name": "mathematics", 
            "display_name": "Mathematics",
            "code": "MATH101",
            "order": 1,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "subject_c", 
            "branch_id": "branch_cse", 
            "name": "programming_in_c", 
            "display_name": "Programming in C",
            "code": "CSE101",
            "order": 2,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "subject_physics", 
            "branch_id": "branch_cse", 
            "name": "physics", 
            "display_name": "Engineering Physics",
            "code": "PHY101",
            "order": 3,
            "created_at": "2026-01-01T00:00:00"
        },
    ]
    await db.subjects.insert_many(subjects_data)
    
    # Create Units for Mathematics
    units_data = [
        {"id": "unit_1", "subject_id": "subject_math", "name": "unit_1", "display_name": "Unit 1 - Calculus", "order": 1, "created_at": "2026-01-01T00:00:00"},
        {"id": "unit_2", "subject_id": "subject_math", "name": "unit_2", "display_name": "Unit 2 - Linear Algebra", "order": 2, "created_at": "2026-01-01T00:00:00"},
        {"id": "unit_3", "subject_id": "subject_math", "name": "unit_3", "display_name": "Unit 3 - Differential Equations", "order": 3, "created_at": "2026-01-01T00:00:00"},
        {"id": "unit_4", "subject_id": "subject_math", "name": "unit_4", "display_name": "Unit 4 - Probability", "order": 4, "created_at": "2026-01-01T00:00:00"},
        {"id": "unit_5", "subject_id": "subject_math", "name": "unit_5", "display_name": "Unit 5 - Statistics", "order": 5, "created_at": "2026-01-01T00:00:00"},
    ]
    await db.units.insert_many(units_data)
    
    # Create sample documents
    documents_data = [
        {
            "id": "doc_1",
            "unit_id": "unit_1",
            "title": "Calculus Complete Notes",
            "type": "pdf_notes",
            "external_url": None,
            "file_path": None,
            "file_size": None,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "doc_2",
            "unit_id": "unit_1",
            "title": "Calculus Lecture PPT",
            "type": "ppt",
            "external_url": None,
            "file_path": None,
            "file_size": None,
            "created_at": "2026-01-01T00:00:00"
        },
        {
            "id": "doc_3",
            "unit_id": "unit_1",
            "title": "Khan Academy - Calculus",
            "type": "external_link",
            "external_url": "https://www.khanacademy.org/math/calculus-1",
            "file_path": None,
            "file_size": None,
            "created_at": "2026-01-01T00:00:00"
        },
    ]
    await db.documents.insert_many(documents_data)
    
    print("✅ Sample data seeded successfully!")
    print(f"   - {len(years_data)} years")
    print(f"   - {len(branches_data)} branches")
    print(f"   - {len(subjects_data)} subjects")
    print(f"   - {len(units_data)} units")
    print(f"   - {len(documents_data)} documents")

if __name__ == "__main__":
    asyncio.run(seed_data())
    client.close()
