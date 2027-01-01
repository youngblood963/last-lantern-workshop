# CodeQL triage — January 2027

Reviewed the open main-branch alerts at commit 4d58baa. Recheck against the
latest scan before closing findings. Keep security alerts open until the
relevant code and deployed configuration have been verified.

## Changes in this cleanup

- #2: remove an identity replacement from the Rusty Lantern regression.
- #21–25 and #31: use a shared, bounded extractor for the first plain inline
  script in the trusted Cogs & Coin test fixture. It is not an HTML sanitizer.
- #30: validate the private hosted-browser test target as an exact approved
  HTTPS origin, rejecting credentials, paths, query strings and fragments.

## Findings requiring context

- #1 and #7: the owner credential issuer generates a random 32-byte token.
  SHA-256 here hashes that high-entropy token for the private gate. The
  application account backend uses scrypt for user-chosen passwords. Confirm
  the private gate accepts only securely generated credentials before any
  dismissal. A change to the gate format requires coordinated secret rotation
  and deployment of the verifier and issuer.
- #3–6: cryptographic random draws are used for cosmetic minigame impact
  placement. Review distribution requirements before changing them.
- #17–18: random draws select ordinary game encounters and loot. They do not
  generate credentials.
- #15–16: inspect the reported DOM paths for HTML sinks. The reviewed preview
  code uses textContent and local object URLs. Verify the complete data flow
  before dismissing.
- #8–13: headless regression harnesses execute test expressions in a VM.
  Review interpolation and ensure inputs remain controlled test fixtures.
- #26–29: review fixture assertions and script extraction in trusted build
  inputs. Script extraction is not a security sanitizer. Untrusted HTML must
  never be passed through these paths as executable code.
- #19–20: vendored chess PGN comment formatting. Review upstream behavior and
  consumers before changing the vendor file or dismissing the alerts.

Do not dismiss findings solely to reduce the alert count. Record the reason
and evidence for each dismissal in GitHub. Re-run CodeQL and the affected
regression tests after changes.
