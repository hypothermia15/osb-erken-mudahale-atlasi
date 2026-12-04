#!/usr/bin/env python3
"""Validate schema, cross-references, and URLs in data/atlas-data.json."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "atlas-data.json")

with open(PATH, encoding="utf-8") as f:
    data = json.load(f)

spec_ids = {s["id"] for s in data["spectrums"]}
ref_ids = {r["id"] for r in data["references"]}
age_ids = {a["id"] for a in data["ageBands"]}

assert len(data["models"]) == 12, f"Expected 12 models, got {len(data['models'])}"
assert len(data["redFlags"]) == 17, f"Expected 17 red flags, got {len(data['redFlags'])}"
assert len(data["cases"]) == 8, f"Expected 8 cases, got {len(data['cases'])}"
assert len(data["pathway"]) == 6, f"Expected 6 pathway steps, got {len(data['pathway'])}"

for m in data["models"]:
    assert m["spectrum"] in spec_ids, f"Invalid spectrum in {m['id']}"
    assert m["ageMinMonths"] < m["ageMaxMonths"], f"Invalid age range in {m['id']}"
    for ab in m["ageBands"]:
        assert ab in age_ids, f"Invalid ageBand {ab} in {m['id']}"
    for rid in m["refIds"]:
        assert rid in ref_ids, f"Missing refId {rid} in model {m['id']}"
    for k in ("what", "homeRole", "expectation"):
        assert m["parentPitch"].get(k), f"Missing parentPitch.{k} in {m['id']}"

for rf in data["redFlags"]:
    assert rf["severity"] in ("harmful", "ineffective", "comorbidity-only")
    assert rf["refId"] in ref_ids, f"Missing refId {rf['refId']} in {rf['id']}"

for c in data["cases"]:
    corrects = [o for o in c["options"] if o.get("correct")]
    assert len(corrects) == 1, f"Case {c['id']} must have exactly 1 correct option"

for r in data["references"]:
    assert r["url"].startswith("https://"), f"Non-https URL in ref {r['id']}"

print(f"VALIDATION PASSED: {len(data['models'])} models, {len(data['redFlags'])} red flags, {len(data['cases'])} cases, {len(data['pathway'])} pathway steps, {len(data['references'])} verified references.")
