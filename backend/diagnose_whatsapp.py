"""One-off diagnostic: send a test WhatsApp message and print the raw Meta API
responses for both the text attempt and the template fallback."""
import asyncio
import json

import httpx

from services.notification_service import (
    _build_template_payload,
    _post_whatsapp_message,
    normalize_phone_number,
    verify_whatsapp_credentials,
)

TO_NUMBER_RAW = "+919967606866"


async def main():
    creds = await verify_whatsapp_credentials()
    print("CREDENTIALS:", json.dumps(creds, indent=2))
    if not creds.get("valid"):
        return

    to_number = normalize_phone_number(TO_NUMBER_RAW)
    
    # Simple hello_world template (no parameters - required for sandbox)
    simple_template_payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "template",
        "template": {
            "name": "hello_world",
            "language": {"code": "en_US"}
        }
    }

    async with httpx.AsyncClient() as client:
        tmpl_resp = await _post_whatsapp_message(client, simple_template_payload)
        print(f"\nHELLO_WORLD TEMPLATE -> HTTP {tmpl_resp.status_code}")
        print(tmpl_resp.text)


if __name__ == "__main__":
    asyncio.run(main())
