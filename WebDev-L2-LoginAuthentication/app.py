from flask import Flask, request, session, redirect, render_template, abort
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3, os, secrets
app=Flask(__name__)
app.secret_key=os.environ["SECRET_KEY"]
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax", SESSION_COOKIE_SECURE=os.environ.get("HTTPS")=="1")
def db():
    c=sqlite3.connect("users.sqlite3")
    c.execute("CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, password TEXT NOT NULL)")
    return c
@app.route("/",methods=["GET","POST"])
def home():
    if "csrf" not in session: session["csrf"]=secrets.token_urlsafe(32)
    msg=""
    if request.method=="POST":
        if not secrets.compare_digest(request.form.get("csrf",""),session["csrf"]): abort(403)
        action=request.form.get("action")
        if action=="logout":
            session.clear()
            return redirect("/")
        email=request.form.get("email","").strip().lower()
        password=request.form.get("password","")
        if action=="register":
            if "@" not in email or len(email)>254 or not 12<=len(password)<=128: msg="Use a valid email and 12–128 character password."
            else:
                try:
                    with db() as c: c.execute("INSERT INTO users VALUES (?,?)",(email,generate_password_hash(password)))
                    msg="Account created. Please sign in."
                except sqlite3.IntegrityError: msg="Unable to register."
        elif action=="login":
            with db() as c: row=c.execute("SELECT password FROM users WHERE email=?",(email,)).fetchone()
            if row and check_password_hash(row[0],password):
                session.clear()
                session["user"]=email
                return redirect("/")
            msg="Invalid credentials."
    return render_template("index.html", user=session.get("user"), csrf=session["csrf"], msg=msg)
if __name__=="__main__": app.run()
