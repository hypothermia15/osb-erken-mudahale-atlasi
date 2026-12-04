#!/usr/bin/env python3
"""Validate schema, cross-references, heatmap ratings, and URLs in data/atlas-data.json."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = os.path.join(ROOT, "data", "atlas-data.json")

with open(PATH, encoding="utf-8") as f:
    data = json.load(f)

spec_ids = {s["id"] for s in data["spectrums"]}
ref_ids = {r["id"] for r in data["references"]}
age_ids = {a["id"] for a in data["ageBands"]}
outcome_keys = [o["key"] for o in data["outcomesMeta"]]

assert len(data["models"]) == 13, f"Expected 13 models, got {len(data['models'])}"
assert len(data["redFlags"]) == 17, f"Expected 17 red flags, got {len(data['redFlags'])}"
assert len(data["cases"]) == 10, f"Expected 10 cases, got {len(data['cases'])}"
assert len(data["pathway"]) == 6, f"Expected 6 pathway steps, got {len(data['pathway'])}"
assert len(data["first90Days"]) == 6, "Expected 6 first90Days items"
assert len(data["qualityQuestions"]) == 7, "Expected 7 qualityQuestions"

for m in data["models"]:
    assert m["spectrum"] in spec_ids, f"Invalid spectrum in {m['id']}"
    assert m["ageMinMonths"] < m["ageMaxMonths"], f"Invalid age range in {m['id']}"
    for ab in m["ageBands"]:
        assert ab in age_ids, f"Invalid ageBand {ab} in {m['id']}"
    for rid in m["refIds"]:
        assert rid in ref_ids, f"Missing refId {rid} in model {m['id']}"
    for k in ("what", "homeRole", "expectation"):
        assert m["parentPitch"].get(k), f"Missing parentPitch.{k} in {m['id']}"
    assert m.get("bestFor") and m.get("combineWith"), f"Missing pearls in {m['id']}"
    for ok in outcome_keys:
        val = m["outcomesMatrix"].get(ok)
        assert val in (1, 2, 3), f"Invalid outcomesMatrix[{ok}]={val} in {m['id']}"
    assert "wizard" in m and m["wizard"]["goals"] and m["wizard"]["verbal"] and m["wizard"]["access"]

for rf in data["redFlags"]:
    assert rf["severity"] in ("harmful", "ineffective", "comorbidity-only")
    assert rf["refId"] in ref_ids, f"Missing refId {rf['refId']} in {rf['id']}"

for c in data["cases"]:
    corrects = [o for o in c["options"] if o.get("correct")]
    assert len(corrects) == 1, f"Case {c['id']} must have exactly 1 correct option"

for r in data["references"]:
    assert r["url"].startswith("https://"), f"Non-https URL in ref {r['id']}"

print(
    f"VALIDATION PASSED: {len(data['models'])} models, {len(data['redFlags'])} red flags, "
    f"{len(data['cases'])} cases, {len(data['pathway'])} pathway steps, "
    f"{len(data['qualityQuestions'])} quality Qs, {len(data['references'])} verified references."
)
