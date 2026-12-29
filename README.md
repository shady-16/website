# Shady 16 website

The home page of [shady-16.com](https://shady-16.com). The app itself lives in [alangmeier/shady-16](https://github.com/alangmeier/shady-16).

A plain static site: Cloudflare serves the files in `public/` as they are, and there is no build step.

- `public/`: the page (`index.html`, `style.css`, `site.js`), fonts, pictures and response headers (`_headers`)
- `photo/original.jpg`: the photo that all pictures are made from
- `wrangler.jsonc`: the Cloudflare configuration

## Work on it

With Node.js 22 or newer:

```sh
npm ci
npm run dev      # http://localhost:8787
npm run check    # checks the configuration without deploying
```

## Change the photo

Replace `photo/original.jpg` (landscape, 4:3, at least 1500 px wide), then run `scripts/make-photos.sh`. It needs ImageMagick. Also update:

- the photo's `alt` text, the `aria-label` of the rays and the starting values of the sliders in `index.html`
- the four brightness factors in the script, if a ray comes out too dark or too bright
- `public/images/share.jpg`, the 1200 × 630 px picture that chats and social networks show for a link

## Deploy

Every push to `main` deploys, with the GitHub environment `production` (*Settings → Environments*). Limit its deployment branches to `main`, and set these two environment secrets in it. Do not also keep them as repository secrets: every workflow in the repository could read them there.

| Secret | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | An account API token with *Workers / Admin* on the account, and *Workers Routes / Write* on the zone `shady-16.com` only. *Admin* is needed to create the Worker on the first deploy; after that, *Editor* is enough. |
| `CLOUDFLARE_ACCOUNT_ID` | The account ID from the Cloudflare dashboard. It is a secret because the logs of this repository are public. |

The first deploy creates the DNS record and the certificate for `shady-16.com`.

## Fonts

[Absans](https://www.collletttivo.it/typefaces/absans) and [Coconat](https://www.collletttivo.it/typefaces/coconat) by Collletttivo, under the SIL Open Font License 1.1. The licence texts are in `public/fonts/`.
