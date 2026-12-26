# Iteration 8: imprint, opening hours, hero facts, airport prices, phone format, pricing API
import os, re, requests, pytest

BASE = os.environ.get("NOVA_BASE_URL", "http://localhost:3100").rstrip("/")

PAGES = ["/", "/en", "/impressum", "/en/impressum", "/kontakt", "/en/kontakt", "/preise", "/en/preise",
         "/flughafentransfer", "/en/flughafentransfer", "/ueber-uns", "/en/ueber-uns", "/business", "/en/business",
         "/kurierfahrten", "/en/kurierfahrten", "/agb", "/en/agb", "/datenschutz", "/en/datenschutz", "/galerie", "/bestellung"]

_cache = {}
def get(p):
    if p not in _cache:
        _cache[p] = requests.get(BASE + p, timeout=60)
    return _cache[p]

def visible(html):
    t = re.sub(r"<script.*?</script>", " ", html, flags=re.S)
    t = re.sub(r"<style.*?</style>", " ", t, flags=re.S)
    return re.sub(r"<[^>]+>", " ", t)

FORBIDDEN = ["Name auf Anfrage", "Handelsregister", "CHE-", "7 Personen", "bis 7", "up to 7 passengers", "8 passengers",
             "076 611 31 31", "CHF 60-80", "CHF 150-180", "8 Personen"]

@pytest.mark.parametrize("p", PAGES)
def test_forbidden_strings(p):
    r = get(p)
    if r.status_code == 404:
        pytest.skip("404")
    assert r.status_code == 200
    html = r.text
    found = [f for f in FORBIDDEN if f.lower() in html.lower()]
    assert not found, f"{p}: {found}"

@pytest.mark.parametrize("p", ["/impressum", "/en/impressum"])
def test_impressum(p):
    t = get(p).text
    assert 'data-testid="impressum-content"' in t
    for s in ["Türlihof 4", "6414 Oberarth", "+41 76 611 31 31", "info@nova-taxi.com"]:
        assert s in t, s
    assert ("MWST" in t or "VAT" in t or "Mehrwertsteuer" in t)

@pytest.mark.parametrize("p", ["/", "/en", "/kontakt", "/en/kontakt"])
def test_opening_hours(p):
    t = get(p).text
    assert 'data-testid="opening-hours"' in t
    for i in range(3):
        assert f'opening-hours-row-{i}' in t
    assert "17:00 – 23:00" in t and "08:00 – 23:00" in t

def test_hero_facts():
    de, en = visible(get("/").text), visible(get("/en").text)
    assert "Seit 2010" in de and "Bis 6 Personen inkl. Gepäck" in de
    assert "Since 2010" in en and "Up to 6 passengers incl. luggage" in en

@pytest.mark.parametrize("p", ["/flughafentransfer", "/en/flughafentransfer"])
def test_airport_prices(p):
    t = visible(get(p).text)
    for s in ["250", "390", "419", "72"]:
        assert re.search(rf"CHF\s*{s}", t), s

def test_preise_example():
    assert 'data-testid="preise-example-prices"' in get("/preise").text

def test_phone_format_home():
    assert "+41 76 611 31 31" in visible(get("/").text)

def _price(o, d):
    return requests.post(BASE + "/api/pricing", json={"origin": o, "destination": d}, timeout=60)

def test_pricing_goldau_zrh():
    r = _price("Bahnhof Arth-Goldau", "Flughafen Zürich")
    assert r.status_code == 200, r.text
    j = r.json(); print(j)
    km = j.get("distanceMeters", 0) / 1000 if "distanceMeters" in j else j.get("distanceKm")
    assert 64 <= float(km) <= 70

def test_pricing_luzern_bsl():
    r = _price("Luzern", "EuroAirport Basel")
    assert r.status_code == 200, r.text
    j = r.json(); print(j)
    km = j.get("distanceMeters", 0) / 1000 if "distanceMeters" in j else j.get("distanceKm")
    assert 95 <= float(km) <= 115

def test_pricing_long_labels():
    r = _price("Bahnhof Arth-Goldau, Parkstrasse 6, 6410 Goldau, Arth, Schwyz, Schweiz",
               "Flughafen Zürich, Kloten, 8058 Zürich, Schweiz")
    print(r.status_code, r.text)
    assert r.status_code == 200
    assert r.json().get("price") or r.json().get("priceCHF")
