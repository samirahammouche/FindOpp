#!/bin/bash
BASE=http://localhost
RAND=$RANDOM
ORG_EMAIL="org$RAND@test.com"
ORG_PASS="Orgpass$RAND!"

read -p "Admin email: " AEMAIL; read -s -p "Admin password: " APASS; echo
login() { curl -s -X POST $BASE/api/auth/login/ -H "Content-Type: application/json" \
  -d "{\"email\":\"$1\",\"password\":\"$2\"}"; }
tok() { python3 -c "import sys,json; print(json.load(sys.stdin).get('access',''))"; }

echo "== 1. Register organizer $ORG_EMAIL"
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" | base64 -d > /tmp/doc.png
curl -s -X POST $BASE/api/auth/register/ \
  -F email=$ORG_EMAIL -F password=$ORG_PASS -F organization_name="Test Org $RAND" \
  -F organization_type=NGO -F city=Alger -F website=https://example.com \
  -F official_document=@/tmp/doc.png | tee /tmp/reg.json; echo
ORG_ID=$(python3 -c "import json; print(json.load(open('/tmp/reg.json')).get('id',''))")
echo "Organizer id: $ORG_ID"
[ -z "$ORG_ID" ] && { echo "Registration failed, stopping"; exit 1; }

echo "== 2. Login before validation (expect refusal)"
login $ORG_EMAIL $ORG_PASS; echo

echo "== 3. Admin validates"
ATOKEN=$(login $AEMAIL $APASS | tok)
curl -s -w "\nHTTP %{http_code}\n" -X POST $BASE/api/admin/moderation/organizers/$ORG_ID/validate/ \
  -H "Authorization: Bearer $ATOKEN"

echo "== 4. Organizer login"
OTOKEN=$(login $ORG_EMAIL $ORG_PASS | tok)
echo "organizer token length: ${#OTOKEN}"

echo "== 5. Create category (admin) and event (organizer)"
CAT=$(curl -s -X POST $BASE/api/events/categories/ -H "Authorization: Bearer $ATOKEN" \
  -H "Content-Type: application/json" -d "{\"nom\":\"Cat$RAND\"}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))")
echo "category id: $CAT"
EV=$(curl -s -X POST $BASE/api/events/mine/ -H "Authorization: Bearer $OTOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"titre\":\"Event $RAND\",\"description\":\"demo\",\"dateLimite\":\"2027-06-30\",\"categorie\":$CAT}" \
  | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))")
echo "event id: $EV"

echo "== 6. Submit"
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST $BASE/api/events/mine/$EV/submit/ \
  -H "Authorization: Bearer $OTOKEN"

echo "== 7. Admin approves via admin-service (RabbitMQ)"
curl -s -w "\nHTTP %{http_code}\n"