import os
import requests
from flask import Flask, request

app = Flask(__name__)

BOT_TOKEN = os.environ["BOT_TOKEN"]  # سيوضع فقط التوكن في متغيرات البيئة
ADMIN_ID = 439808431  # رقم الآيدي الخاص بك مباشرة في الكود

API_URL = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"

WELCOME = "أهلا بك، هذا البوت مخصص للتواصل مع إدارة برنامج منازل الإيمان، وفيه يمكنك أن:\n- تسأل سؤالاً.\n- تقدم اقتراحاً.\nفتفضل:"
THANKS = "شكرا لك، تم إرسال الرسالة إلى إدارة برنامج منازل الإيمان."

@app.route("/", methods=["POST"])
def webhook():
    data = request.get_json()
    if not "message" in data:
        return "ok"

    msg = data["message"]
    chat_id = msg["chat"]["id"]
    text = msg.get("text", "")

    if text == "/start":
        send_message(chat_id, WELCOME)
        return "ok"

    sender_username = msg["from"].get("username", "بدون معرف")
    sender_id = msg["from"]["id"]
    admin_msg = f"رسالة جديدة من المستخدم:\nالمعرف: @{sender_username}\nالايدي: {sender_id}\nالنص:\n{text}"
    send_message(ADMIN_ID, admin_msg)
    send_message(chat_id, THANKS)
    return "ok"

def send_message(chat_id, text):
    requests.post(API_URL, json={"chat_id": chat_id, "text": text})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
