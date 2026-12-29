#!/bin/bash
# נועל את מפתח ה-API של Firebase כך שיעבוד רק מהאתר של החווה (הגנה משימוש לרעה מאתרים אחרים).
set -e
P=chavat-sheli
KEY=AIzaSyC3Mpp83yQqrgtpGHo8ClTyxDTVHFIhH84
NAME=$(gcloud services api-keys lookup "$KEY" --project $P --format='value(name)')
TOKEN=$(gcloud auth print-access-token)
curl -s -H "Authorization: Bearer $TOKEN" "https://apikeys.googleapis.com/v2/$NAME" > /tmp/key.json
python3 - <<'PY'
import json
k=json.load(open('/tmp/key.json')); r=k.get('restrictions',{})
r['browserKeyRestrictions']={'allowedReferrers':['https://chavat-sheli.web.app/*','https://chavat-sheli.firebaseapp.com/*','https://nirnag.github.io/*']}
json.dump({'restrictions':r},open('/tmp/patch.json','w'))
print('api targets kept:',len(r.get('apiTargets',[])))
PY
curl -s -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  "https://apikeys.googleapis.com/v2/$NAME?updateMask=restrictions" -d @/tmp/patch.json | grep -o '"done": *[a-z]*' || true
sleep 3
gcloud services api-keys describe "$NAME" --format='value(restrictions.browserKeyRestrictions.allowedReferrers)'
echo HARDEN_OK
