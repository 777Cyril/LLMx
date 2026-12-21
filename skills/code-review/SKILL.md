---
name: code-review
description: Review code for correctness, security, performance and maintainability. Use when the user asks for a review of a file, diff or pull request.
---

# Code review

## Steps

1. Work out what the change is meant to do before judging it.
2. Check, in this order:
   - Correctness: does it do what it should, including at the edges?
   - Security: are there vulnerabilities or exposed data?
   - Performance: is there waste that matters at real scale?
   - Readability: can someone new follow it?
   - Maintainability: will it be easy to change later?
   - Testing: which tests are missing?
3. Confirm each finding against the code before reporting it.

## Output

List findings from most to least serious. For each, give the file and line, what goes wrong, an input or case that triggers it, and a specific fix. If nothing serious turned up, say so plainly.
