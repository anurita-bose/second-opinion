import asyncio
from db.mongodb import connect_db, get_db, close_db
import pprint

async def main():
    await connect_db()
    db = get_db()
    docs = await db.doctors.find().to_list(10)
    pprint.pprint(docs)
    await close_db()

if __name__ == "__main__":
    asyncio.run(main())
