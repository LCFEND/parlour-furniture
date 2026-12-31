# Parlour

A furniture shop you can run by voice. Say "green sofas under £900" and the matching filters switch on in front of you.

**Live site:** https://lcfend.github.io/parlour-furniture/

Parlour is a portfolio project, not a real shop. No payments are taken.

## What it does

- **Say it, filter it:** speak or type a request and the filters it switched on appear as marigold chips you can remove.
- **240 products**, each with a picture, picture description, price, size and stock level.
- **Shopping:** cart, accounts, checkout, order history and PDF receipts.
- **Admin:** add, edit and delete products, change prices and stock, upload photos and update orders.
- **Voice throughout:** browsing, the cart, checkout, receipts and admin. Orders, deletions and price changes ask for a yes first.
- **Responsive and accessible:** works on phones, by keyboard and without a microphone.

## Try it

| Account | Email | Password |
|---|---|---|
| Customer | demo@parlour.example | demo1234 |
| Admin | admin@parlour.example | admin1234 |

You can also say "sign in as demo customer" or "sign in as admin". These are public on purpose: they only affect data in your own browser.

## How the voice control works

1. The browser's speech recognition turns speech into text.
2. **Rules** read anything that must be exact, such as prices, quantities and product names (`src/voice/parser.js`).
3. **An AI model** handles the rest. [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) runs in the browser with Transformers.js and compares meanings, so "somewhere to put my clothes" finds wardrobes (`src/voice/understanding.js`).

Running the model in the browser means there is no API key to leak and nothing to pay for. It is small, so it matches meaning rather than holding a conversation.

## Structure

```
src/
  api/         Mock back end (localStorage). Replace these files to use a real server
  components/  Reusable pieces, grouped by area
  context/     Shared state: sign-in, products, cart, voice
  data/        Product catalogue
  pages/       One file per page
  styles/      Design tokens and styles by area
  utils/       Filters, formatting, receipts
  voice/       Speech, command rules and AI
tests/
```

## Run it

```bash
npm install
npm run dev
npm run lint
npm test
npm run build
```

Every push to `main` is linted, tested, built and deployed to GitHub Pages.

## Limits

- Speech recognition needs Chrome, Edge or Safari. Typed commands work everywhere.
- Chrome sends speech to Google to turn it into text. Parlour never stores recordings.
- The first use of voice downloads the AI model, roughly 30 MB.
- The mock back end is not secure. Real accounts and admin rights need a server.
- Product pictures are illustrations drawn in code. Admins can upload photos.

## Use of AI

This project was built with Claude Code from my brief.
