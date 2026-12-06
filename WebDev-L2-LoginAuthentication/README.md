# Access Portal · Login Authentication

A local Flask and SQLite coursework demo. It supports registration, hashed passwords, generic sign-in errors, a session-protected dashboard, and logout. Existing SQLite files are not migrated; the app uses the same email/password schema and database filename.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"
python app.py
```

Open `http://127.0.0.1:5000/` and create a throwaway account with at least eight characters and one digit in the password. Sign in, visit the dashboard, and sign out. The dashboard redirects to sign-in when no session is active. Do not reuse a real password. The backend cannot run on GitHub Pages, and this demo is not intended for production use.

The [Level 2 browser suite](../tests/level2-check.py) checks these flows and captures screenshots in its GitHub Actions artifact.

[Desktop preview](screenshots/desktop.webp) from the browser verification run.
