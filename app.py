from flask_cors import CORS
from flask import Flask, request, jsonify, send_from_directory
import mysql.connector
from dotenv import load_dotenv
import os
import re

load_dotenv()

app = Flask(
    __name__,
    static_folder="assets",
    static_url_path="/assets"
)
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="assets", static_url_path="/assets")

# Allow GitHub Pages to communicate with Railway
CORS(app, resources={
    r"/submit-contact": {
        "origins": ["https://awanti390.github.io"]
    }
})

# Your existing database connection code continues here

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
