"""Writes index.html and one page per story. Edit the text below, then run: python3 build.py"""
from pathlib import Path
HERE = Path(__file__).parent

BIO = ("I’m an MBA student at Berkeley Haas. Before that I was Chief of Staff and Interim CRO at Adamanta, "
       "a climbing gym chain, and worked in investment banking at Rabobank and in consulting.")
LINKS = [("CV", "Gonzalo-Madrazo-CV.pdf"), ("GitHub", "https://github.com/gonzalomadrazo-pixel"),
         ("gonzalomadrazo@berkeley.edu", "mailto:gonzalomadrazo@berkeley.edu")]
WORK = [("Berkeley Haas", "MBA", "2026–28"), ("Adamanta", "Chief of Staff, Interim CRO", "2025–26"),
        ("Rabobank", "Corporate and Investment Banking", "2024–25"), ("NPNA", "Consulting", "2022–24"),
        ("Tec de Monterrey", "B.A. Financial Management", "2018–22")]
STORIES = [
 ("restructuring", "Restructuring a company that outgrew its structure", "Adamanta, 2025–26", [
  "Adamanta is a leading climbing gym chain in Latin America, with 8 locations and more than 40,000 visits a month. It had grown faster than the way it was run, and I was recruited to lead the restructuring with the CEO.",
  "We redesigned the organization from the ground up: changes in the leadership team, a new COO, and a workforce 30% smaller. We also built the functions the company was missing, including HR, treasury, marketing and business intelligence.",
  "I then built a performance system from scratch, with weekly OKRs, KPIs and feedback for every role, from the front desk to the C-suite.",
  "Run-rate EBITDA grew 2.4x in 11 months."]),
 ("operating-system", "Building the software 150 people use every day", "Adamanta, 2025–26", [
  "Running 8 climbing gyms means managing people, safety, purchasing and the finances of each facility.",
  "I’m not an engineer, but I designed and deployed one platform for all of it, using Claude Code, Lovable, GitHub and Supabase. More than 150 people use it daily.",
  "The real system is private. This <a href=\"https://gonzalomadrazo-pixel.github.io/adamanta-ops/?lang=en\">public demo</a> uses fictional data to show how the pieces connect."]),
 ("pricing", "Cutting churn from 8% to 6%", "Adamanta, 2025–26", [
  "As Interim CRO, I redesigned pricing and commitment terms across every membership and product line, with retention as the goal.",
  "Monthly churn fell from 8% to 6%, and member lifetime value rose 33%.",
  "The two numbers agree. At 8% churn, a member stays 12.5 months on average. At 6%, almost 17."]),
 ("funding", "Raising growth capital without collateral", "Adamanta, 2025–26", [
  "Expansion takes capital up front, while gym memberships pay back monthly. I structured a vehicle around that mismatch.",
  "A trust administered by a bank receives membership collections and directs them to debt service. Investors fund successive draws, each sized to committed capital spending.",
  "We closed the first draw unsecured, with no assets pledged."]),
 ("syndicated-loan", "Executing a $150M syndicated loan", "Rabobank, 2024–25", [
  "I covered eight agribusiness companies in Mexico, a portfolio of more than $350M in lending, derivatives and commodity limits.",
  "For a leading animal protein company, I led the financial analysis, credit applications and legal coordination on a $150M syndicated loan. It was the client’s most significant refinancing, and it freed capital for acquisitions.",
  "I also worked on a $100M syndication, including due diligence visits to major hog operations, and on two $50M financings for a sugar company’s US subsidiary."]),
 ("us-entry", "Taking a Mexican healthcare company into the US", "NPNA, 2022–24", [
  "The client was entering the US in 2024 and needed to know where to open and how to operate.",
  "I analyzed more than 280 competitors at zip-code level, then built the operating model: staffing, locations, service delivery and pricing."]),
 ("kompas", "Starting a mountain bike school", "Kompas Bike School, 2021–22", [
  "While in college, I founded Mexico City’s first after-school mountain biking program. More than 150 people took part.",
  "I had been racing for years: I qualified for the 2019 Enduro World Series and won three national races between 2017 and 2021."]),
]
PROJECTS = [
 ("Adamanta Ops", "Operations software for a gym chain, demo with fictional data", "https://gonzalomadrazo-pixel.github.io/adamanta-ops/?lang=en"),
 ("Spotify reviews", "What 100,050 app reviews say to a product team", "https://spotify-review-insights-beta.vercel.app"),
 ("Investing wiki", "Answers from my notes, with citations, fully offline", "https://github.com/gonzalomadrazo-pixel/personal-wiki"),
 ("Tiny language model", "Trained from scratch to see what it really learns", "https://gonzalomadrazo-pixel.github.io/custom-llm-project/dashboard.html"),
]

def page(title, body):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Gonzalo Madrazo, MBA student at Berkeley Haas. Work, stories and projects.">
<link rel="stylesheet" href="style.css">
</head>
<body>
<main>
{body}
</main>
</body>
</html>
"""

def home():
    photo = '<img class="photo" src="photo.jpg" width="96" height="96" alt="Gonzalo Madrazo">\n' if (HERE / "photo.jpg").exists() else ""
    links = "".join(f'<a href="{u}">{t}</a>' for t, u in LINKS)
    work = "\n".join(f'<li class="job"><div>{a}<br><span>{b}</span></div><span>{c}</span></li>' for a, b, c in WORK)
    stories = "\n".join(f'<li><a href="{s}.html">{t}</a></li>' for s, t, _, _ in STORIES)
    projects = "\n".join(f'<li><div><a href="{u}">{t}</a><br><span>{d}</span></div></li>' for t, d, u in PROJECTS)
    return f"""{photo}<h1>Gonzalo Madrazo</h1>
<p class="bio">{BIO}</p>
<p class="links">{links}</p>
<h2>Stories</h2>
<ul class="list">
{stories}
</ul>
<h2>Projects</h2>
<ul class="list">
{projects}
</ul>
<h2>Experience</h2>
<ul class="list">
{work}
</ul>
<h2>Outside work</h2>
<p>I’m on the board of Comer y Crecer, an NGO that serves more than 2,000 children a day in Mexico. I also mountain bike and run trails.</p>"""

def story(i):
    slug, title, meta, paras = STORIES[i]
    n = STORIES[(i + 1) % len(STORIES)]
    text = "\n".join(f"<p>{p}</p>" for p in paras)
    return f"""<a class="back" href="index.html">Gonzalo Madrazo</a>
<h1>{title}</h1>
<p class="meta">{meta}</p>
{text}
<p class="next"><span class="meta">Next:</span> <a href="{n[0]}.html">{n[1]}</a></p>"""

if __name__ == "__main__":
    (HERE / "index.html").write_text(page("Gonzalo Madrazo", home()))
    for i, s in enumerate(STORIES):
        (HERE / f"{s[0]}.html").write_text(page(f"{s[1]} | Gonzalo Madrazo", story(i)))
