from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
from dotenv import load_dotenv
import os
import re
import requests

load_dotenv()

app = Flask(__name__, static_folder="assets", static_url_path="/assets")

CORS(app, resources={
    r"/submit-contact": {
        "origins": ["https://awanti390.github.io"],
        "methods": ["POST", "OPTIONS"]
    }
})

app.config["MAX_CONTENT_LENGTH"] = 64 * 1024


# MySQL database connection
def get_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )


# Home page
@app.route("/")
def home():
    return send_from_directory(
        app.root_path, "index.html"
    )


# Other portfolio pages
@app.route("/<page>.html")
def portfolio_pages(page):

    allowed_pages = [
        "index",
        "about",
        "projects",
        "experience",
        "contact",
        "resume",
        "crime",
        "chocolate",
        "attrition",
        "forest"
    ]

    if page not in allowed_pages:
        return "Page not found", 404

    return send_from_directory(
        app.root_path, page + ".html"
    )


# Send contact notification through Brevo
def send_contact_email(name, email, subject, message):
    api_key = os.getenv("BREVO_API_KEY")
    sender = os.getenv("SENDER_EMAIL")
    receiver = os.getenv("RECEIVER_EMAIL")

    if not all((api_key, sender, receiver)):
        app.logger.error("Brevo email configuration is missing")
        return

    payload = {
        "sender": {"name": "Awanti Portfolio", "email": sender},
        "to": [{"email": receiver}],
        "replyTo": {"email": email},
        "subject": "New Portfolio Enquiry",
        "textContent": (
            f"Name: {name}\nEmail: {email}\n"
            f"Subject: {subject or 'No subject'}\n\nMessage:\n{message}"
        )
    }

    try:
        response = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={"api-key": api_key, "Content-Type": "application/json"},
            json=payload,
            timeout=(3, 8)
        )
        if 200 <= response.status_code < 300:
            app.logger.info("Brevo accepted contact email")
        else:
            app.logger.error("Brevo email failed: HTTP %s", response.status_code)
    except requests.RequestException:
        app.logger.exception("Brevo email request failed")


# Contact form API
@app.route("/submit-contact", methods=["POST"])
def submit_contact():

    name = request.form.get("name", "").strip()
    email = request.form.get("email", "").strip()
    subject = request.form.get("subject", "").strip()
    message = request.form.get("message", "").strip()

    if not name or not email or not message:
        return jsonify({
            "message": "Please fill all required fields."
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "message": "Please enter a valid email."
        }), 400

    if (
        len(name) > 100
        or len(email) > 255
        or len(subject) > 200
        or len(message) > 5000
    ):
        return jsonify({
            "message": "Input exceeds allowed length."
        }), 400

    conn = None
    cursor = None

    try:

        conn = get_connection()
        cursor = conn.cursor()

        query = """
        INSERT INTO contacts
        (name, email, subject, message)
        VALUES (%s, %s, %s, %s)
        """

        values = (
            name,
            email,
            subject,
            message
        )

        cursor.execute(query, values)
        conn.commit()

        # Notify Gmail only after the database insert succeeds.
        send_contact_email(name, email, subject, message)

        return jsonify({
            "message": "Thank you! Your message has been submitted successfully."
        }), 201

    except mysql.connector.Error:

        app.logger.exception("Database error")

        return jsonify({
            "message": "Unable to submit message. Please try again."
        }), 500

    finally:

        if cursor is not None:
            cursor.close()

        if conn is not None:
            conn.close()


if __name__ == "__main__":
    app.run(debug=False)
