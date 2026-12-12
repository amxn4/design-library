#!/usr/bin/env python3
"""Pusht Dateien als Batch-Commits in ein GitHub-Repo (ueber Composio MCP).

Die JSON-RPC-Payload wird in eine Datei geschrieben und per `curl --data-binary @datei`
gesendet — sonst sprengt die Payload das Argumentlimit.
Dateien gehen base64-kodiert, damit Umlaute und Sonderzeichen heil bleiben.
"""
import base64, json, os, re, subprocess, sys, tempfile, time

KEY = os.environ.get("MCP_COMPOSIO_API_KEY", "")
URL = "https://connect.composio.dev/mcp"
BATCH = 25


def call(name, args):
    payload = {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
               "params": {"name": name, "arguments": args}}
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
        json.dump(payload, fh)
        path = fh.name
    try:
        p = subprocess.run(["curl", "-s", URL, "-H", "Authorization: Bearer " + KEY,
                            "-H", "Content-Type: application/json",
                            "-H", "Accept: application/json, text/event-stream",
                            "--data-binary", "@" + path], capture_output=True, text=True)
    finally:
        os.unlink(path)
    for m in re.finditer(r"data: (\{.*?)\n", p.stdout):
        d = json.loads(m.group(1))
        txt = d.get("result", {}).get("content", [{}])[0].get("text", "")
        try:
            return json.loads(txt)
        except Exception:
            return {"raw": txt}
    return {"raw": p.stdout[:300]}


def main():
    root, owner, repo, branch = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    prefix = sys.argv[5].strip("/") if len(sys.argv) > 5 else ""
    skip = {"tools/push.py"}
    files = []
    for dirpath, dirs, names in os.walk(root):
        dirs[:] = [d for d in dirs if d != ".git"]
        for n in names:
            full = os.path.join(dirpath, n)
            rel = os.path.relpath(full, root)
            if rel in skip:
                continue
            files.append((os.path.join(prefix, rel) if prefix else rel, full))
    files.sort()
    start = int(sys.argv[6]) if len(sys.argv) > 6 else 0
    files = files[start:]
    print(f"{len(files)} Dateien ab {start} -> {owner}/{repo}:{branch}", flush=True)
    for i in range(0, len(files), BATCH):
        chunk = files[i:i + BATCH]
        upserts = [{"path": p, "encoding": "base64",
                    "content": base64.b64encode(open(f, "rb").read()).decode()}
                   for p, f in chunk]
        r = call("COMPOSIO_MULTI_EXECUTE_TOOL", {"tools": [{
            "tool_slug": "GITHUB_COMMIT_MULTIPLE_FILES",
            "arguments": {"owner": owner, "repo": repo, "branch": branch,
                          "message": f"Add {chunk[0][0]} ({len(chunk)} Dateien)",
                          "upserts": upserts}}]})
        blob = json.dumps(r)
        ok = '"successful": true' in blob or '"successful":true' in blob
        tries = 0
        while not ok and ("403" in blob or "rate limit" in blob) and tries < 12:
            tries += 1
            wait = 180 if "rate limit" in blob else 15 * tries
            print(f"  warte {wait}s (Versuch {tries})", flush=True)
            time.sleep(wait)
            r = call("COMPOSIO_MULTI_EXECUTE_TOOL", {"tools": [{
                "tool_slug": "GITHUB_COMMIT_MULTIPLE_FILES",
                "arguments": {"owner": owner, "repo": repo, "branch": branch,
                              "message": f"Add {chunk[0][0]} ({len(chunk)} Dateien)",
                              "upserts": upserts}}]})
            blob = json.dumps(r)
            ok = '"successful": true' in blob or '"successful":true' in blob
        print(f"{start + i + len(chunk)}/{start + len(files)} "
              f"{'ok' if ok else 'FEHLER ' + blob[:140]}", flush=True)
        time.sleep(6)


if __name__ == "__main__":
    main()
