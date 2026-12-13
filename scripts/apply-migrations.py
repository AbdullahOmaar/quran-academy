import json, os, pathlib, sys, urllib.request

EXPECTED_PROJECT_REF = "xcgyepborwglivrmyyto"
ref = os.environ.get("SUPABASE_PROJECT_REF", "").strip()
token = os.environ.get("SUPABASE_ACCESS_TOKEN", "")
if ref != EXPECTED_PROJECT_REF:
    print(f"::error::Refusing database access: SUPABASE_PROJECT_REF must be {EXPECTED_PROJECT_REF!r}.")
    sys.exit(1)
if not token:
    print("::error::SUPABASE_ACCESS_TOKEN secret is missing. Add it in repo Settings > Secrets > Actions.")
    sys.exit(1)

def query(sql):
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{ref}/database/query",
        data=json.dumps({"query": sql}).encode(),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST")
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read() or b"[]")

query("create table if not exists quran_academy.schema_migrations(name text primary key, applied_at timestamptz not null default now());")
applied = {r["name"] for r in query("select name from quran_academy.schema_migrations;")}
# The initial migration was applied manually before this workflow existed.
query("insert into quran_academy.schema_migrations(name) values('20261213010000_wird_quran_academy.sql') on conflict do nothing;")
applied.add("20261213010000_wird_quran_academy.sql")
for f in sorted(pathlib.Path("supabase/migrations").glob("*.sql")):
    if f.name in applied:
        print("skip", f.name); continue
    print("apply", f.name)
    query("begin;\n" + f.read_text() + "\ninsert into quran_academy.schema_migrations(name) values('" + f.name + "');\ncommit;")
print("migrations up to date")
