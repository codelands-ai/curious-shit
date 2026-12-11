# Curious Shit — Content Model

The page has six sections, top to bottom, fed by two data records. Only Must-Have features are covered. Source of truth: the [PRD](PRD.md).

## 1. Search bar (pinned to the top)

| Field | Description | Constraints |
| --- | --- | --- |
| `site_name` | Wordmark | "Curious Shit", shown as the logo image (alt "Curious Shit"). |
| `search_input` | Free-text query box | Up to 100 characters. Results update about 150 ms after typing stops. The query is kept in the URL as `?q=` so searches can be shared. Placeholder in the museum-placard voice, e.g. "Search every word on every wall", 40 characters max. |
| `result_status` | Count shown while a search or topic filter is active | Format: "N exhibits" ("1 exhibit"), plus " · <Topic>" when a topic is chosen. Hidden when neither is active. If the search index can't be loaded: "Search is closed for a moment. Shit happens." |
| `clear_control` | Resets the feed | Icon button with an accessible label. |
| `auth_control` | Sign-in or account button | Signed out: "Sign in to vote". Signed in: the user's initial on a square fixture, opening a menu with their name or email and "Sign out". |

## 1b. Topic filter row (under the search bar)

| Field | Description | Constraints |
| --- | --- | --- |
| `topics` | "All" plus every tag in use, with poster counts | From `feed.json`, in `data/tags.yml` order. Written into the HTML at build time. Choosing one filters the hallway like search does and sets `?tag=<slug>`; choosing it again, or "All", clears it. Combines with search text. Wraps on phones. |

## 2. Gallery feed (one poster card per image)

| Field | Description | Constraints |
| --- | --- | --- |
| `image` | The poster | Responsive AVIF (WebP fallback) at 2–3 widths via `<picture>` and `srcset`. Width and height set up front so the page doesn't jump. Landscape only (aspect ratio at least 1.2); anything else is rejected at build. Lazy-loaded except the first card, in batches of 8. |
| `alt` | Accessible description | 125 characters max. From the sidecar's `alt`, else the title. |
| `title` | Placard label above the image, in a header row with the reaction bar | Built from the filename: hyphens become spaces, title case. 80 characters max. Small caps, large and bright. |
| `tags` | Topic labels under the title | From the sidecar, in its order. Each links to that topic's filter (`?tag=<slug>`). Hidden when a poster has none. |
| `share_control` | Link icon after the title | Opens the native share sheet on touch devices; elsewhere copies the poster's permalink and shows "Link copied" for 2 seconds. Accessible label "Share <title>". |
| `reaction_bar` | See section 3 | — |

The search fields `ocr_text` and `keywords` never appear on the card; they live only in the index.

## 3. Reaction bar (one per card)

| Field | Description | Constraints |
| --- | --- | --- |
| `reaction_types` | Fixed set of emoji | Seven keys, each with an emoji and a screen-reader label (see table below). One config file shared by the frontend and the Worker. |
| `count` (per type) | Total reactions | Whole number, shortened at 1,000 and up ("1.2k"). Always shown, including 0, to signed-in and signed-out visitors. |
| `user_state` (per type) | Whether the current user has reacted; tapping again removes it | Boolean, shown only when signed in, as a subtle highlight. |
| `signed_out_tap` | What a signed-out tap does | Opens the sign-in dialog. (Replaced the "Sign in to leave your mark" tooltip on 2026-11-02.) |

| Key | Emoji | Label |
| --- | --- | --- |
| `like` | 👍 | Like |
| `hate` | 👎 | Hate |
| `angry` | 😡 | Angry |
| `wtf` | 😳 | WTF |
| `mind_blown` | 🤯 | Mind-blown |
| `lol` | 😂 | LOL |
| `shit` | 💩 | Shit |

## 4. Feed status (bottom of the feed)

| Field | Description | Constraints |
| --- | --- | --- |
| `loading` | Shown while the next batch loads | Quiet animation, no text. |
| `end_of_feed` | Shown when a search runs out of results | One wry line, e.g. "You've reached the back wall." 50 characters max. The unfiltered feed loops, so it never shows there. |
| `no_results` | Shown when a search finds nothing | "Can't find any curious shit. Try something else." |
| `feed_unavailable` | Shown in place of the feed when the poster list can't be loaded | "The gallery is closed for a moment. Shit happens." |

## 5. Sign-in dialog

