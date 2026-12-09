---
name: fix-bug
description: Use when fixing a bug. Reproduce it first, then write hypotheses, add logging, and add a regression test.
---

# Fix a bug

When to use: something behaves wrong, a test fails, or someone reports a bug.

1. Reproduce it first. Write the steps, what you expected, and what happened. If you cannot reproduce it, stop and say so. Do not guess a patch.
2. Write specific hypotheses. Each one names a file or function and what you think is wrong. Keep the list short.
3. Add logging at the spot a hypothesis names. Run the same steps again and read the log. Remove that temporary log once the fix is in.
4. Add a regression test that fails on the old behavior and passes after the fix. Then patch.

Done when that test fails before the fix, passes after it, and `npm test` passes.
