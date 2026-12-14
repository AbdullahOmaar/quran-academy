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
    # Migration files are authored with an optional outer BEGIN/COMMIT pair.
    # Remove only those outer transaction markers so DDL and ledger insertion
    # execute in one atomic transaction through the Supabase Management API.
    lines = f.read_text().splitlines()
    nonempty = [i for i, line in enumerate(lines) if line.strip()]
    if nonempty and lines[nonempty[0]].strip().lower() == "begin;":
        lines.pop(nonempty[0])
    nonempty = [i for i, line in enumerate(lines) if line.strip()]
    if nonempty and lines[nonempty[-1]].strip().lower() == "commit;":
        lines.pop(nonempty[-1])
    migration_sql = "\n".join(lines)
    escaped_name = f.name.replace("'", "''")
    query(
        "begin;\n"
        + migration_sql
        + "\ninsert into quran_academy.schema_migrations(name) values('"
        + escaped_name
        + "');\ncommit;"
    )
print("migrations up to date")
