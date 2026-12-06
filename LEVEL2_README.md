# Level 2 · Interactive apps

The [calculator](WebDev-L2-Calculator/README.md), [A. P. J. Abdul Kalam tribute](WebDev-L2-TributePage/README.md)
and [To-Do Planner](WebDev-L2-TodoApp/README.md) are static apps. Run `python3 -m http.server 8000`
from the repository root and open the hub at `http://localhost:8000/`.

## Login Authentication

The [Flask and SQLite demo](WebDev-L2-LoginAuthentication/README.md) requires a separate local server. It does not run on
GitHub Pages or the static server above.

```sh
cd WebDev-L2-LoginAuthentication
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
export SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"
python app.py
```

Open `http://127.0.0.1:5000`, register a test account, and sign in to see the
private dashboard. Use a throwaway test password. For HTTPS hosting, use an
appropriate server and set `HTTPS=1`. This is a coursework demo, not a
production authentication service.

## Verification

The [Level 2 workflow](.github/workflows/verify-level2.yml) checks the four projects
at 320, 390, and 1440 pixels, checks the portrait and biography, exercises
calculator and planner behavior and the Flask registration and session flows,
and uploads the screenshots as a run artifact.
