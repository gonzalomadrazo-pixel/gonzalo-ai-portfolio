"""Writes index.html and one page per story. Edit the text below, then run: python3 build.py"""
from pathlib import Path
import visuals as v
HERE = Path(__file__).parent
MAIL = "gonzalomadrazo@berkeley.edu"
GITHUB = "https://github.com/gonzalomadrazo-pixel"
CV = "Gonzalo-Madrazo-CV.pdf"

# story slug: graphic, tile color
LOOK = {"restructuring": (v.ebitda, "green"), "pricing": (v.churn, "sky"), "funding": (v.flow, "mint"),
        "syndicated-loan": (v.loans, "yellow"), "us-entry": (v.dots, "coral"),
        "operating-system": ('<img src="img/ops-demo.jpg" alt="Home screen of the public demo">', "sky"),
        "kompas": ('<p class="shout">150+<span>participants</span></p>', "green")}

# slug, organization, title, summary, role, years, (figure, what it is), paragraphs
STORIES = [
 ("restructuring", "Adamanta", "Restructuring a company that had outgrown its structure",
  "New leadership, new functions and clear goals for everyone, from the front desk to the C‑suite. EBITDA grew 2.4x in 11 months.",
  "Chief of Staff to the CEO, Interim CRO", "2025 to 2026", ("2.4x", "run-rate EBITDA in 11 months"), [
  "Adamanta began as a passion project among friends and became a leading climbing gym chain in Latin America. It had grown faster than the way it was run.",
  "With 8 locations in 2 countries and more than 40,000 visits a month, the company needed a different structure. I was recruited to lead the restructuring with the CEO, across revenue, operations, strategy, finance and organizational design.",
  "We redesigned the organization from the ground up. That meant changes in the leadership team, a new COO, and a workforce 30% smaller. It also meant building the functions the company was missing: HR, treasury, marketing and business intelligence.",
  "The other half was making expectations clear. I built a performance system from scratch, with weekly OKRs, KPIs and feedback specific to each role. Each employee now has a performance history to develop from.",
  "I also recruited a three-member advisory council to guide scaling and capital allocation, separate from the board."]),
 ("operating-system", "Adamanta", "Building the software a gym chain runs on",
  "One platform for people, safety, purchasing and finance, built with AI tools and used by more than 150 people a day.",
  "Architect and builder", "2025 to 2026", ("150+", "daily users across 8 locations"), [
  "Running 8 climbing gyms means managing people, safety, purchasing and the finances of each facility. That work needed to live in one place.",
  "I’m not a software engineer, but I designed and deployed a custom platform using Claude Code, Lovable, GitHub and Supabase. It brought together HR, safety compliance, procurement and financial modeling for every facility.",
  "More than 150 people use it every day.",
  "The real system is private. I built a <a href=\"https://gonzalomadrazo-pixel.github.io/adamanta-ops/?lang=en\">public demo with fictional data</a> that shows how the pieces connect. For example, low stock becomes a purchase request, then an order, then a payable."]),
 ("pricing", "Adamanta", "Cutting member churn from 8% to 6%",
  "I redesigned pricing and commitment terms across every product. Members stay a third longer.",
  "Interim CRO", "2025 to 2026", ("8% to 6%", "monthly member churn"), [
  "In a gym, growth leaks out through churn. I redesigned pricing and commitment terms across every membership and product line, with retention as the goal.",
  "Monthly churn fell from 8% to 6%, and member lifetime value rose 33%.",
  "The two numbers agree with each other. At 8% churn, a member stays 12.5 months on average. At 6%, almost 17. That is a third more, before any change in price or margin."]),
 ("funding", "Adamanta", "Raising growth capital without pledging assets",
  "A bank-administered trust turns monthly memberships into financing for expansion.",
  "Chief of Staff to the CEO", "2025 to 2026", ("$0", "in collateral pledged on the first draw"), [
  "Expansion takes capital up front, while memberships pay back month by month. I structured a financing vehicle around that mismatch.",
  "A trust administered by a bank receives membership collections and directs them to debt service. Investors can fund successive draws, each sized to committed capital spending.",
  "We closed the first draw unsecured, with no company assets pledged."]),
 ("syndicated-loan", "Rabobank", "Executing a $150M syndicated loan",
  "The client’s most significant refinancing, which freed capital for acquisitions.",
  "Corporate and Investment Banking Analyst", "2024 to 2025", ("$150M", "syndicated loan"), [
  "At Rabobank I covered eight agribusiness companies in Mexico: a portfolio of more than $350M across animal protein, consumer foods, beverages and sugar.",
  "For a leading animal protein company, I led the financial analysis, credit applications and legal coordination on a $150M syndicated loan. It was the client’s most significant refinancing, and it freed capital for strategic acquisitions.",
  "I also worked on a $100M syndication to expand a producer’s facilities, which took me through due diligence visits at major hog operations, and on two $50M financings for a sugar company’s US subsidiary."]),
 ("us-entry", "NPNA", "Taking a Mexican healthcare company into the US",
  "Where to open and how to operate, based on 280 competitors mapped by zip code.",
  "Consulting Associate", "2022 to 2024", ("280+", "competitors analyzed by zip code"), [
  "The client was entering the US in 2024 and needed to know where to open and how to operate.",
  "I analyzed more than 280 competitors at zip-code level, then built the full operating model: staffing, locations, service delivery and pricing.",
  "Two other projects asked a similar question. For a US sports start-up, I sized the market for college athletes’ name, image and likeness rights, and supported a $25M Series A with investor materials and communications.",
  "For a major Mexican bank, I developed the commercial strategy for a $300M near-shoring opportunity. The bank entered the US the following year."]),
 ("kompas", "Kompas Bike School", "Starting Mexico City’s first after-school mountain bike program",
  "Founded while I was in college. More than 150 people took part.",
  "Founder", "2021 to 2022", ("150+", "participants"), [
  "I raced mountain bikes, and Mexico City had no after-school program for the sport. While still in college, I founded one.",
  "Kompas Bike School went on to have more than 150 participants.",
  "Racing came first: I qualified for the 2019 Enduro World Series, and won three national races between 2017 and 2021."]),
]
JOBS = [("Berkeley Haas", "2026 to 2028", "Master of Business Administration", "Leadership member of the Entrepreneurship Through Acquisition Club, and Golub Capital Board Fellow for the San Francisco Bicycle Coalition."),
 ("Adamanta", "2025 to 2026", "Chief of Staff to the CEO, Interim CRO", "Led the restructuring of a climbing gym chain with 8 locations in 2 countries."),
 ("Rabobank", "2024 to 2025", "Corporate and Investment Banking Analyst", "Covered eight agribusiness companies and executed syndicated loans of up to $150M."),
 ("NPNA", "2022 to 2024", "Consulting Associate", "US market entry, fundraising and growth strategy for companies in Mexico and the US."),
 ("Tecnológico de Monterrey", "2018 to 2022", "B.A. in Financial Management", "Semesters at the University of British Columbia and Monash University.")]
