from flask import Flask, request, session, redirect, render_template_string, abort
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
    return render_template_string('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Access portal</title><style>*{box-sizing:border-box}body{margin:0;background:#101827;color:#eef2ff;font:16px system-ui;min-height:100vh}main{max-width:760px;margin:auto;padding:clamp(20px,5vw,60px)}h1{font-size:clamp(32px,6vw,54px);margin:12px 0}small{color:#a5b4fc;letter-spacing:2px}section,article{background:#1e293b;border:1px solid #334155;border-radius:20px;padding:24px;margin:20px 0}button,input,select{font:inherit;padding:12px;border-radius:10px;border:1px solid #64748b}button{background:#a5b4fc;color:#101827;cursor:pointer;font-weight:700}input,select{background:#0f172a;color:white;max-width:100%}button:focus-visible,input:focus-visible{outline:3px solid #fbbf24}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.row{display:flex;gap:8px;flex-wrap:wrap}output{display:block;font-size:30px;overflow-wrap:anywhere;margin:16px 0}li{margin:12px 0;overflow-wrap:anywhere}a{color:#a5b4fc}label{display:block;margin:12px 0}</style><main><small>OASIS INFOBYTE / LEVEL 2</small><h1>Access portal</h1><section>{% if user %}<h2>Private dashboard</h2><p>Signed in as {{user}}</p><form method="post"><input type="hidden" name="csrf" value="{{csrf}}"><button name="action" value="logout">Sign out</button></form>{% else %}<h2>Welcome</h2><p>{{msg}}</p><form method="post"><input type="hidden" name="csrf" value="{{csrf}}"><label>Email <input type="email" name="email" required maxlength="254"></label><label>Password <input type="password" name="password" required maxlength="128"></label><button name="action" value="login">Sign in</button> <button name="action" value="register">Register</button></form>{% endif %}</section></main></html>''',user=session.get("user"),csrf=session["csrf"],msg=msg)
if __name__=="__main__": app.run()
