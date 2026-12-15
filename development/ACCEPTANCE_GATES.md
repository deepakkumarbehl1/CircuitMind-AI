# Acceptance gates

`ACCEPTANCE_GATES.json` is the canonical machine-readable register. Update both together when a gate changes. Statuses are limited to **Implemented**, **Verified**, **Partial**, **Not Started**, **Blocked** and **Not Applicable**.

| ID | Requirement | Implementation/source | Verification command | Observable evidence | Status | Result | Limitation |
|---|---|---|---|---|---|---|---|
| WF-01 | Canonical project records are identified | `AGENTS.md`, `development/ACTIVE_GOAL.md` | `node tools/verify-acceptance-gates.cjs` | Required paths exist | Verified | Local validator | Historical records retained |
| WF-02 | Gates have measurable evidence fields | `development/ACCEPTANCE_GATES.json` | `node tools/verify-acceptance-gates.cjs` | Schema validation passes | Verified | Local validator | Metadata commands are not all executed by validator |
| WF-03 | Existing regression behavior is preserved | Existing test suites | `node --test` | Test result recorded at handoff | Verified | 123 passed, 0 failed (2026-12-15) | Browser and hardware remain blocked |
| WF-04 | Blockers are separated from local work | `development/EXTERNAL_BLOCKERS.md` | `node tools/verify-acceptance-gates.cjs` | Reproduction and required permission are recorded | Verified | Local validator | External resolution pending |
| APP-ESAFETY | Safety audit remains honest and traceable | `development/ELECTRICAL_SAFETY_ACCEPTANCE_MATRIX.md` | `node tools/verify-acceptance-gates.cjs` | Partial/open items remain explicit | Verified | Matrix preserved | Next application Goal owns open items |
| APP-STARTUP | Studio starts and preserves workspace data through optional dependency failures | `startup.js`, `server.js`, `startup.test.js` | `node tools/verify-acceptance-gates.cjs --browser-startup` | Studio opens and Scan Entire Project runs in Chrome | Verified | Live localhost acceptance passed | Browser gate requires Playwright and Chrome |

The browser command also runs the safety inspector and BOM fixture through Chrome using the local server handler when no `CIRCUITMIND_URL` override is provided.

The product requirement registry remains the source for approved requirements; `TASK_QUEUE.md` remains the ordered milestone source; evidence/test reports remain factual execution evidence; `DECISION_LOG.md` remains architectural decisions; competition records remain in `competition/`.
