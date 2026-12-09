#!/bin/bash
cd "$(dirname "$0")"
read -p "Admin email to create: " ADM_EMAIL
read -s -p "Admin password (min 8 characters): " ADM_PASS; echo

run() { (cd "backend/$1" && shift && docker compose exec -T "$@"); }

echo "== Migrations"
run auth-service auth-service python manage.py migrate --noinput | tail -1
run admin-service admin-service python manage.py migrate --noinput | tail -1
run event-service event-service python manage.py migrate --noinput | tail -1
run organizer-service-2 organizer-service python manage.py migrate --noinput | tail -1

echo "== Admin account"
run auth-service -e ADM_EMAIL="$ADM_EMAIL" -e ADM_PASS="$ADM_PASS" auth-service python manage.py shell <<'PY'
import os
from accounts.models import User
u, _ = User.objects.get_or_create(email=os.environ["ADM_EMAIL"])
u.role = "ADMIN"
u.is_staff = True
u.is_superuser = True
u.is_active = True
u.set_password(os.environ["ADM_PASS"])
u.save()
print("admin ready:", u.id, u.email, u.role)
PY

echo "== Categories"
run event-service event-service python manage.py shell <<'PY'
from evenements.models import Categorie
for n in ["Hackathon", "Scholarship", "Event", "Club"]:
    Categorie.objects.get_or_create(nom=n)
print(list(Categorie.objects.values_list("id", "nom")))
PY

echo "== Demo organizers and events"
run admin-service -e ADM_EMAIL="$ADM_EMAIL" -e ADM_PASS="$ADM_PASS" admin-service python - < seed_demo.py
