#!/usr/bin/env python3
import hashlib, json, os, shutil, struct
from pathlib import Path
ROOT=Path.cwd(); SOURCE=Path("/tmp/wird-live-source")
DEST=ROOT/"docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24"; DEST.mkdir(parents=True,exist_ok=True)
existing_summary=DEST/"summary.json"
if existing_summary.is_file():
 try:
  existing=json.loads(existing_summary.read_text(encoding="utf-8"))
  if existing.get("productionTeacherWaitingCapture") is True and existing.get("sourceArtifactName") and existing.get("sourceArtifact"):
   print("Evidence archive already exists with source provenance; preserving first verified capture set.")
   raise SystemExit(0)
 except json.JSONDecodeError: pass
LIVE_SHA="b61213ed9c0c6cfcefb8aaad3da5419584a7627b"; ORIGIN="https://wirdacademy.pages.dev"
SOURCE_RUN_ID=os.environ.get("SOURCE_RUN_ID","unknown")
SOURCE_ARTIFACT_ID=os.environ.get("SOURCE_ARTIFACT_ID","unknown")
SOURCE_ARTIFACT_NAME=os.environ.get("SOURCE_ARTIFACT_NAME","live-production-role-mushaf-artifact")
def read_json(rel): return json.loads((SOURCE/rel).read_text(encoding="utf-8"))
def sanitize(v):
 if isinstance(v,dict):
  o={}
  for k,x in v.items():
   if k.lower() in {"userid","accountuserid","authuserid","sessionid","visibleids"}: continue
   if any(s in k.lower() for s in ("password","token","secret","authorization","cookie","privatekey","apikey")): continue
   o[k]=sanitize(x)
  return o
 if isinstance(v,list): return [sanitize(x) for x in v]
 if isinstance(v,str) and ("Bearer " in v or "sb_secret_" in v): return "[REDACTED]"
 return v
def copy_image(src_rel,dest_name):
 src=SOURCE/src_rel
 if not src.is_file(): raise SystemExit("Missing required source capture: "+src_rel)
 target=DEST/dest_name; shutil.copyfile(src,target); data=target.read_bytes()
 if data[:8] != b"\x89PNG\r\n\x1a\n": raise SystemExit("Not a PNG: "+dest_name)
 w,h=struct.unpack(">II",data[16:24])
 if w!=390: raise SystemExit(f"Expected 390px width for {dest_name}, got {w}")
 return {"file":dest_name,"width":w,"height":h,"sha256":hashlib.sha256(data).hexdigest()}