| Field | Description | Constraints |
| --- | --- | --- |
| `heading` | Dialog title | 30 characters max. "Sign in to vote"; "Check your email" after a link is sent; "Confirm your email" when a link is opened on another device. |
| `providers` | Sign-in options | Google (popup) and email magic link. Email links are capped at 5 a day on the free plan; past that the dialog says "Email sign-in is full for today. Try Google, or come back tomorrow." |
| `privacy_note` | What gets stored | "We keep only an anonymous ID. Your email stays with Google's Firebase." Links to `/privacy.html`. |

## 6. Reactions-unavailable state

When the Worker is down, reaction bars simply don't render and no message is shown. When Firebase is down, counts still show (they come from the Worker) and only sign-in fails, with a short error in the dialog.

## Full-screen viewer (opened by tapping a poster)

| Field | Description | Constraints |
| --- | --- | --- |
| `title` | Poster title in the top bar | Small caps; one line, truncated with an ellipsis. |
| `image` | The poster | The sharpest version (`zoom` in the feed), shown at once from the gallery's copy and swapped in when loaded. Alt text from the poster record. |
| `controls` | Zoom out, level, zoom in, Fit, Full screen (desktop only), Close | Level is relative to fit ("100%" = whole poster). Zoom stops at 2 screen pixels per image pixel. |
| `closing` | Close, Escape, backdrop tap when not zoomed, or Back | Opening adds a history step, so Back closes it. Focus and scroll position return to the poster. |

## Permalink page (one per poster, at `/p/<id>`)

Static HTML written after the build (`scripts/permalinks.ts`), so link previews work without JavaScript.

| Field | Description | Constraints |
| --- | --- | --- |
| `page_title` | Tab title and preview title | "<title> · Curious Shit". |
| `preview` | Open Graph and Twitter card | The poster's `og` image (1200×630), the site description, canonical URL `/p/<id>`. |
| `start` | Where the hallway begins | That poster first, then the feed in its usual order, looping. |
| `gone` | A removed or unknown poster | The 404 page ("Nothing hangs here"), status 404. |

The site also publishes `sitemap.xml` (home plus every permalink) and `robots.txt`.

## Sidecar file: `posters/<name>.yml` (optional, hand-written)

| Field | Constraints |
| --- | --- |
| `title` | Text, 80 characters max. Replaces the filename title. |
| `alt` | Text, 125 characters max. |
| `tags` | List of slugs from `data/tags.yml`, e.g. `[religion, bible]`. |
| `description` | Text, 200 characters max. Link-preview text for the permalink. |

Ingest rejects unknown fields, unknown tags (suggesting the closest), over-long values, `.yaml` spellings and sidecars with no matching image, all before writing anything.

## Data record: Poster (static JSON index, written at build time)

| Field | Description | Constraints |
| --- | --- | --- |
| `id` | Stable key, also used in D1 | URL-safe slug. Assigned once in the manifest at first ingest and never changed, even if the file is renamed. |
| `title` | Display name | From the sidecar's `title` if set (punctuation allowed), else built from the filename. 80 characters max. Changing it never changes `id`. |
| `alt` | Image description | Sidecar `alt` (125 max), else the title. |
| `tags` | Topic tags | `{ slug, name }` list from the sidecar; slugs must be in `data/tags.yml`. Searchable. |
| `description` | Link-preview text | Optional, from the sidecar (200 max); used on the poster's permalink page. |
| `keywords` | Filename words | Lowercase, stop words removed. |
| `ocr_text` | Text read from the image | From OCR, or from the poster's correction file when one exists. Plain text, whitespace collapsed. Capped at about 5,000 characters per poster. |
| `src` | WebP variants | Paths for each width, e.g. 800, 1600 and 2400 pixels, plus the original width when it's under 2400. |
| `avif` | AVIF variants | Same widths as `src`; about 45% smaller. Browsers without AVIF use `src`. |
| `og` | Link-preview image | 1200×630 JPEG cropped from the top of the poster, named with a content hash. |
| `zoom` | Viewer image | `{ width, webp, avif }`: the original width up to 4096px. A separate zoom-only size exists only when the original is wider than 2400px; otherwise it's the largest gallery size. Never in the gallery's `srcset`. |
| `width` / `height` | Original size | Whole numbers, in pixels. |
| `added_at` | Publish date | ISO 8601, recorded in the manifest at first ingest. Feed shows newest first. |

## Data record: Reaction (D1 table)

| Field | Description | Constraints |
| --- | --- | --- |
| `poster_id` | Which poster | Must match a poster `id`. |
| `emoji` | Which reaction | Must be a key in `reaction_types`. |
| `uid` | Who reacted | Firebase user ID. |
| `created_at` | When | ISO 8601. |

The table is unique on (`poster_id`, `emoji`, `uid`). A second tap deletes the row.
