"""Temporary dev script to reset all doctor passwords to 'doctor123'"""
import asyncio, os, bcrypt
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

async def reset():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client["cardiology"]
    new_hash = bcrypt.hashpw(b"doctor123", bcrypt.gensalt()).decode("utf-8")
    r1 = await db.doctors.update_many({}, {"$set": {"passwordHash": new_hash}})
    print(f"Updated {r1.modified_count} doctor(s) — new password: doctor123")
    
    # Also list all doctors for reference
    doctors = await db.doctors.find({}).to_list(length=100)
    for d in doctors:
        print(f"  - {d.get('fullName')} ({d.get('email')})")
    client.close()

asyncio.run(reset())
