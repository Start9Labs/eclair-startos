# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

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
