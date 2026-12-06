from contextlib import closing
import os
import re
import secrets
import sqlite3

from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ["SECRET_KEY"]
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("HTTPS") == "1",
)


def db():
    conn = sqlite3.connect("users.sqlite3")
    conn.execute("CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, password TEXT NOT NULL)")
    return conn


def form_token():
    if "csrf" not in session:
        session["csrf"] = secrets.token_urlsafe(32)
    return session["csrf"]


def require_form_token():
    token = session.get("csrf")
    if not token or not secrets.compare_digest(request.form.get("csrf", "").encode("utf-8"), token.encode("ascii")):
        abort(403)


def credentials():
    return request.form.get("email", "").strip().lower(), request.form.get("password", "")


def valid_email(email):
    return len(email) <= 254 and bool(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email))


def render_auth(mode, msg="", success=False, status=200):
    return render_template("index.html", mode=mode, csrf=form_token(), msg=msg, success=success), status


@app.get("/")
def home():
    return redirect(url_for("dashboard" if session.get("user") else "login"))


@app.route("/register", methods=["GET", "POST"])
def register():
    if session.get("user"):
        return redirect(url_for("dashboard"))
    if request.method == "GET":
        return render_auth("register")
    require_form_token()
    email, password = credentials()
    if not valid_email(email) or not 8 <= len(password) <= 128 or not re.search(r"[0-9]", password):
        return render_auth("register", "Use a valid email and a password with 8–128 characters and at least one number.", status=400)
    try:
        with closing(db()) as conn, conn:
            conn.execute("INSERT INTO users VALUES (?, ?)", (email, generate_password_hash(password)))
    except sqlite3.IntegrityError:
        return render_auth("register", "An account with that email already exists.", status=409)
    return render_auth("login", "Account created. Please sign in.", success=True)


@app.route("/login", methods=["GET", "POST"])
def login():
    if session.get("user"):
        return redirect(url_for("dashboard"))
    if request.method == "GET":
        return render_auth("login")
    require_form_token()
    email, password = credentials()
    row = None
    if valid_email(email) and 0 < len(password) <= 128:
        with closing(db()) as conn:
            row = conn.execute("SELECT password FROM users WHERE email = ?", (email,)).fetchone()
    if row is not None and check_password_hash(row[0], password):
        session.clear()
        session["user"] = email
        return redirect(url_for("dashboard"))
    return render_auth("login", "Invalid email or password.", status=401)


@app.get("/dashboard")
def dashboard():
    user = session.get("user")
    if not user:
        return redirect(url_for("login"))
    return render_template("index.html", mode="dashboard", user=user, csrf=form_token())


@app.post("/logout")
def logout():
    require_form_token()
    session.clear()
    return redirect(url_for("login"))


if __name__ == "__main__":
    app.run()
