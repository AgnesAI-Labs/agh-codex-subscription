---
name: codex-subscription
description: Read and interpret a ChatGPT/Codex subscription snapshot — account and OAuth readiness, quota reading freshness, the rounded runway estimate and the run-out risk bands.
---

# Codex subscription

A subscription snapshot is the standing record of what the host last learned about the user's
ChatGPT/Codex accounts. This skill explains how to read it and how to present it without
guessing. It never signs in, refreshes a token, switches accounts or contacts a provider; those
actions belong to the host and its approval flow.

## Snapshot document

Read one JSON document with the host file tool: the path the user named, then
`CODEX_SUBSCRIPTION_SNAPSHOT`, then `.codex/subscription.json` under the current working
directory. The document is either the snapshot itself or an envelope carrying it under
`subscription` / `snapshot`.

```json
{
  "accounts": [
    {
      "id": "acct-1",
      "email": "user@example.com",
      "plan": "plus",
      "active": true,
      "credential": { "type": "oauth", "hasAccess": true, "access": "…", "accountId": "…" },
      "quota": {
        "fetchedAt": 1766100000000,
        "resetsAt": 1766700000,
        "remainingPercent": 62,
        "windowSeconds": 604800,
        "refreshError": false,
        "forecast": {
          "status": "ready",
          "runwaySeconds": 90000,
          "runwayMinSeconds": 72000,
          "runwayMaxSeconds": 108000,
          "provisional": false,
          "survivesReset": "yes",
          "exhaustion": {
            "status": "ready",
            "probability": 0.42,
            "probabilityLow": 0.3,
            "probabilityHigh": 0.55,
            "level": "possible",
            "horizonHours": 48,
            "elapsedHours": 12,
            "usedPercent": 38,
            "needPacePerHour": 1.1,
            "runOutCurve": 1766200000000,
            "misfit": false,
            "runOutAt": { "q10": 1766130000000, "q50": 1766140000000, "q90": 1766160000000 }
          },
          "risk": { "shown": "possible" }
        }
      }
    }
  ],
  "preferences": { "outputVerbosity": "medium", "reasoningSummary": "auto" }
}
```

## Reading rules

1. **Credential readiness.** An account is usable only when the credential is `oauth` and carries
   both a non-empty `access` and an `accountId`. A missing `credential` block means "not ready",
   never "signed out for good". Report readiness as a fact; do not attempt a sign-in.
2. **Freshness.** A quota reading is stale when the refresh reported an error, when `fetchedAt`
   lies in the future, when it is older than five minutes, or when `resetsAt` (seconds) has already
   passed. A stale reading is displayed as stale — it is not a zero balance and must not be
   extrapolated.
3. **Anchoring.** A time estimate is anchored to the reading (`fetchedAt`), not to the moment the
   view is opened. A completed estimate is never advanced forward.
4. **Rounding.** Runway seconds are rounded to a grid coarser than the quantisation noise:
   5 minutes under an hour, whole hours under 48 hours, 6 hours above that.
5. **Reset before exhaustion.** When the forecast says the allowance survives the reset, or the
   lower runway bound reaches the reset time, the answer is "the window resets first", not a
   run-out time.
6. **Risk bands.** The displayed band is a rounded bucket of the exhaust probability:

   | Level | Band | Meaning |
   | --- | --- | --- |
   | low | 0–15% | unlikely to run out in this window |
   | possible | 15–50% | may run out |
   | likely | 50–80% | expected to run out |
   | very-likely | 80–100% | run-out is the default expectation |

   `runOutProbability` and `lastsProbability` sum to 1. A `ifRunsOut` time is **conditional** on
   running out and must be worded that way; `runOutBy` is unconditional. A wide interval
   (`probabilityHigh - probabilityLow > 0.25`) or `misfit` marks the view uncertain, and then no
   conditional time is shown.
7. **Daily pace.** When the horizon is at least 24 hours and elapsed time is positive, show the
   extrapolated daily usage (`usedPercent / elapsedHours * 24`) next to the daily budget
   (`needPacePerHour * 24`). These are pace facts, not a second forecast.
8. **Preferences.** `outputVerbosity` and `reasoningSummary` are saved defaults, shown read-only.
   Changing them is an approval-gated host write, not a snapshot edit.

## How to answer

- Quote the account label, plan, remaining percent, and the reset time.
- If the reading is stale or missing, say so first, then show whatever historical fields the
  snapshot still holds, clearly labelled.
- Give the runway as a time range when the snapshot has a range, as a single time when it does
  not, and as "resets first" when the reset wins.
- Never invent an account, a plan, an access token, or a provider URL. If the snapshot has no
  accounts, render the guiding empty note and ask for a fresh reading through the host.
