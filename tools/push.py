#!/usr/bin/env python3
"""Pusht Dateien als Batch-Commits (grosse Dateien ueber Blob+Trees) in ein GitHub-Repo (ueber Composio MCP).

Die JSON-RPC-Payload wird in eine Datei geschrieben und per `curl --data-binary @datei`
gesendet — sonst sprengt die Payload das Argumentlimit.
Dateien gehen base64-kodiert, damit Umlaute und Sonderzeichen heil bleiben.
"""
import base64, json, os, re, subprocess, sys, tempfile, time

KEY = os.environ.get("MCP_COMPOSIO_API_KEY", "")
URL = "https://connect.composio.dev/mcp"
BATCH = 25
MAXBYTES = 400_000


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


def token_and_endpoint():
    """GitHub-Zugang aus der Composio-Connection holen (Token bleibt im Prozess)."""
    r = call("COMPOSIO_MANAGE_CONNECTIONS", {"toolkits": ["github"]})
    blob = json.dumps(r)
    m = re.search(r'"api_?[kK]ey"\s*:\s*"([^"]+)"', blob) or re.search(r'"access_token"\s*:\s*"([^"]+)"', blob)
    if not m:
        # 2. Weg: Token ueber die Composio-Proxy-API
        r2 = call("GITHUB_GET_THE_AUTHENTICATED_USER", {})
        blob2 = json.dumps(r2)
        m = re.search(r'gh[pousr]_[A-Za-z0-9]{20,}', blob2)
        if not m:
            raise SystemExit("kein GitHub-Token gefunden: " + blob[:300])
        return m.group(0)
    return m.group(1)


def gh(token, path, method="GET", body=None):
    url = "https://api.github.com" + path
    cmd = ["curl", "-s", "-X", method, url,
           "-H", "Authorization: Bearer " + token,
           "-H", "Accept: application/vnd.github+json",
           "-H", "X-GitHub-Api-Version: 2022-11-28"]
    tmp = None
    if body is not None:
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as fh:
            json.dump(body, fh)
            tmp = fh.name
        cmd += ["-H", "Content-Type: application/json", "--data-binary", "@" + tmp]
    try:
        p = subprocess.run(cmd, capture_output=True, text=True)
    finally:
        if tmp:
            os.unlink(tmp)
    try:
        return json.loads(p.stdout or "{}")
    except Exception:
        return {"raw": p.stdout[:300], "stderr": p.stderr[:300]}


def push_big(root, owner, repo, branch, prefix, big, token):
    """Grosse Dateien: Blob -> Tree -> Commit -> Ref (Inhalte bleiben base64)."""
    for i in range(0, len(big), 5):
        chunk = big[i:i + 5]
        tree = []
        for rel, full in chunk:
            b = gh(token, f"/repos/{owner}/{repo}/git/blobs", "POST",
                   {"content": base64.b64encode(open(full, "rb").read()).decode(),
                    "encoding": "base64"})
            if "sha" not in b:
                print("  BLOB FEHLER", rel, json.dumps(b)[:160], flush=True)
                continue
            tree.append({"path": os.path.join(prefix, rel) if prefix else rel,
                         "mode": "100644", "type": "blob", "sha": b["sha"]})
        if not tree:
            continue
        head = gh(token, f"/repos/{owner}/{repo}/git/ref/heads/{branch}")
        parent = head.get("object", {}).get("sha")
        if not parent:
            print("  REF FEHLER", json.dumps(head)[:200], flush=True)
            return
        t = gh(token, f"/repos/{owner}/{repo}/git/trees", "POST",
               {"base_tree": parent, "tree": tree})
        c = gh(token, f"/repos/{owner}/{repo}/git/commits", "POST",
               {"message": f"Add {chunk[0][0]} ({len(tree)} grosse Dateien)",
                "tree": t.get("sha"), "parents": [parent]})
        u = gh(token, f"/repos/{owner}/{repo}/git/refs/heads/{branch}", "PATCH",
               {"sha": c.get("sha"), "force": False})
        ok = "object" in u or "ref" in u
        print(f"blob {i + len(chunk)}/{len(big)} {'ok' if ok else 'FEHLER ' + json.dumps(u)[:140]}",
              flush=True)
        time.sleep(4)


def main():
    root, owner, repo, branch = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    prefix = sys.argv[5].strip("/") if len(sys.argv) > 5 else ""
    skip = {"tools/push.py"}
    files, big = [], []
    for dirpath, dirs, names in os.walk(root):
        dirs[:] = [d for d in dirs if d != ".git"]
        for n in names:
            full = os.path.join(dirpath, n)
            rel = os.path.relpath(full, root)
            if rel in skip:
                continue
            if os.path.getsize(full) > MAXBYTES:
                big.append((rel, full))
            else:
                files.append((os.path.join(prefix, rel) if prefix else rel, full))
    files.sort()
    start = int(sys.argv[6]) if len(sys.argv) > 6 else 0
    files = files[start:]
    print(f"{len(files)} Dateien ab {start}, {len(big)} grosse -> {owner}/{repo}:{branch}", flush=True)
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
        ok = '"successful": true' in blob
        tries = 0
        while not ok and ("403" in blob or "rate limit" in blob or "422" in blob) and tries < 12:
            tries += 1
            wait = 180 if "rate limit" in blob else 10 * tries
            print(f"  warte {wait}s (Versuch {tries})", flush=True)
            time.sleep(wait)
            r = call("COMPOSIO_MULTI_EXECUTE_TOOL", {"tools": [{
                "tool_slug": "GITHUB_COMMIT_MULTIPLE_FILES",
                "arguments": {"owner": owner, "repo": repo, "branch": branch,
                              "message": f"Add {chunk[0][0]} ({len(chunk)} Dateien)",
                              "upserts": upserts}}]})
            blob = json.dumps(r)
            ok = '"successful": true' in blob
        print(f"{start + i + len(chunk)}/{start + len(files)} "
              f"{'ok' if ok else 'FEHLER ' + blob[:140]}", flush=True)
        time.sleep(6)
    if big:
        push_big(root, owner, repo, branch, prefix, big, token_and_endpoint())


if __name__ == "__main__":
    main()
