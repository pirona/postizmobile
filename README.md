# PostizMobile

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/billisdead)

> **Unofficial, independent project.** PostizMobile is a third-party Android client
> built by a Postiz user — it is **not affiliated with, endorsed by, or sponsored by
> Postiz or Gitroom**. It contains no Postiz source code: it only talks to your
> self-hosted Postiz instance through its public REST API. The Postiz name and logo
> are trademarks/copyrighted works of their respective owner.
>
> Official project: [gitroomhq/postiz-app](https://github.com/gitroomhq/postiz-app) · [postiz.com](https://postiz.com)

React Native (Expo) mobile app to control a self-hosted [Postiz](https://postiz.com) instance from Android.

Build is fully local — no expo.dev account or EAS cloud required.

If this project is useful to you, you can support its development on [Ko-fi](https://ko-fi.com/billisdead).

---

## Screenshots

| Calendar | Posts |
|:---:|:---:|
| ![Calendar](docs/screenshots/calendar.png) | ![Posts](docs/screenshots/posts.png) |

| Compose | Settings |
|:---:|:---:|
| ![Compose](docs/screenshots/compose.png) | ![Settings](docs/screenshots/settings.png) |

*Post content, channel names and instance URL are redacted — these are real screenshots from a live instance.*

---

## Features

| Screen | Description |
|--------|-------------|
| **Calendar** | Monthly view with color dots per day (indigo = scheduled, green = published, red = error). Tap a day to see its posts. |
| **Posts** | Filtered list (All / Queue / Published / Draft / Error) with sort toggle, pull-to-refresh, swipe left to delete, swipe right to reschedule. |
| **Compose** | Text editor with per-network character limit, channel picker, date/time picker, gallery image pick + upload, publish now or schedule. Local draft save/restore. |
| **Settings** | API key and base URL, connection test, secure storage. 401 auto-redirect to Settings. |
| **Notifications** | Local alerts when a post transitions to PUBLISHED or ERROR (polling every 15 min). |

**Theme**: forced dark. **Auth**: API key in `expo-secure-store`, never hardcoded.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20 LTS |
| pnpm | 10+ |
| Java (JDK) | 17–24 (Java 25+ not yet supported by Gradle 8) |
| Android SDK | see below |

---

## Installation & Development

```bash
git clone https://github.com/pirona/postizmobile.git
cd postizmobile
pnpm install
```

Start the dev server (requires Expo Go on the device):

```bash
pnpm --filter @workspace/postiz-mobile run dev
```

---

## Building an APK (local, no EAS)

See **[artifacts/postiz-mobile/README.md](artifacts/postiz-mobile/README.md)** for the full build guide.

Quick start:

```bash
cd artifacts/postiz-mobile
./install-android-sdk.sh        # first time only
cp ~/.config/postiz-mobile/signing.env.example ~/.config/postiz-mobile/signing.env
$EDITOR ~/.config/postiz-mobile/signing.env   # fill in keystore credentials
./build-apk.sh                  # → dist/postiz-mobile-YYYYMMDD-HHMM.apk
```

### GitHub Actions release

Pushing a tag triggers an automated signed APK release:

```bash
git tag v1.0.0
git push origin --tags
```

The workflow builds the APK on GitHub's infrastructure and attaches it to a GitHub Release.
Required secrets: `KEYSTORE_B64`, `KEYSTORE_ALIAS`, `KEYSTORE_STORE_PASSWORD`, `KEYSTORE_KEY_PASSWORD`.

---

## App Configuration

On first launch, go to **Settings**:

1. **Base URL**: `https://your-postiz-instance/api/public/v1`
2. **API Key**: generated in Postiz → Settings → API Keys
3. Tap **Test Connection**, then **Save Settings**

---

## Postiz API

| Method | Endpoint | Usage |
|--------|----------|-------|
| `GET` | `/integrations` | List channels |
| `GET` | `/posts?startDate=&endDate=` | Posts over a date range |
| `POST` | `/posts` | Create / schedule a post |
| `DELETE` | `/posts/:id` | Delete a post |
| `POST` | `/upload` | Upload an image (multipart) |

---

## On the code

This app was built with **Claude Code**. I'm a Linux systems engineer — Kubernetes, Ansible, infrastructure — not a mobile developer. I had never written a line of React Native before this project.

The model generated the code from detailed prompts I wrote. What stayed on my side: architecture decisions, technical specifications, validation of every generated file, and debugging what the model couldn't resolve on its own.

**I think being honest about this matters.** The conversation about AI and code swings between two false extremes: "AI replaces developers" and "vibe coding has no value." Neither matches what I experienced.

What happened is closer to working with a skilled contractor: the value lies in defining the problem precisely, evaluating proposals critically, and making the structural decisions. Without that layer, LLM-generated code is generic or wrong.

The tool amplifies. It doesn't invent what you don't already know how to think.

---

## Troubleshooting

**"Not Configured" on all screens** → Settings tab → enter API key and URL → Test Connection.

**"Connection failed"** → URL must end with `/api/public/v1` — check Postiz is reachable.

**No notifications** → Accept permissions on first launch. Polling runs every 15 min.

**Build fails at Gradle** → Make sure `ANDROID_HOME` is set and Java is ≤ 24 (the script auto-detects `~/jdk21`).

**`expo prebuild` fails** → Run `pnpm install` from the repo root first.

---

## License

MIT — see [LICENSE](LICENSE).

This license covers the original source code of this project only. This
project is an independent, unofficial client for Postiz (https://postiz.com,
https://github.com/gitroomhq/postiz-app, licensed under AGPL-3.0) and does not
include, vendor, or redistribute any Postiz source code. The Postiz name and
logo are trademarks/copyrighted works of their respective owner and are not
covered by this license.
