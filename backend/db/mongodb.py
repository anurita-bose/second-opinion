import os
import urllib.parse
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/cardiology")

client: AsyncIOMotorClient = None
db = None
fs_bucket: AsyncIOMotorGridFSBucket = None


async def connect_db():
    global client, db, fs_bucket
    client = AsyncIOMotorClient(MONGO_URI)
    parsed_uri = urllib.parse.urlparse(MONGO_URI)
    db_name = parsed_uri.path.lstrip("/") if parsed_uri.path.lstrip("/") else "cardiology"
    db = client[db_name]
    fs_bucket = AsyncIOMotorGridFSBucket(db)
    print("Connected to MongoDB")


async def close_db():
    global client
    if client:
        client.close()
        print("MongoDB connection closed")


def get_db():
    if db is None:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="Database connection not initialized")
    return db


def get_fs():
    return fs_bucket
