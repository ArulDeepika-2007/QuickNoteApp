from contextlib import closing
from datetime import datetime, timezone
import os
import sqlite3
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Store the SQLite database file in the same folder as app.py
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "notes.db")
MAX_NOTE_LENGTH = 1000


def get_db_connection():
    """Open a connection to the SQLite database with row access by column name."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create the notes table if it does not already exist."""
    with closing(get_db_connection()) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


# Ensure the database table exists when the app starts (works with both `python app.py` and `flask run`)
init_db()


@app.route("/")
def index():
    """Serve the single-page web application."""
    return render_template("index.html")


@app.route("/api/notes", methods=["GET"])
def get_notes():
    """Return all saved notes as JSON, ordered from newest to oldest."""
    with closing(get_db_connection()) as conn:
        rows = conn.execute(
            "SELECT id, content, created_at FROM notes ORDER BY id DESC"
        ).fetchall()

    notes = [
        {
            "id": row["id"],
            "content": row["content"],
            "created_at": row["created_at"],
        }
        for row in rows
    ]
    return jsonify({"notes": notes}), 200


@app.route("/api/notes", methods=["POST"])
def create_note():
    """Validate and save a new note into the SQLite database."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("content"), str):
        return jsonify({"error": "Invalid request. Please provide a text note."}), 400

    content = data["content"].strip()

    # Basic server-side input validation
    if not content:
        return jsonify({"error": "Please write something before saving your note."}), 400

    if len(content) > MAX_NOTE_LENGTH:
        return (
            jsonify(
                {
                    "error": f"Note is too long. Please keep it under {MAX_NOTE_LENGTH} characters."
                }
            ),
            400,
        )

    created_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    with closing(get_db_connection()) as conn:
        cursor = conn.execute(
            "INSERT INTO notes (content, created_at) VALUES (?, ?)",
            (content, created_at),
        )
        conn.commit()
        note_id = cursor.lastrowid

    new_note = {
        "id": note_id,
        "content": content,
        "created_at": created_at,
    }
    return jsonify({"message": "Note saved successfully!", "note": new_note}), 201


@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    """Delete a saved note by its ID from the SQLite database."""
    with closing(get_db_connection()) as conn:
        cursor = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Note not found."}), 404

    return jsonify({"message": "Note deleted successfully!", "deleted_id": note_id}), 200


if __name__ == "__main__":
    app.run(debug=True)
