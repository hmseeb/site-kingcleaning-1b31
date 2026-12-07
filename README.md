# King Cleaning — Lee's Summit, MO

Single-page marketing site for King Cleaning, a house and office cleaning
service in Lee's Summit, Missouri. Built to generate quote requests.

## Stack

Vanilla HTML, CSS and JavaScript — no build step, no dependencies.

| File | Purpose |
| --- | --- |
| `index.html` | The entire site (entry point) |
| `styles.css` | Design system and responsive layout |
| `script.js` | Form validation, submission and confirmation (progressive enhancement) |
| `favicon.svg` | Favicon |
| `robots.txt` | Crawler directives |

## Running locally

Open `index.html` in a browser, or serve the directory:

```sh
python3 -m http.server 8000
```

## Primary conversion action

One primary action site-wide — **"Get a free quote"** — in the header, hero,
hero card, after the services list, in the contact section, in the closing
band, and in the mobile bottom action bar. No phone number was supplied for
this business, so no `tel:` link is published.

## Form handling

The quote form POSTs to LeadrVision:

```
https://vision.leadrai.com/api/forms/eb5866e40161eb69b23ca812fb2a44f4
```

- Works without JavaScript as a plain HTML POST; the visitor returns with
  `?submitted=1` and sees the confirmation.
- With JavaScript, the same URL is posted as JSON and the confirmation is
  shown inline when the response is `{"ok": true}`.
- Hidden fields: `_form` (form name), `_page` (`window.location.href`) and a
  `_gotcha` honeypot.

## Notes on content

All copy describes only services and the service area. No reviews, ratings,
years in business, licenses, certifications or guarantees are claimed, since
none were supplied. The footer and contact section link to `/review`, which is
provided by the hosting platform and is intentionally not implemented here.
