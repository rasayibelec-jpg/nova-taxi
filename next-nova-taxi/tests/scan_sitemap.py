# Scan all sitemap URLs for forbidden strings (iteration 8)
import re, requests
B = "http://localhost:3100"
sm = requests.get(B + "/sitemap.xml", timeout=60).text
urls = [re.sub(r"^https?://[^/]+", "", u) or "/" for u in re.findall(r"<loc>(.*?)</loc>", sm)]
FORB = [r"Name auf Anfrage", r"Handelsregister", r"CHE-", r"\b[78]\s*(Personen|Passagiere|passengers|persons)", r"bis 7", r"up to 7",
        r"076 611 31 31", r"CHF 60-80", r"CHF 150-180"]
bad = 0
for u in urls:
    r = requests.get(B + u, timeout=60)
    hits = [f for f in FORB if re.search(f, r.text, re.I)]
    if r.status_code != 200 or hits:
        bad += 1
        print(u, r.status_code, hits)
print("scanned", len(urls), "bad", bad)
