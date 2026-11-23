# EYE-03: The Eye's root key ceremony

**Board ticket:** EYE-03. **Performed by:** The Eye, alone. **Prepared by:** Claude, as planner, 2026-11-23.

Claude does not hold, see or handle any part of this key. Nothing in this packet is run by Claude, Codex or Google.

## What it is for

The Eye's root Ed25519 key signs what only The Eye may approve. Each of these waits on it:
- **EYE-02-SIGN:** signing the router allowlist, version 1.
- **ROSTER-XAI:** signing the amendment that adds xAI, which xAI's adversarial review waits on.
- **The acceptance gate:** every acceptance decision and log checkpoint. Until a key id is pinned, the gate refuses every acceptance with `NO_TRUSTED_KEY`.

## The rules

1. **Dedicated hardware, isolated from every agent.** The roadmap says the key is made "on dedicated hardware physically separate from worker hosts" (v1.1, BLK-EYE-03). The earlier roadmap says "isolated from any machine running Codex, Claude…". So it is not your everyday machine, which runs Codex. It is not a cloud container.
2. **The private key never leaves that hardware.** It never goes into a chat, a repository, a cloud environment, an email, or a machine that runs an agent.
3. **Only public things travel:**
   - out of the machine: the public key file;
   - into it: the bytes to be signed;
   - back out: the signature as hex.

## Three choices before you start

| # | Choice | Options | Claude's recommendation |
|---|---|---|---|
| K1 | The device | **(A)** A dedicated computer, kept offline, with OpenSSL 3.0 or later; the key is stored encrypted under a passphrase. **(B)** A hardware token that makes and signs with Ed25519 keys and never exports them. | **A.** Every command below was tested end to end with OpenSSL 3.0. B is stronger, because the key cannot be copied off the token, but token tools differ by vendor and none was tested here. B can replace A later with a new ceremony. |
| K2 | A backup | **(A)** One sealed, offline copy of the encrypted key file, kept apart from the device. **(B)** No backup. | **A.** With no backup, a lost key means a new ceremony and re-signing everything the old key signed. |
| K3 | Where the public key file goes | Committed to the Seraphim repository by you. Suggested path: `eye/root.trusted-key.json`. | That path, or any you choose; the public key is not secret. |

## The ceremony (K1 A)

On the dedicated computer, offline. The device must have OpenSSL 3.0 or later; check with `openssl version`.

```sh
# 1. Make the key, encrypted under a passphrase you choose and keep.
openssl genpkey -algorithm ed25519 -aes-256-cbc -out eye-root.pem

# 2. The public key, as a file.
openssl pkey -in eye-root.pem -pubout -out eye-root.pub.pem

# 3. The raw public key as hex (64 characters), and its key id: the SHA-256 of those 32 bytes (64 characters).
PUB=$(openssl pkey -pubin -in eye-root.pub.pem -outform DER | tail -c 32 | od -An -tx1 | tr -d ' \n')
KID=$(openssl pkey -pubin -in eye-root.pub.pem -outform DER | tail -c 32 | sha256sum | cut -d' ' -f1)
echo "$PUB"; echo "$KID"

# 4. The trusted-key file Seraphim reads.
printf '{"schema":"seraphim.trusted-key/v1","alg":"ed25519","public_key_hex":"%s","key_id":"%s"}\n' "$PUB" "$KID" > root.trusted-key.json

# 5. Self-test: sign and verify a test message.
echo "seraphim key ceremony" > test.bin
openssl pkeyutl -sign -inkey eye-root.pem -rawin -in test.bin -out test.sig
openssl pkeyutl -verify -pubin -inkey eye-root.pub.pem -rawin -in test.bin -sigfile test.sig
# It must print: Signature Verified Successfully
```

6. **Backup (K2 A):** copy `eye-root.pem`, which is encrypted, to one offline medium. Seal it and store it apart from the device.
7. **Carry out only `root.trusted-key.json`.** Commit it to the repository at the path from K3. Write the key id down on paper as well, so it can be checked against the file later.
8. **Tell Claude the key id**, which is public. Claude records EYE-03 as done on the board with that id. EYE-02-SIGN can start once Codex has validated the allowlist (VAL-ALLOWLIST).

**Tested here, with a throwaway key that was then deleted:** steps 1 to 5 run on OpenSSL 3.0.13. The acceptance gate's loader accepts the resulting file, and the id matches. A signature made in step 5 verifies in Node from its hex, as the allowlist and the gate verify. `xxd` is not used, because it is not installed everywhere.

## Signing later, for EYE-02-SIGN and after

Signing needs the exact bytes Seraphim checks: `seraphim-sig-v1`, the record's schema id, and the record's canonical JSON (`schemas/drafts/signed-bytes.mjs`). The repository's tools can check a signature but cannot yet print those bytes. **EYE-SIGN-BYTES** plans that tool for Codex to dispatch to Google.

Once it exists, signing takes three steps:
1. On a networked machine, the tool writes the bytes to a file.
2. You carry that file to the ceremony machine and sign it:
   ```sh
   openssl pkeyutl -sign -inkey eye-root.pem -rawin -in to-sign.bin -out sig.bin
   od -An -tx1 sig.bin | tr -d ' \n'
   ```
3. You carry back only the 128-character hex signature.

## Not established

- Whether your device has OpenSSL 3.0 or later. Earlier versions lack `pkeyutl -rawin` for Ed25519.
- Anything about a hardware token (K1 B); none was tested.
- The legal weight of this signature for AB 1405 or SB 813 purposes. That is counsel's question (COUNSEL-AB1405).
