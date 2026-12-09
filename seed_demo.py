import base64, datetime, os, sys, time
import requests

BASE = "http://traefik"
ADMIN_EMAIL, ADMIN_PASS = os.environ["ADM_EMAIL"], os.environ["ADM_PASS"]
ORG_PASS = "Findopp2026!"
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
TODAY = datetime.date.today()


def day(n):
    return (TODAY + datetime.timedelta(days=n)).isoformat()


def die(msg):
    print("ERROR:", msg)
    sys.exit(1)


def as_list(data):
    return data if isinstance(data, list) else data.get("results", [])


def login(email, password):
    r = requests.post(f"{BASE}/api/auth/login/", json={"email": email, "password": password}, timeout=30)
    if r.status_code != 200:
        die(f"login {email}: {r.status_code} {r.text[:200]}")
    return {"Authorization": "Bearer " + r.json()["access"]}


def E(cat, title, desc, place, amount, cur, deadline, start, end, link, approve=True):
    return dict(cat=cat, titre=title, description=desc, lieu=place, montant=amount, devise=cur,
                dateLimite=day(deadline), dateDebut=day(start), dateFin=day(end),
                lienCandidature=link, approve=approve)


ORGS = [
    dict(email="contact@umbb-demo.dz", name="Universite M'Hamed Bougara de Boumerdes", type="UNIVERSITY",
         city="Boumerdes", approve=True, events=[
        E("Scholarship", "Excellence Scholarship Master 2027",
          "Scholarship for the best bachelor students who want to continue with a Master degree. Required: transcripts, a motivation letter and two recommendation letters.",
          "Boumerdes", 120000, "DZD", 45, 120, 480, "https://example.com/scholarship"),
        E("Event", "UMBB Open Days",
          "Discover the faculties, the laboratories and the student clubs. Workshops, campus tours and meetings with professors.",
          "UMBB Campus, Boumerdes", None, "", 20, 25, 26, ""),
        E("Event", "Scientific Poster Contest",
          "Present your research as a poster in front of a jury of professors and industry guests.",
          "UMBB Campus, Boumerdes", None, "", 35, 50, 50, "", approve=False),
    ]),
    dict(email="hello@startup-hub-demo.dz", name="Algeria Startup Hub", type="COMPANY",
         city="Alger", approve=True, events=[
        E("Hackathon", "Algeria AI Hackathon 2027",
          "48 hours to build an AI solution with real impact. Teams of 3 to 5 people, mentors on site and prizes for the top three teams.",
          "Alger - Hybrid", 500000, "DZD", 40, 60, 62, "https://example.com/hackathon"),
        E("Event", "Startup Weekend Alger",
          "A weekend to pitch an idea, form a team and launch a prototype. Open to students and young professionals.",
          "Alger", None, "", 30, 45, 47, "https://example.com/startup-weekend"),
    ]),
    dict(email="team@greenfuture-demo.dz", name="GreenFuture Association", type="NGO",
         city="Oran", approve=True, events=[
        E("Event", "Coastal Clean-up Day",
          "Join volunteers to clean the beaches of Oran. Gloves, bags and lunch are provided.",
          "Oran", None, "", 15, 20, 20, ""),
        E("Scholarship", "Green Leaders Grant",
          "Funding for young people leading an environmental project in their community.",
          "Online", 3000, "EUR", 60, 90, 300, "https://example.com/green-grant"),
    ]),
    dict(email="club@codingclub-demo.dz", name="UMBB Coding Club", type="CLUB",
         city="Boumerdes", approve=True, events=[
        E("Hackathon", "UMBB Code Sprint",
          "A 24-hour coding contest for students of all levels. Algorithms, web and mobile tracks.",
          "UMBB Campus, Boumerdes", 100000, "DZD", 25, 35, 36, "https://example.com/code-sprint"),
        E("Club", "Join the Coding Club",
          "Weekly workshops on web development, algorithms and open source. New members are welcome all year.",
          "UMBB Campus, Boumerdes", None, "", 80, 90, 360, ""),
    ]),
    dict(email="info@newcomer-demo.dz", name="Newcomer Labs", type="COMPANY",
         city="Constantine", approve=False, events=[]),
]

admin_h = login(ADMIN_EMAIL, ADMIN_PASS)

r = requests.get(f"{BASE}/api/events/categories/", timeout=30)
cats = {c["nom"]: c["id"] for c in as_list(r.json())}
for needed in ("Hackathon", "Scholarship", "Event", "Club"):
    if needed not in cats:
        die(f"category {needed} is missing")

r = requests.get(f"{BASE}/api/auth/organizers/", headers=admin_h, timeout=30)
known = {o["email"].lower(): o for o in as_list(r.json())}

for o in ORGS:
    item = known.get(o["email"].lower())
    if item:
        oid = item["id"]
        status = item.get("verification_status")
        print("exists:", o["email"], oid, status)
    else:
        files = {"official_document": ("document.png", PNG, "image/png")}
        data = {"email": o["email"], "password": ORG_PASS, "organization_name": o["name"],
                "organization_type": o["type"], "city": o["city"], "website": "https://example.com"}
        r = requests.post(f"{BASE}/api/auth/register/", data=data, files=files, timeout=30)
        if r.status_code not in (200, 201):
            die(f"register {o['email']}: {r.status_code} {r.text[:300]}")
        oid, status = r.json()["id"], "PENDING"
        print("registered:", o["email"], oid)

    if o["approve"] and status != "APPROVED":
        r = requests.post(f"{BASE}/api/admin/moderation/organizers/{oid}/validate/", headers=admin_h, timeout=30)
        print("  validate ->", r.status_code)
        if r.status_code != 200:
            die(f"validate failed: {r.text[:300]}")

    if not o["approve"]:
        continue

    org_h = login(o["email"], ORG_PASS)
    mine = requests.get(f"{BASE}/api/events/mine/", headers=org_h, timeout=30).json()
    if (mine["count"] if isinstance(mine, dict) else len(mine)) > 0:
        print("  events already exist, skipped")
        continue

    for ev in o["events"]:
        payload = {k: v for k, v in ev.items() if k not in ("cat", "approve")}
        payload["categorie"] = cats[ev["cat"]]
        r = requests.post(f"{BASE}/api/events/mine/", json=payload, headers=org_h, timeout=30)
        if r.status_code != 201:
            print("  create failed:", ev["titre"], r.status_code, r.text[:200])
            continue
        eid = r.json()["id"]
        r = requests.post(f"{BASE}/api/events/mine/{eid}/submit/", headers=org_h, timeout=30)
        if r.status_code != 200:
            print("  submit failed:", ev["titre"], r.status_code, r.text[:200])
            continue
        if ev["approve"]:
            r = requests.post(f"{BASE}/api/admin/moderation/events/{eid}/approve/", headers=admin_h, timeout=30)
            print("  approved:", ev["titre"], r.status_code)
        else:
            print("  left pending:", ev["titre"])

time.sleep(4)
pub = requests.get(f"{BASE}/api/events/", timeout=30).json()
pend = requests.get(f"{BASE}/api/events/moderation/", headers=admin_h, timeout=30).json()
print("\nPublic events:", pub["count"], "| pending events:", pend["count"])
print("Organizer accounts use the password:", ORG_PASS)
