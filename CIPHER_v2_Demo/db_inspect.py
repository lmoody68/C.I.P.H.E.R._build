import sqlite3
import pathlib

base_dir = pathlib.Path(__file__).parent.resolve()
p = base_dir / 'cipher_sessions.db'
out = base_dir / 'db_inspect_output.txt'
lines = []
lines.append(f"DB path: {p}")
lines.append(f"DB exists: {p.exists()} size: {p.stat().st_size if p.exists() else 0}")
if not p.exists():
    out.write_text('\n'.join(lines))
    raise SystemExit(0)

con = sqlite3.connect(p)
cur = con.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
lines.append(f"Tables: {cur.fetchall()}")
cur.execute('SELECT count(*) FROM resolution_sessions')
lines.append(f"Count: {cur.fetchone()[0]}")
cur.execute('SELECT session_id, timestamp, issue_type, summary FROM resolution_sessions ORDER BY timestamp DESC LIMIT 5')
rows = cur.fetchall()
lines.append('Recent top 5:')
for r in rows:
    lines.append(str(r))
con.close()
out.write_text('\n'.join(lines))
