#!/usr/bin/env python3
"""Fill in what `bd linear sync --push` doesn't: project, parents, and relations.

For every bead linked to a Linear issue (external_ref), this:
  - puts the issue in LINEAR_PROJECT_ID
  - sets its Linear parent to the epic's issue (if bd hasn't already)
  - creates Linear "blocks" relations for bd `blocks` deps
  - creates Linear "related" relations for bd `relates-to` deps

Idempotent: existing project/parent/relations are left alone. Run after each push:

    bd linear sync --push && uv run scripts/linear-links.py [--dry-run]

Reads LINEAR_API_KEY (from the environment or .env) and LINEAR_PROJECT_ID
(environment, else the "watstix" project id below).
"""

import json
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.request import Request, urlopen

API = "https://api.linear.app/graphql"
DEFAULT_PROJECT_ID = "b8dc29b7-55b8-4592-9a20-2b85586c5cdd"  # "watstix"
REF_RE = re.compile(r"linear\.app/[^/]+/issue/([A-Z]+-\d+)")


def api_key():
    key = os.environ.get("LINEAR_API_KEY")
    env = Path(__file__).resolve().parent.parent / ".env"
    if not key and env.exists():
        for line in env.read_text().splitlines():
            if line.startswith("LINEAR_API_KEY="):
                key = line.split("=", 1)[1].strip().strip("'\"")
    if not key:
        sys.exit("LINEAR_API_KEY not set (env or .env)")
    return key


def gql(key, query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = Request(API, body, {"Authorization": key, "Content-Type": "application/json"})
    with urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read())
    if data.get("errors"):
        raise RuntimeError(data["errors"])
    return data["data"]


ISSUE_Q = """query($id: String!) { issue(id: $id) {
  id identifier project { id } parent { id }
  relations { nodes { type relatedIssue { id } } }
} }"""


def main():
    dry = "--dry-run" in sys.argv
    key = api_key()
    project_id = os.environ.get("LINEAR_PROJECT_ID", DEFAULT_PROJECT_ID)

    beads = json.loads(subprocess.check_output(["bd", "list", "--all", "--json"]))
    ident = {}  # bead id -> Linear identifier (NON-12)
    for b in beads:
        m = REF_RE.search(b.get("external_ref") or "")
        if m:
            ident[b["id"]] = m.group(1)

    issues = {bid: gql(key, ISSUE_Q, {"id": lid})["issue"] for bid, lid in ident.items()}
    changes = 0

    def do(desc, mutation, variables):
        nonlocal changes
        changes += 1
        print(("[dry-run] " if dry else "") + desc)
        if not dry:
            gql(key, mutation, variables)

    update = "mutation($id: String!, $input: IssueUpdateInput!) { issueUpdate(id: $id, input: $input) { success } }"
    relate = (
        "mutation($input: IssueRelationCreateInput!) "
        "{ issueRelationCreate(input: $input) { success } }"
    )

    for b in beads:
        issue = issues.get(b["id"])
        if not issue:
            continue
        if (issue["project"] or {}).get("id") != project_id:
            do(
                f"{issue['identifier']}: set project",
                update,
                {"id": issue["id"], "input": {"projectId": project_id}},
            )

        parent = issues.get(b.get("parent") or "")
        if parent and (issue["parent"] or {}).get("id") != parent["id"]:
            do(
                f"{issue['identifier']}: parent -> {parent['identifier']}",
                update,
                {"id": issue["id"], "input": {"parentId": parent["id"]}},
            )

        for dep in b.get("dependencies") or []:
            other = issues.get(dep["depends_on_id"])
            if not other:
                continue
            if dep["type"] == "blocks":
                # bd: issue depends on other  ->  Linear: other blocks issue
                src, dst, kind = other, issue, "blocks"
            elif dep["type"] == "relates-to":
                src, dst, kind = issue, other, "related"
            else:
                continue
            existing = {(r["type"], r["relatedIssue"]["id"]) for r in src["relations"]["nodes"]}
            if kind == "related":  # undirected: skip if either side already has it
                existing |= {
                    ("related", src["id"])
                    for r in dst["relations"]["nodes"]
                    if r["type"] == "related" and r["relatedIssue"]["id"] == src["id"]
                }
                if ("related", src["id"]) in existing:
                    continue
            if (kind, dst["id"]) in existing:
                continue
            do(
                f"{src['identifier']} {kind} {dst['identifier']}",
                relate,
                {"input": {"issueId": src["id"], "relatedIssueId": dst["id"], "type": kind}},
            )
            src["relations"]["nodes"].append({"type": kind, "relatedIssue": {"id": dst["id"]}})

    print(f"{changes} change(s){' (dry run)' if dry else ''}")


if __name__ == "__main__":
    main()
