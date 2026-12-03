# Recipe title

- **App, OS, tested builds**
- **Type** · Repair or tweak

## Goal

Describe the failure or desired behavior and how to check it on the unmodified app. Name the native state or behavior to preserve, with an example of the before and after.

## Tested implementation

Link the exact code, dependency versions and inputs. Give complete commands from the recipe directory, including a read-only check when available. State which dependencies ship with the recipe and how to obtain any baseline or local-only input. For saved-data writes, verify a backup and test on a copy first.

## If the version changes

List the baseline fingerprints and the conditions that should stop the existing code. Name the native entry point, stable labels or action IDs, state and callbacks to trace on the new stock build. Explain which behavior to check before porting and what to update when the implementation moves. Record each build and profile separately. [Desktop porting workflow](../workflows/port-desktop-tweak.md)

## Verify

Give the automated commands, observable pass/fail checks, and the candidate hash where applicable. For a runtime tweak, record the stock build and signing identity, the patch revision, and proof that the replacements loaded. Include a native connector check when the feature depends on one. Reproduce known defects on the baseline and cover both directions of state transitions when relevant. Record native checks separately from simulated results. On an update, check the unmodified app first. Follow the [verification workflow](../workflows/verify-recipe.md).

## Undo

Explain how to revert this change. For saved-data writes, show how to restore affected records while preserving later work.
