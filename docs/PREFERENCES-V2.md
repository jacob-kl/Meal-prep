# Preferences Pipeline v2

Install from the repository root on the current main branch (after pulling latest changes). The patch deliberately contains no data/preferences.json or generated JSON, no frontend edits, credentials or Cloudflare configuration. The live importer retains its custom User-Agent. Do not replace live data with an older ZIP.

```sh
git pull --ff-only
git apply --check /path/to/preferences-v2.patch
git apply /path/to/preferences-v2.patch
python -m unittest discover -s tests -p 'test_preferences*.py'
python scripts/analyze_preferences.py
git status --short
```
Review and commit only the patch files and generated data/preferences-analysis.json, data/recipe-features.json, data/planning-brief.json. If main has changed incompatibly, adapt the patch without undoing newer code. Run the Actions workflow after push and verify the output. The workflow continues to use the existing Cloudflare URL and export secret, tests before collection, and commits only on the default branch. No new dependencies.

## Outputs
- Raw data/preferences.json remains untouched by analysis; import keeps existing merge rules. Explicit conversation-derived guidance and supplemental notes live in config/planning_policy.json with provenance; the original phone notes are not altered.
- data/recipe-features.json indexes recipe objects with structured ingredients, names, source paths, hierarchical tags, source fields, planned per-person weights and ratios where support exists. Exact normalized title joins or explicit aliases only; ambiguous/unmatched historical observations are flagged. Planned texture tags describe recipe language, not measured outcomes; no inferred cooked portion weights, actual consumption, or actual cost. Missing values remain null. Recipe titles, ingredients and methods are heuristic features, not ingredient-level causal effects; ingredient-based protein tags may still describe a multi-protein meal rather than its main protein. Older unstructured recipes cannot support all metrics. No inferred costs without reliable unit prices and recipe allocation.
- data/preferences-analysis.json includes raw vs eligible counts, exclusion IDs, meal-weighted household feature summaries, individual views, paired differences, SD and fixed lambda=5 shrinkage. Unattributed ratings with an explicit individual rating for the same matched meal are excluded from rating aggregates, never deleted; qualitative notes remain. Unmatched legacy tags are separately namespaced. No calibrated inference or predictive modeling. Feature-level n is number of unique meals, not independent ingredient trials.
- data/planning-brief.json combines explicit rules, source-linked descriptive findings, negative aspects, modifications, recent menus and 70/30 familiar-vs-exploratory profile guidance. Do not repeat dishes solely because of high ratings. Read raw notes as well; the lexical analyzer is imperfect.

## Limitations
The standard-library sentiment analyzer uses clause rules and a small vocabulary, not a trained NLP model. It handles the approved cheesecake expectation mismatch and cornstarch examples but may misattribute mixed clauses, sarcasm, complex negation or other expectations. Costs, cooked yield, and sauce component ratios without recipe-specific ingredient allocation are intentionally unavailable. The current policy has a supplemental ribeye clarification from this conversation, distinct from the app's raw feedback. Future changes to rules require explicit user approval. No changes to Cloudflare, frontend, phone setup or authentication.
