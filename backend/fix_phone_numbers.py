"""
One-off migration: normalize phone numbers in patients and doctors collections.
Finds records where phone/whatsappNumber is exactly 10 digits (no country code)
and prepends "91" (India country code).

Run from inside the backend/ directory:
    python fix_phone_numbers.py
"""
import asyncio, re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv()

from db.mongodb import connect_db, get_db, close_db


def needs_fix(number: str) -> bool:
    if not number:
        return False
    digits = re.sub(r"\D", "", number)
    return len(digits) == 10


def fix_number(number: str, cc: str = "91") -> str:
    digits = re.sub(r"\D", "", number)
    return cc + digits


async def migrate():
    await connect_db()
    db = get_db()

    for col_name in ["patients", "doctors"]:
        col = db[col_name]
        count_phone = count_wa = 0

        async for doc in col.find({}):
            updates = {}
            phone = doc.get("phone", "")
            if needs_fix(phone):
                updates["phone"] = fix_number(phone)
                count_phone += 1
            wa = doc.get("whatsappNumber", "")
            if wa and needs_fix(wa):
                updates["whatsappNumber"] = fix_number(wa)
                count_wa += 1
            if updates:
                await col.update_one({"_id": doc["_id"]}, {"$set": updates})
                print(f"  [{col_name}] {doc.get('fullName','?')} => {updates}")

        print(f"{col_name}: fixed {count_phone} phone(s), {count_wa} whatsappNumber(s)")

    await close_db()
    print("Migration complete.")


if __name__ == "__main__":
    asyncio.run(migrate())
