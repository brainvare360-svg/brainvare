# Brainvare social scheduler

Runs [Postiz](https://github.com/gitroomhq/postiz-app) at `https://social.brainvare.com`
to schedule Brainvare's social posts. It runs on its own server; the website's
Cloudflare Pages deployment does not include or start it.

## 1. Install

You need a Linux server with Docker and Compose. Suggested size: 2 CPUs, 4 GB
RAM or more, 40 GB disk (an estimate; watch it with `docker stats`).

1. In DNS, add an **A record** `social` pointing to the server's IP. In
   Cloudflare, set it to **DNS only** (grey cloud), so Caddy can get the
   certificate and large videos do not hit Cloudflare's upload limit.
2. Open ports 22, 80 and 443 in the server's firewall.
3. Copy this folder to the server, then run inside it:

   ```sh
   ./setup.sh social.brainvare.com
   docker compose up -d
   docker compose ps        # wait until services are up / healthy
   ```

4. **Straight away**, open `https://social.brainvare.com/auth` and create your
   account. The first person to sign up owns the installation; sign-up then
   closes. To add colleagues, see "Add a colleague" below.
5. Save a copy of `ENCRYPTION_KEY` from `.env` in your password manager.

## 2. Connect the social accounts

Each platform needs its own developer app. Create it, add the redirect URL
below exactly, put the keys in `.env`, then run `docker compose up -d`.
Finally choose **Add Channel** in Postiz.

All redirect URLs start with `https://social.brainvare.com/integrations/social/`.

| Platform | Where to create the app | Redirect URL ends in | Keys in `.env` |
|---|---|---|---|
| Facebook Page | developers.facebook.com | `facebook` | `FACEBOOK_APP_*` |
| Instagram (linked to a Page) | same Meta app | `instagram` | `FACEBOOK_APP_*` |
| Instagram (no Page) | Meta app, Instagram login | `instagram-standalone` | `INSTAGRAM_APP_*` |
| Threads | Meta app, Threads use case | `threads` | `THREADS_APP_*` |
| LinkedIn profile | linkedin.com/developers | `linkedin` | `LINKEDIN_CLIENT_*` |
| LinkedIn company page | same LinkedIn app | `linkedin-page` | `LINKEDIN_CLIENT_*` |
| YouTube | console.cloud.google.com | `youtube` | `YOUTUBE_CLIENT_*` |
| Google Business Profile | console.cloud.google.com | `gmb` | `GOOGLE_GMB_CLIENT_*` |

X, TikTok and Pinterest also have keys in `.env`. See
<https://docs.postiz.com> for each platform's steps.

Suggested order: Facebook and Instagram, then LinkedIn, then the rest.

- Instagram must be a professional (business or creator) account.
- LinkedIn company pages need LinkedIn to approve API access for the app.
- Google Business Profile needs Google to approve API access.
- Meta apps in development mode work only for people with a role on the app.
  Posting for clients generally needs Meta's app review.

## 3. Look after it

**Add a colleague:** closed sign-up also blocks invited people who have no
account yet, so open it briefly:

1. Set `DISABLE_REGISTRATION=false` in `.env` and run `docker compose up -d`.
2. Create an invite link in Postiz (Settings → Teams) and send it to them.
3. Once they have signed up, set it back to `true` and run
   `docker compose up -d` again. While it is open, anyone can sign up.

**Back up** (run daily with cron and copy the result off the server; it
contains secrets):

```sh
./backup.sh
```

**Update:** read the [release notes](https://github.com/gitroomhq/postiz-app/releases),
back up, change `POSTIZ_VERSION` in `.env`, then run:

```sh
docker compose pull postiz && docker compose up -d
```

**Troubleshoot:** `docker compose logs --tail 100 postiz` (or `caddy` for HTTPS
problems, `temporal` when posts do not go out on time).

Never run `docker compose down -v`: `-v` deletes all accounts, posts and media.

Postiz is AGPL-3.0. This setup runs the official release unmodified. If you
change its code, you must offer the changed source to its users.
