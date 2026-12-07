# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Address `eclair.conf` settings by their flat dotted path** (`api.password`,
  `relay.fees.public-channels.fee-base-msat`); the file model nests them into the JSON Eclair
  reads. Don't reach for an INI or HOCON writer.
- **`printToConsole` is read by logback as a JVM system property**, not by Eclair's config parser,
  so it belongs in `JAVA_OPTS` on the daemon. Putting it in `eclair.conf` silently loses the logs.
- **Keep `-XX:-UseBASE64Intrinsics` in the daemon's `JAVA_OPTS` until the `Dockerfile` pins a JDK
  that fixes CVE-2026-114938** — a rebuild of the floating Temurin tag does not show which JDK it got.
- **Pay Invoice's only consent field is its `Value.acknowledgement`; add no fee-limit fields** —
  StartOS lets task callers pre-set every other form field. Keep persistent fee configuration in
  Payment Settings.
- **Keep the invoice's own description out of Pay Invoice's form hint; Decode Invoice and the payment
  result show it** — the payee writes it, so beside the decoded amount and destination it can pass for
  payment details.
