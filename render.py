"""Draws the SVG cards used by README.md. Edit the text here, then run: python render.py"""
from html import escape
from pathlib import Path

OUT = Path(__file__).parent / "cards"
BG, PANEL, LINE = "#0E1A1F", "#14252B", "#26414A"
TEXT, SOFT, ACCENT, WARM = "#EAF2EF", "#9DB4B5", "#58C7A8", "#F0A25B"
SANS = "'Segoe UI',Ubuntu,'Helvetica Neue',sans-serif"
MONO = "Consolas,'SF Mono',Menlo,monospace"


def text(x, y, s, size=18, fill=TEXT, font=SANS, weight=400, anchor="start", extra=""):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{escape(s)}</text>')


def save(name, w, h, label, body, style=""):
    OUT.mkdir(exist_ok=True)
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
        f'aria-label="{escape(label, quote=True)}"><style>{style}'
        '@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>'
        f'<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="18" fill="{BG}" stroke="{LINE}"/>{body}</svg>',
        encoding="utf-8")


# Header: the route between Chennai and Seoul
route = "M 640 300 C 760 90, 960 60, 1110 120"
grid = "".join(f'<circle cx="{x}" cy="{y}" r="1.3" fill="{LINE}"/>'
               for x in range(600, 1180, 24) for y in range(36, 350, 24))
save("header", 1200, 380, "Hruthik B, AI and machine learning student, Chennai and Seoul",
     grid
     + f'<path d="{route}" fill="none" stroke="{LINE}" stroke-width="3"/>'
     + f'<path class="r" d="{route}" fill="none" stroke="{ACCENT}" stroke-width="3" pathLength="100"/>'
     + f'<circle cx="640" cy="300" r="8" fill="{WARM}"/><circle cx="1110" cy="120" r="8" fill="{ACCENT}"/>'
     + text(640, 336, "Chennai", 20, SOFT, anchor="middle") + text(1110, 92, "Seoul", 20, SOFT, anchor="middle")
     + text(64, 170, "Hruthik B", 76, TEXT, weight=700)
     + text(66, 222, "AI and machine learning student", 27, ACCENT, weight=600)
     + text(66, 262, "I build AI systems that people can question,", 21, SOFT)
     + text(66, 291, "check and overrule.", 21, SOFT),
     ".r{stroke-dasharray:100;animation:d 3s ease-out both}@keyframes d{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}")

# About, laid out as a small config file
rows = [("studying", "B.Tech CSE, AI and ML at HITS Chennai, 2023 to 2027"),
        ("exchange", "Kwangwoon University, Seoul, 2025 to 2026"),
        ("working", "AI/Tech intern"),
        ("research", "responsible AI, fairness, explainability"),
        ("also into", "finance, medicine, F1, model UN"),
        ("languages", "English, Tamil, basic Korean")]
save("about", 1200, 330, "About: " + "; ".join(f"{k}: {v}" for k, v in rows),
     text(64, 66, "About", 28, TEXT, weight=700)
     + "".join(text(64, 118 + i * 36, k, 20, WARM, MONO) + text(250, 118 + i * 36, v, 20, TEXT, MONO)
               for i, (k, v) in enumerate(rows)))

# Projects
projects = [
    ("halo-alpha", "HALO Alpha", ["Decides when an AI decision needs a", "human, and keeps an audit trail."], "Python, SHAP, Streamlit"),
    ("lexi-ai", "Lexi AI", ["Answers questions about Indian law and", "shows the section behind each answer."], "FastAPI, RAG, Ollama"),
    ("lumina-sar", "Lumina SAR", ["Cleans up radar satellite images", "and predicts colour for them."], "PyTorch, GAN, Docker"),
    ("binova-ai", "Binova AI", ["Sorts waste by camera, on a phone", "or an ESP32-CAM."], "TensorFlow Lite, Android, Flask"),
    ("pharmassist", "PharmAssist", ["Looks up medicines and their label", "information from a description."], "Flask, Gemini, OpenFDA"),
    ("moolah", "Moolah", ["Finds candlestick patterns and", "tests price-prediction models."], "TA-Lib, LSTM, scikit-learn"),
]
for slug, name, lines, tools in projects:
    save(f"project-{slug}", 590, 220, f"{name}: {' '.join(lines)} Built with {tools}.",
         f'<rect x="36" y="38" width="34" height="5" rx="2.5" fill="{WARM}"/>'
         + text(36, 82, name, 30, TEXT, weight=700)
         + "".join(text(36, 118 + i * 27, s, 20, SOFT) for i, s in enumerate(lines))
         + text(36, 188, tools, 17, ACCENT, MONO))

# Toolkit
groups = [("Languages", ["Python", "C/C++", "Java", "SQL", "R"]),
          ("AI and ML", ["PyTorch", "TensorFlow", "scikit-learn", "XGBoost", "SHAP", "Rasa"]),
          ("Building", ["FastAPI", "Flask", "Streamlit", "Docker", "Azure", "Android"])]
body = text(64, 66, "Toolkit", 28, TEXT, weight=700)
for i, (g, items) in enumerate(groups):
    y, x = 122 + i * 58, 250
    body += text(64, y, g, 20, WARM)
    for it in items:
        w = 30 + len(it) * 11
        body += (f'<rect x="{x}" y="{y-27}" width="{w}" height="40" rx="8" fill="{PANEL}" stroke="{LINE}"/>'
                 + text(x + w / 2, y, it, 18, TEXT, anchor="middle"))
        x += w + 12
save("toolkit", 1200, 280, "Toolkit: " + "; ".join(f"{g}: {', '.join(i)}" for g, i in groups), body)
