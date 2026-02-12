import os
from openai import OpenAI
import traceback

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

try:
    resp = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": "Say hello"}]
    )
    print("✅ Response received")
    print("Message content:", resp.choices[0].message.content)
except Exception as e:
    print("❌ Error occurred:")
    traceback.print_exc()
