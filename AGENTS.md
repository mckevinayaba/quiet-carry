# Architecture decisions

- Keep the existing TanStack Start app and route URLs; Letters in Motion is an additive editorial module, not a separate website.
- Store growing film content and immutable private media versions in Lovable Cloud; this permits independent publishing without source edits.
- Authenticate privileged operations with verified Cloud Auth and protected user_roles; browser UI gates never authorise access.
- Verify stored standard H.264 MP4 metadata with bounded range reads before publication; native media binaries cannot run in the deployed Worker.
- Separate bounded metadata verification from per-film publication duration checks; only the owner-approved founder slug permits a longer release, so other films retain their short-format limit.
- Resolve scheduled publication and feature periods from database timestamps; no polling workflow is required.