PROJECTS = [
 ("ops-walls", "Adamanta Ops", "Operations software for a climbing gym chain. A working demo with fictional data.", "https://gonzalomadrazo-pixel.github.io/adamanta-ops/?lang=en"),
 ("spotify", "What 100,050 Spotify reviews say", "A pipeline that reads app reviews and recommends where product effort should go.", "https://spotify-review-insights-beta.vercel.app"),
 ("wiki", "Personal investing wiki", "Answers questions from my notes on Buffett, Marks, Munger and others, with citations.", GITHUB + "/personal-wiki"),
 ("language-model", "A tiny language model", "Trained from scratch to see what a model really learns, and what only looks like learning.", "https://gonzalomadrazo-pixel.github.io/custom-llm-project/dashboard.html")]
OUTSIDE = [("Comer y Crecer", "Board member since 2024 of an NGO that serves more than 2,000 children a day. I recruited 12 people into leadership and manage financial operations across 11 locations."),
 ("Mountain biking", "Qualified for the 2019 Enduro World Series. Three national wins and six podiums."),
 ("Trail running", "29th of 405 at Tepec Trail, Golden Trail World Series, in 2025.")]

SPANS = {"Berkeley Haas": (2026.6, 2028.4), "Adamanta": (2025.7, 2026.55), "Rabobank": (2024.35, 2025.5), "NPNA": (2022.8, 2024.35), "Tecnológico de Monterrey": (2018.6, 2023)}
COLORS = ["coral", "green", "yellow", "sky", "mint"]
NAV = """<nav class="wrap"><a class="name" href="index.html">Gonzalo Madrazo</a><div><a href="index.html#stories">Stories</a><a href="index.html#experience">Experience</a><a href="index.html#projects">Projects</a><a href="index.html#contact">Contact</a></div></nav>"""
CONTACT = f"""<footer class="wrap" id="contact"><div class="tile coral end"><div><h2>Let’s talk</h2>
<p class="mail"><a href="mailto:{MAIL}">{MAIL}</a></p>
<p class="bt"><a class="btn" href="{CV}">Read my CV</a><a class="btn alt" href="{GITHUB}">GitHub</a></p></div><img src="img/portrait.webp" alt=""></div></footer>"""
SITE = "https://gonzalomadrazo-pixel.github.io/gonzalo-ai-portfolio/"

