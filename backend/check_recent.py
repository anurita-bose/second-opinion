import asyncio
import os
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(".env", override=True)

async def check():
    client = AsyncIOMotorClient(os.getenv('MONGO_URI'))
    db = client.cardiology
    now = datetime.now(timezone.utc)
    twenty_mins_ago = now - timedelta(minutes=20)
    print('Checking appointments updated since:', twenty_mins_ago)
    
    count = 0
    async for appt in db.appointments.find({'updatedAt': {'$gte': twenty_mins_ago}}):
        count += 1
        print(f"Appt ID: {appt['_id']} | status: {appt.get('status')} | date: {appt.get('date')} | time: {appt.get('timeSlot')} | updatedAt: {appt.get('updatedAt')}")
    print(f"Total found: {count}")
    client.close()

if __name__ == "__main__":
    asyncio.run(check())
