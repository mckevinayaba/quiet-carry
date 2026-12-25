# Letters in Motion

## Goal and boundaries

Extend The Note You Needed Today with a permanent emotional film experience—not a second website or a redesign. Preserve the existing hero, notes, reflections, shelves, subscriptions, payment links, Volume 1 and existing URLs.

Use the supplied Christmas film unchanged. Preserve its soundtrack, handwriting, timing, signature and complete artwork. Use the approved written message, dedication, emotional receipt and sharing caption exactly as supplied. No generated replacement imagery, invented films, public engagement counters or new paid services.

## Confirmed choices

- Film administrator: **mckevin.ayaba@gmail.com**, authorised only after verified sign-in.
- No extra profile data; store administrator permission separately from account identity.
- The Christmas homepage feature ends **1 January 2027**. Use midnight at the start of that date in Africa/Johannesburg for the seasonal cutoff; display the timezone in the editor.
- The Christmas film retains its permanent public page after the feature ends.

## Implementation order

### 1. Establish a safe baseline and secure administration

Check the running homepage on mobile, tablet and desktop and exercise the existing core flows before extending them. Inspect live storage limits, access policies, account configuration and the available administrator account without changing existing user content.

The current `/admin/emails` page uses a browser-only PIN, and its email server functions have no sign-in or administrator check. Replace that gate with verified account sign-in and enforce administrator permission on every privileged server operation, including the existing email reads. Keep the email dashboard URL and functionality.

Provide a minimal administrator sign-in experience, sign-out and clear access-denied states. Configure supported sign-in methods in the same implementation pass; never grant access because someone typed the administrator email. Provision the chosen account’s permission only after matching its verified identity. No public profiles or additional profile fields.

### 2. Add film records and protected object storage

Store films and editorial content in Lovable Cloud, rather than growing a source-code film catalogue. Add only the records needed for films, media versions, theme/related-note relationships, private saved films, feature settings, administrator permissions and editable official social links.

Keep draft videos, posters and editorial content private. Upload media directly to object storage with short-lived authorised upload access and progress/retry feedback; do not send whole video files through the app server. Use immutable media versions so replacing a film does not change its page URL.

Published media delivery must check that the film is public and its publication date has arrived. Preserve HTTP range requests, caching and appropriate content types without buffering entire videos. Unpublished and archived films must not be exposed through guessed media paths. Explicitly describe any cache or already-downloaded-copy limitations of unpublishing.

Inspect existing storage before creating/configuring a bucket. Do not activate a paid video processing or delivery service.

### 3. Build Manage Films

Create **`/admin/films`**, linked from the administrator area, with a list and editor for:

- Video and cover uploads, duration/aspect detection, a frame picker for poster generation and a full preview.
- Title, permanent slug, dedication, complete written letter and FROM / TO / DATE / TOTAL receipt fields.
- Emotional themes, existing related notes, original publication date and a timezone-labelled scheduled publication time.
- Draft, publish, unpublish and archive actions.
- Homepage feature selection and configurable start/end dates, with exactly one primary feature.
- Media replacement without changing the permanent URL.
- SEO title, description, social cover/caption and download permission.
- Official social links for Facebook, Instagram, TikTok, YouTube, Threads, Pinterest, WhatsApp Channel and X; hide unset platforms.

Validate the **90-second maximum** during upload and again before publication, using metadata read from the stored media—not duration supplied by the browser. Reject malformed, unsupported or unverifiable files rather than publishing them. Start with browser-compatible MP4 video; preserve square, portrait and landscape proportions. Present a clear unsupported-format message where needed.

Schedule visibility by authoritative publication timestamps, avoiding a new polling job or paid scheduling service. Expired features disappear from the homepage without removing the film from the library. Draft previews remain administrator-only and excluded from search.

### 4. Import the approved Christmas release

Verify the supplied file’s media metadata and preserve the MP4 byte-for-byte. Extract a lightweight square poster from the completed opening title at approximately **6.5 seconds**, with no crop or distortion. The supplied vertical cover remains a visual reference rather than being stretched into a square.

Upload and verify the real media, then create **Somewhere, This Christmas**, dated **25 December 2026**, at **`/films/somewhere-this-christmas`**. Populate its letter, dedication, receipt and MAD ♡ signature from the approved brief exactly. Feature it until the chosen cutoff.

If import cannot be completed, leave a working administrator upload path and report the film as pending—not successfully uploaded. Never substitute another video.

### 5. Add the public film experience

Create **`/films`** with the supplied Letters in Motion title, subtitle and supporting copy. Launch with one intentional editorial feature rather than empty gallery sections. Show Latest Letters, Previously Published Letters and other groupings only when real content warrants them. Support the requested emotional themes and connect them to existing note categories where appropriate.

