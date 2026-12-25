"""Graphics for the stories, drawn from the figures in the text."""
def _pts(rate):
    return [f"{30+m*23:.0f},{30+(1-rate**m)*230:.0f}" for m in range(25)]
def _svg(label, body, h=300):
    return f'<svg viewBox="0 0 620 {h}" role="img" aria-label="{label}">{body}</svg>'
_a, _b = _pts(.94), _pts(.92)
churn = _svg("Members remaining over 24 months, at 6% and at 8% monthly churn",
    f'<polygon points="{" ".join(_a+_b[::-1])}" class="lo"/><polyline points="{" ".join(_b)}" class="l2"/><polyline points="{" ".join(_a)}" class="l1"/>'
    '<line x1="30" x2="582" y1="262" y2="262" class="ax"/><text x="30" y="290">Month 0</text><text x="582" y="290" text-anchor="end">Month 24</text>'
    '<text x="300" y="112" class="b">6% churn</text><text x="170" y="232">8% churn</text>')
ebitda = _svg("Run-rate EBITDA at 1x at the start and 2.4x eleven months later",
    '<rect x="70" y="172" width="210" height="90" rx="2" class="lo"/><rect x="340" y="46" width="210" height="216" rx="2" class="hi"/>'
    '<text x="175" y="158" text-anchor="middle" class="b">1x</text><text x="445" y="32" text-anchor="middle" class="b">2.4x</text>'
    '<text x="175" y="290" text-anchor="middle">Start</text><text x="445" y="290" text-anchor="middle">11 months later</text>')
loans = _svg("Four financings: 150, 100, 50 and 50 million dollars", "".join(
    f'<rect x="10" y="{y}" width="{v*3.3:.0f}" height="50" rx="2" class="{c}"/><text x="{v*3.3+24:.0f}" y="{y+34}" class="b">${v}M</text>'
    for v, y, c in [(150, 24, "hi"), (100, 90, "lo"), (50, 156, "lo"), (50, 222, "lo")]))
dots = _svg("280 dots, one for each competitor analyzed", "".join(
    f'<circle cx="{24+(i%28)*21.2:.0f}" cy="{34+(i//28)*25}" r="7" class="lo"/>' for i in range(280)) + '<text x="17" y="296" class="b">280+ competitors</text>')
flow = _svg("Member payments go to a bank-administered trust, which directs them to debt service, while investors fund expansion in draws",
    '<rect x="14" y="26" width="172" height="80" rx="3" class="lo"/><rect x="224" y="26" width="172" height="80" rx="3" class="hi"/><rect x="434" y="26" width="172" height="80" rx="3" class="lo"/>'
    '<rect x="434" y="196" width="172" height="80" rx="3" class="lo"/><rect x="224" y="196" width="172" height="80" rx="3" class="lo"/>'
    '<path class="ln" d="M190 66h28m-9-8 9 8-9 8M400 66h28m-9-8 9 8-9 8M520 110v78m-8-9 8 9 8-9M430 236h-28m9-8-9 8 9 8"/>'
    '<g text-anchor="middle"><text x="100" y="72">Memberships</text><text x="310" y="72" class="w">Bank trust</text><text x="520" y="72">Debt service</text><text x="520" y="242">Investors</text><text x="310" y="242">Expansion</text></g>')
