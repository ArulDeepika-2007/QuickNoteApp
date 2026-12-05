# Quick Note App

A beginner-friendly full-stack Quick Note web application built with **HTML**, **CSS**, **JavaScript**, **Python Flask**, and **SQLite**.

## Features

- Write and save notes with live character counting (up to 1,000 characters).
- Store notes persistently in a local SQLite database (`notes.db`).
- View all saved notes on the same page, ordered from newest to oldest.
- Delete individual notes directly from the page.
- Clean, responsive design that works on desktop and mobile screens.

## Project Structure

```text
QuickNoteApp/
├── app.py                 # Flask backend and SQLite database routes
├── requirements.txt       # Python dependencies
├── notes.db               # SQLite database (auto-created on startup)
├── templates/
│   └── index.html         # Single-page HTML structure
└── static/
    ├── style.css          # Responsive styling
    └── script.js          # Frontend Fetch API logic (load, save, delete)
```

## How to Run

1. Open a terminal in the `QuickNoteApp` folder.
2. Create and activate a virtual environment (if not already set up):

   **Windows (PowerShell):**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   **macOS / Linux:**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask server:
   ```bash
   python app.py
   ```
   *(If you use the existing `.venv` on Windows without activating it, run `.\.venv\Scripts\python.exe app.py`.)*

5. Open your browser and visit:
   ```text
   http://127.0.0.1:5000
   ```