Add the homepage feature **immediately after the existing hero and before feelings discovery**. Use the supplied Christmas copy, Open Your Letter and Send This to Someone actions. Desktop: balanced video/text composition. Mobile: prominent complete square artwork with comfortable spacing.

Create reusable playback with:

- No autoplay, automatic sound or eager video downloads on page load; lightweight posters and `preload="none"` until interaction.
- Explicit play with sound, subject to browser permission and the viewer’s chosen mute/volume settings.
- Play, pause, replay, seeking, volume and fullscreen; inline mobile playback and an immersive distraction-free mode.
- Original aspect ratio with `object-fit: contain`; no added branding or text over the artwork.
- Discreet controls that recede during playback but remain keyboard/touch accessible.
- Loading, buffering, retry and error states, and no automatic next-film playback.
- Closing-frame rest and the approved post-film message with Send This Letter, Watch Again, Read the Letter, Save to My Shelf and Find Another Note.

The public detail page includes date, actual duration, written transcript, receipt, signature, related notes, optional existing newsletter signup and a discreet Volume 1 link. Reading and watching never require an account.

### 6. Sharing and private saving

Use the permanent film page as the share destination. Provide WhatsApp, Facebook, X, email, native sharing, copy link and copy caption. Use the approved caption exactly, with its supplied www URL resolving to the permanent film page.

Offer actual-file native sharing only when supported and when downloading is permitted; otherwise share the link. Handle cancelled sharing without a success claim. Distinguish opening a sharing menu, copying a link and completing a supported share action.

Support film download only when enabled; enforce the setting on the download action. Explain that disabling downloads cannot prevent recording or retaining media already delivered for playback.

Add private film saves to the existing Shelf without disturbing kept notes or reflections. Persist new saves in Lovable Cloud with owner-only permissions. Where guest saving needs an account, use an honest sign-in invitation rather than claiming a film was saved; keep guest watching and reading unrestricted.

### 7. Navigation, search previews and privacy

Add Letters in Motion to desktop navigation, mobile navigation and footer without squeezing more tiny items into the existing mobile bar. Preserve access to all current destinations, using a compact secondary navigation control where needed.

Add the discreet Stay Connected footer message and show only genuine administrator-entered links. Reuse existing footer content without changing unrelated contact or payment details.

Server-render each published film’s title, description, canonical URL, social preview and accessible letter. Add accurate VideoObject structured data, publication date and ISO duration. Extend the sitemap with absolute film URLs and exclude drafts, future releases and archived entries. Verify previews are present without JavaScript.

The existing newsletter copy promises **“No tracking.”** Leave new film measurement disabled, install no pixels or analytics provider, and do not expose public counts. The administrator statistics area should explain that measurement is disabled—not display invented zero-performance claims. Do not record reflections or identifiable emotional browsing data.

## Technical approach

Use the existing TanStack Start, React, routing, design tokens, reusable UI, newsletter and Lovable Cloud infrastructure. Public reads use server-rendered route data; privileged writes use validated server functions with authenticated administrator checks. Media endpoints stream storage responses with range support and enforce public/draft status.

Use additive migrations and restrictive row-level policies. Enforce a single feature atomically, ownership of saved films, verified media-version publication and stable slugs. No profile table is required. Do not migrate the existing guest note/reflection storage as an unrelated part of this request.

For runtime duration checks, use bounded MP4 metadata/sample-timing reads from storage with a Worker-compatible parser. Do not attempt to run native FFmpeg in the published app. Frame extraction for future administrator uploads can use the browser video/canvas interface; initial poster extraction can use the supplied local file during implementation. If trustworthy verification cannot be supported within the existing infrastructure, block publication and report the limitation rather than replacing it with client-only validation.

## Verification and completion criteria

- Test mobile, tablet and desktop layouts, full artwork visibility and absence of automatic media download/playback.
- Play the uploaded film, verify its audio track is retained, test playback/replay/seeking/fullscreen and closing-frame actions. Report real-device audio/fullscreen limitations that a headless browser cannot prove.
- Compare all approved letter, dedication, receipt, signature and caption text exactly against the brief.
- Exercise sharing fallbacks, cancellations, copy actions and permitted downloads; check canonical destinations.
- Exercise film upload, poster selection, draft preview, edit, schedule, publish, unpublish, archive, replacement and seasonal feature expiry.
- Add tests for the 90-second boundary, invalid metadata, permission enforcement, one-feature rule, publication dates, download permission and save ownership.
- Confirm signed-out and non-admin callers cannot read drafts, obtain private upload access or call administrator/email operations.
- Confirm existing notes, shelf/reflections, subscriptions, navigation, purchase links and Volume 1 remain operational. Do not make purchases or send unsolicited test email.
- Check search metadata without JavaScript, sitemap entries, range delivery and current build/test results.

Finish with a concise report of what was built, what was actually tested, remaining limitations and the exact future-upload location: **`/admin/films`**.
