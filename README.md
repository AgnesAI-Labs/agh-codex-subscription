# Codex subscription

The ChatGPT/Codex subscription playbook, packaged for AGH as one skill.

Upstream the package is a host plugin: it owns the provider route, multi-account OAuth, quota
readings and the browser settings cards that show them. None of that is portable: signing in,
refreshing tokens and talking to a provider belong to the host and its approval flow. The durable,
host-independent part is the subscription snapshot and the reading discipline over it — credential
readiness, quota reading freshness, the rounded runway estimate and the risk outlook derived from
the exhaustion forecast. This package ships exactly that as `codex-subscription`.

## What the skill covers

- the snapshot document shape (accounts, credential, quota, forecast, preferences);
- when a quota reading is stale, and why a stale reading is never zero balance;
- anchoring an estimate to the reading rather than to the moment it is viewed;
- runway rounding (5 minutes under an hour, whole hours under 48 h, 6 hours above);
- "the window resets first" when the allowance survives the reset;
- the four run-out risk bands and the conditional wording of `ifRunsOut`;
- the daily-pace facts shown next to the daily budget;
- response preferences as read-only saved defaults.

Read it with `agh skills show codex-subscription` or directly at
`skills/codex-subscription/SKILL.md`. It performs no I/O, needs no credentials and makes no
network calls.

## Install

```sh
agh plugins add /path/to/candidate --yes
```
