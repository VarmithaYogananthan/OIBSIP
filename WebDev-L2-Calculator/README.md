# Nova Calculator

A browser calculator written in HTML, CSS and JavaScript. From the repository root, run `python3 -m http.server 8000`, then open `http://localhost:8000/WebDev-L2-Calculator/`.

Try `5 + 3 × 2 =`: the result is 11. The expression stays visible, and successful results appear in history. C clears the display, DEL removes the last character, and division by zero shows an error. You can also type an expression and press Enter; Escape clears it.

The [Level 2 browser suite](../tests/level2-check.py) checks this flow and captures screenshots in its GitHub Actions artifact.

[Desktop preview](screenshots/desktop.webp) from the browser verification run.
