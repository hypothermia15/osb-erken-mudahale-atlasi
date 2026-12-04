#!/usr/bin/env python3
"""Validate schema, cross-references, heatmap ratings, v3.0 clinical modules, and URLs in data/atlas-data.json."""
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
assert len(data["cases"]) == 12, f"Expected 12 cases, got {len(data['cases'])}"
assert len(data["pathway"]) == 6, f"Expected 6 pathway steps, got {len(data['pathway'])}"
assert len(data["first90Days"]) == 6, "Expected 6 first90Days items"
assert len(data["qualityQuestions"]) == 7, "Expected 7 qualityQuestions"
assert len(data["assessmentTools"]) == 12, f"Expected 12 assessmentTools, got {len(data.get('assessmentTools', []))}"
assert len(data["medicalEvalChecklist"]) == 10, "Expected 10 medicalEvalChecklist items"
assert len(data["pharmacotherapyGuide"]) == 6, "Expected 6 pharmacotherapyGuide items"
assert len(data["prognosticFactors"]) == 8, "Expected 8 prognosticFactors items"
assert len(data["references"]) == 32, f"Expected 32 verified references, got {len(data['references'])}"

for m in data["models"]:
    assert m["spectrum"] in spec_ids, f"Invalid spectrum in {m['id']}"
    assert m["ageMinMonths"] < m["ageMaxMonths"], f"Invalid age range in {m['id']}"
    assert m.get("ageShort"), f"Missing ageShort in {m['id']}"
    for ab in m["ageBands"]:
        assert ab in age_ids, f"Invalid ageBand {ab} in {m['id']}"
    for rid in m["refIds"]:
        assert rid in ref_ids, f"Missing refId {rid} in model {m['id']}"
    for k in ("what", "homeRole", "expectation", "homeExample"):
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
    assert c.get("category") in ("0-3", "3-6", "family"), f"Invalid category in {c['id']}"
    corrects = [o for o in c["options"] if o.get("correct")]
    assert len(corrects) == 1, f"Case {c['id']} must have exactly 1 correct option"

for t in data["assessmentTools"]:
    assert t["role"] in ("screening", "diagnostic", "monitoring"), f"Invalid tool role in {t['id']}"
    assert t["refId"] in ref_ids, f"Missing refId {t['refId']} in tool {t['id']}"

for med in data["medicalEvalChecklist"]:
    assert med["refId"] in ref_ids, f"Missing refId {med['refId']} in {med['id']}"

for ph in data["pharmacotherapyGuide"]:
    assert ph["refId"] in ref_ids, f"Missing refId {ph['refId']} in {ph['id']}"

for pr in data["prognosticFactors"]:
    assert pr["refId"] in ref_ids, f"Missing refId {pr['refId']} in {pr['id']}"

for r in data["references"]:
    assert r["url"].startswith("https://"), f"Non-https URL in ref {r['id']}"

print(
    f"VALIDATION PASSED (v{data['meta']['version']}): "
    f"{len(data['models'])} models, {len(data['redFlags'])} red flags, {len(data['cases'])} cases, "
    f"{len(data['assessmentTools'])} tools, {len(data['medicalEvalChecklist'])} med checks, "
    f"{len(data['pharmacotherapyGuide'])} pharm guides, {len(data['prognosticFactors'])} prog factors, "
    f"{len(data['references'])} verified references."
)
