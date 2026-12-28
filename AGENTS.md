# Architecture decisions

- Keep the existing TanStack Start app and route URLs; Letters in Motion is an additive editorial module, not a separate website.
- Store growing film content and immutable private media versions in Lovable Cloud; this permits independent publishing without source edits.
- Authenticate privileged operations with verified Cloud Auth and protected user_roles; browser UI gates never authorise access.
- Verify stored standard H.264 MP4 metadata with bounded range reads before publication; native media binaries cannot run in the deployed Worker.
- Separate bounded metadata verification from per-film publication duration checks; only the owner-approved founder slug permits a longer release, so other films retain their short-format limit.
- Resolve scheduled publication from database timestamps; no polling workflow is required.
- The homepage feature is always the publicly readable film row with the newest letter date (creation date, else publication date; ties by publish_at); there is no separate feature setting, so publishing a new letter updates the homepage while a back-dated letter joins the previous ones.
- Typeset letter PDFs in the browser with pdf-lib from the stored letter text; this keeps PDF and font code out of the Worker and needs no stored PDF per letter. Embed fonts whole with ligatures off: subsetting or ligatures corrupt the text.
- Extra downloadable files live in film_editions and are served only through the film media route, which resolves the letter with the public client first so drafts and download-disabled letters never expose files.