def page(title, body):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Gonzalo Madrazo, MBA student at Berkeley Haas. Work, stories and projects.">
<meta property="og:title" content="{title}">
<meta property="og:description" content="MBA student at Berkeley Haas. Work, stories and projects.">
<meta property="og:image" content="{SITE}img/photo.jpg">
<link rel="stylesheet" href="style.css">
</head>
<body>
{body}
</body>
</html>
"""

def card(s):
    art, color = LOOK[s[0]]
    big = " big" if s[0] == "operating-system" else ""
    return f'<a class="tile card {color}{big}" href="{s[0]}.html"><div class="art">{art}</div><div class="cap"><small>{s[1]}</small><h3>{s[2]}</h3><p>{s[3]}</p></div></a>'

def home():
    order = sorted(STORIES, key=lambda s: s[0] != "operating-system")
    stories = "\n".join(card(s) for s in order)
    def job(i, j):
        a, b = SPANS[j[0]]
        return f'<div class="job"><div><h3>{j[0]}</h3><b>{j[2]}</b><p>{j[3]}</p></div><div class="track"><span class="{COLORS[i]}" style="left:{(a-2018)/10.5*100:.1f}%;width:{(b-a)/10.5*100:.1f}%"></span><em style="{f"right:{(1-(b-2018)/10.5)*100:.1f}%" if a > 2025 else f"left:{(a-2018)/10.5*100:.1f}%"}">{j[1]}</em></div></div>'
    jobs = "\n".join(job(i, j) for i, j in enumerate(JOBS))
    projects = "\n".join(f'<a class="proj" href="{u}"><img src="img/{i}.jpg" alt="Screenshot of {t}" loading="lazy"><h3>{t}</h3><p>{d}</p></a>' for i, t, d, u in PROJECTS)
    outside = "".join(f'<div class="tile {c}"><h3>{a}</h3><p>{b}</p></div>' for (a, b), c in zip(OUTSIDE, ["green", "yellow", "sky"]))
    return f"""<header>{NAV}
<div class="wrap wall"><div class="tile yellow who"><h1>Hi, I’m Gonzalo. I fix, finance and build companies.</h1><p class="bt"><a class="btn" href="{CV}">Read my CV</a><a class="btn alt" href="#stories">See the stories</a></p></div>
<div class="tile face"><img src="img/photo.jpg" alt="Gonzalo Madrazo"></div>
<a class="tile wine num" href="restructuring.html"><strong>2.4x</strong>run-rate EBITDA in 11 months at Adamanta</a>
<a class="tile shot" href="operating-system.html"><img src="img/ops-demo.jpg" alt="The software I built for Adamanta, shown as a public demo"></a>
<a class="tile sky num" href="syndicated-loan.html"><strong>$350M+</strong>agribusiness portfolio managed at Rabobank</a></div></header>
<p class="wrap intro">I restructured a climbing gym chain, financed agribusiness at Rabobank, and built the software a company runs on. Now I’m an MBA student at Berkeley Haas, originally from Mexico.</p>
<section class="wrap" id="stories"><h2>Stories behind the CV</h2>
<div class="cards">
{stories}
</div></section>
<section class="wrap" id="experience"><h2>Experience</h2>
{jobs}
</section>
<section class="wrap" id="projects"><h2>Things I’ve built</h2>
<div class="projects">
{projects}
</div></section>
<section class="wrap" id="outside"><h2>Outside work</h2><div class="trio">{outside}</div></section>
{CONTACT}"""

def story(i):
    slug, org, title, _, role, years, (fig, what), paras = STORIES[i]
    art, color = LOOK[slug]
    text = "\n".join(f"<p>{p}</p>" for p in paras)
    return f"""<header>{NAV}
<div class="wrap lead"><div class="tile yellow"><small>{org}</small><h1>{title}</h1></div><div class="tile art {"coral" if color == "yellow" else color}">{art}</div></div></header>
<main class="wrap split">
<dl class="facts"><dt>Result</dt><dd><strong>{fig}</strong>{what}</dd><dt>Role</dt><dd>{role}</dd><dt>When</dt><dd>{years}</dd></dl>
<div class="body">
{text}
</div></main>
<section class="wrap next"><h2>Next story</h2><div class="cards one">{card(STORIES[(i + 1) % len(STORIES)]).replace(" big", "").replace('tile card', 'tile card big')}</div></section>
{CONTACT}"""

if __name__ == "__main__":
    (HERE / "index.html").write_text(page("Gonzalo Madrazo", home()))
    for i, s in enumerate(STORIES):
        (HERE / f"{s[0]}.html").write_text(page(f"{s[2]} | Gonzalo Madrazo", story(i)))