def write_json(name,value): (DEST/name).write_text(json.dumps(sanitize(value),ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
learning=read_json("wird-14-live-learning-route-audit/summary.json")
if learning.get("status")!="passed" or learning.get("origin")!=ORIGIN or learning.get("deployment",{}).get("deployedSha")!=LIVE_SHA: raise SystemExit("WIRD-14 audit is not bound to expected live deployment")
if learning.get("productionWrites")!=0 or learning.get("productionDeletes")!=0 or len(learning.get("results",[]))!=6: raise SystemExit("WIRD-14 read-only audit incomplete or mutating")
learning_roles=[]
for role in ("student","teacher","admin"):
 rel=f"wird-14-live-learning-route-audit/{role}-mobile-390.png"
 cap=next((x for x in learning["results"] if x.get("role")==role and x.get("viewport",{}).get("width")==390),None)
 if not cap or cap.get("classification")!="live-production-read-only": raise SystemExit("Missing live 390 learning capture: "+role)
 if cap.get("mutatingDataRequests") or cap.get("runtimeErrors"): raise SystemExit("Mutation/runtime error in "+role)
 img=copy_image(rel,f"learning-{role}-390.png"); cap["archivedScreenshot"]=img["file"]; cap["archivedImage"]=img
 write_json(f"learning-{role}-390.json",cap)
 learning_roles.append({"role":role,"route":cap["route"],**img,"authentication":cap.get("authentication"),"classification":cap.get("classification"),"mutatingDataRequests":cap.get("mutatingDataRequests"),"runtimeErrors":cap.get("runtimeErrors"),"loadingVisible":cap.get("stateInventory",{}).get("loadingVisible"),"emptyMessages":cap.get("stateInventory",{}).get("emptyMessages",[])})
filled=read_json("live-filled-demo-390-production/summary.json")
if filled.get("origin")!=ORIGIN or not filled.get("roleAuthenticationEvidence") or any(item.get("mode")!="demo_mode_visual_only" for item in filled.get("roleAuthenticationEvidence",[])): raise SystemExit("Home/profile captures are not bound to live production quick-access demo mode")
teacher=read_json("wird-17-live-quick-access/summary.json")
if teacher.get("origin")!=ORIGIN or teacher.get("visualDemoOnly") is not True or teacher.get("theme")!="dark": raise SystemExit("WIRD-17 quick-access capture is not live production dark-mode demo-only evidence")
if teacher.get("productionWrites")!=0 or teacher.get("productionDeletes")!=0 or teacher.get("mutatingRequests") or teacher.get("runtimeErrors"): raise SystemExit("WIRD-17 quick-access capture recorded a production mutation/runtime error")
teacher_img=copy_image("wird-17-live-quick-access/teacher-calendar-390.png","teacher-calendar-quick-access-live-390.png")
waiting_state_visible=bool(teacher.get("waitingStateVisible"))
detail_img=None
if waiting_state_visible and teacher.get("waitingStateScreenshot"):
 detail_img=copy_image("wird-17-live-quick-access/"+teacher["waitingStateScreenshot"],"teacher-waiting-link-state-390.png")
blocker={"status":"OBSERVED-QUICK-ACCESS-DEMO" if waiting_state_visible else "BLOCKED-OWNER","origin":ORIGIN,"deployedSha":LIVE_SHA,"route":teacher.get("route"),"viewport":{"width":390,"height":844},"theme":"dark","authentication":"quick_access_demo_ui","visualDemoOnly":True,"visibleSessionRows":teacher.get("visibleSessionRows"),"visibleRealSessionRows":teacher.get("visibleRealSessionRows"),"visibleDemoSessionRows":teacher.get("visibleDemoSessionRows"),"visibleSessionIds":teacher.get("visibleSessionIds"),"detailRoute":teacher.get("detailRoute"),"waitingStateVisible":waiting_state_visible,"waitingStateText":teacher.get("waitingStateText"),"ownerBlockers":teacher.get("ownerBlockers") or ([] if waiting_state_visible else ["BLOCKED-OWNER: live production quick-access teacher calendar exposed no real assigned session with the teacher-link waiting state. A real owner-assigned session is required; no session or meeting URL was created."]),"screenshot":teacher_img,"waitingStateScreenshot":detail_img,"productionWrites":0,"productionDeletes":0,"captureSource":"wird-17-live-quick-access","safety":"Quick-access demo UI only; no production session, class, meeting URL, write or delete was created or changed."}

internal=[]
for label,src,dest in [("home","live-filled-demo-390-production/student-dashboard-ar-390.png","internal-home-live-390.png"),("profile","live-filled-demo-390-production/student-profile-social-ar-390.png","internal-profile-live-390.png"),("chat","live-role-screen-matrix-production/student-chat-fixed-composer-mobile-390.png","internal-chat-live-390.png")]:
 img=copy_image(src,dest); internal.append({"screen":label,"source":src,**img,"classification":"live-production-capture-quick-access-demo"})
student=next(x for x in learning_roles if x["role"]=="student")
internal.append({"screen":"learning","source":"wird-14-live-learning-route-audit/student-mobile-390.png",**{k:student[k] for k in ("file","width","height","sha256")},"route":student["route"],"classification":"live-production-read-only"})
nusuk={"parityStatus":"not_signed_off","sourceDocuments":["docs/ui-ux-reference-nusuk.md","docs/NUSUK-RESOURCES.md"],"availableReference":"apps/web/artifacts/nusuk-reference-comparison/michele-05.png","referenceType":"compressed case-study export, not raw internal 390px capture or original Figma export","storeAssets":"Official App Store/Google Play captures are promotional/listing material, not like-for-like internal UI.","comparisons":[{"screen":"internal home/dashboard","classification":"BLOCKED","reason":"No equivalent raw internal Nusuk home/dashboard capture."},{"screen":"learning","classification":"BLOCKED","reason":"No equivalent raw internal Nusuk learning route capture."},{"screen":"profile","classification":"BLOCKED","reason":"No equivalent raw internal Nusuk profile capture."},{"screen":"chat","classification":"BLOCKED","reason":"No equivalent raw internal Nusuk chat capture."}],"ownerSignoff":"Required before parityStatus can change."}
write_json("nusuk-comparison-classification.json",nusuk)
(DEST/"nusuk-side-by-side-390.md").write_text("""# Nusuk 390px side-by-side evidence

The Wird column contains live production captures at 390px: home/profile/chat through quick-access demo UI (VISUAL_DEMO_ONLY), and learning through authenticated Supabase read-only capture. The Nusuk column uses official store promo/listing images already referenced by the project; these are explicitly not raw internal Nusuk screens. The compressed Michele Sabty case-study export is described in docs/NUSUK-RESOURCES.md, but the image itself is not a tracked file in the current repository tree and is not an original Figma export. No promo or case-study asset is used to claim parity.

| Wird internal screen (live 390) | Available official Nusuk store material (promo only) | Classification |
|---|---|---|
| ![Wird home](internal-home-live-390.png) | ![Nusuk App Store home promo](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/8d/e3/48/8de348b7-501e-778d-1d79-79d6887431e9/Status_U003d01_U002c_RTL_U003dOff.png/600x1300bb.webp) | BLOCKED — no raw internal home equivalent |
| ![Wird learning](learning-student-390.png) | ![Nusuk App Store journey promo](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/da/ad/6f/daad6f37-fce2-2b72-ff11-e352bf39ab05/Status_U003d03_U002c_RTL_U003dOff.png/600x1300bb.webp) | BLOCKED — no raw internal learning equivalent |
| ![Wird profile](internal-profile-live-390.png) | ![Nusuk App Store services promo](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/28/12/1e/28121e8e-dcfa-f0b1-88d9-5e04adb21682/Status_U003d02_U002c_RTL_U003dOff.png/600x1300bb.webp) | BLOCKED — no raw internal profile equivalent |
| ![Wird chat](internal-chat-live-390.png) | ![Nusuk Google Play promo](https://play-lh.googleusercontent.com/C_7Hm_1TVZU-STWcpQvdDW7uLmGPqFBKq1JEuoui2bJRmI-bof-JG8qzTNtnWQU1G2Hu-e5BJxdR7JXNf3DD=w1052-h592-rw) | BLOCKED — no raw internal chat equivalent |

Nusuk remains not_signed_off until like-for-like raw references and owner review are available.
""",encoding="utf-8")
summary={"status":"archived_live_read_only_evidence","origin":ORIGIN,"deployedSha":LIVE_SHA,"bundle":"/assets/index-BGMXyEro.js","workflowRun":SOURCE_RUN_ID,"sourceArtifact":SOURCE_ARTIFACT_ID,"sourceArtifactName":SOURCE_ARTIFACT_NAME,"viewport":{"width":390,"height":844},"learning":learning_roles,"learningStateLimits":{"loadedRoute":"observed live","emptyContent":"observed in route content","loading":"not captured; loadingVisible=false","error":"not captured; no production fault injection"},"teacherWaiting":blocker,"internalScreens":internal,"nusuk":nusuk,"productionDemoCapture":True,"productionTeacherWaitingCapture":True,"productionWrites":0,"productionDeletes":0}
write_json("summary.json",summary)
(DEST/"provenance.md").write_text(f"""# Evidence provenance — 2026-12-24

- Origin: {ORIGIN}
- Deployed/source commit: {LIVE_SHA}
- Bundle: /assets/index-BGMXyEro.js (HTTP 200)
- Source workflow run: {SOURCE_RUN_ID}
- Source artifact ID: {SOURCE_ARTIFACT_ID}
- Source artifact name: {SOURCE_ARTIFACT_NAME}
- Learning screenshots are authenticated Supabase read-only live production captures. Home/profile/chat and teacher calendar screenshots are live production quick-access demo UI captures with VISUAL_DEMO_ONLY=true; they are not claimed as authenticated Supabase sessions.
- Learning routes: student /student/learning, teacher /teacher/learning, admin /admin/learning; all 390×844.
- Each learning record has no mutating data requests and no runtime errors. Read-only RPC requests are recorded in per-role JSON.
- Learning state limits: current empty-content messages are observed; loadingVisible=false; no production error was injected or captured.
- Teacher waiting test: live production quick-access demo route /teacher?tab=calendar. The exact observed session visibility and waitingStateVisible result are recorded in wird-17-live-blocker.json. No session or meeting URL was created; if the waiting state is absent, the blocker is an owner-assigned real session.
- No production session, class, meeting URL, write or delete was created or changed.
- Nusuk references: docs/ui-ux-reference-nusuk.md and docs/NUSUK-RESOURCES.md; available Michele Sabty image is a compressed case-study export, while store assets are promotional/listing captures. No raw internal 390px Nusuk screens are available.
- #14 remains PARTIAL; #17 remains PARTIAL/BLOCKED-OWNER; #28 remains PARTIAL pending owner acceptance. Nusuk not_signed_off.
""",encoding="utf-8")
manifest=[]
for p in sorted(DEST.iterdir()):
 if p.is_file() and p.name!="SHA256SUMS": manifest.append(f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}")
(DEST/"SHA256SUMS").write_text("\n".join(manifest)+"\n",encoding="utf-8")
print(json.dumps({"archived":[p.name for p in sorted(DEST.iterdir())],"learning":len(learning_roles),"internal":len(internal),"teacherWaiting":blocker["status"]}))
