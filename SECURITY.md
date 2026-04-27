# Security Policy

ComposeDrift is a local, read-only runtime drift review tool.

Please report security concerns by contacting the maintainer through the GitHub profile. Do not post secrets, credentials, private compose files, runtime inspection output, or sensitive infrastructure details in public issues.

## Important safety notes

- Do not paste secrets into public issues.
- Do not paste private runtime data into public issues.
- Do not paste private compose files with secrets into public issues.
- ComposeDrift runs locally.
- ComposeDrift does not access the Docker socket in the MVP.
- ComposeDrift does not query Docker Engine directly in the MVP.
- ComposeDrift does not modify containers or volumes.
- ComposeDrift is not a full security audit.
- Findings are heuristic and should be reviewed by the operator.

## Sharing examples safely

If a maintainer asks for a reproduction, provide the smallest possible sanitized snippet.

Remove:

- passwords
- tokens
- API keys
- private domains
- private IP addresses where sensitive
- volume paths that reveal user or company names
- environment variables
- raw `docker inspect` output unless heavily sanitized
