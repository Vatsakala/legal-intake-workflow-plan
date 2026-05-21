# Legal Intake to Workflow Plan

A polished single-page React demo for a Glade.ai job application. The app shows how AI could help a law firm turn messy client intake notes into a structured workflow plan.

## What It Does

- Accepts messy legal intake notes in a textarea
- Includes sample intakes for personal injury, immigration, and employment disputes
- Simulates AI output locally with deterministic client-side logic
- Produces a case summary, missing information checklist, next steps, follow-up email, urgency flags, attorney review status, and confidence score
- Includes copy-to-clipboard for the draft email and checklist export
- Uses a responsive legal-tech UI built with React and Tailwind CSS

## No External API Keys

This demo does not call a backend, LLM provider, database, or third-party API. All workflow generation happens locally in the browser from static JavaScript logic in `src/App.jsx`.

No environment variables are required for development or deployment.

## Tech Stack

- React
- Vite
- Tailwind CSS
- lucide-react icons

## Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production Build

```bash
npm run build
```

The deployable static output is generated in `dist/`.

To preview the production build locally:

```bash
npm run preview
```

## Deploying to Vercel

This repo is ready for Vercel as a Vite app.

1. Push the repository to GitHub.
2. Import the repository in Vercel.
3. Vercel should detect the Vite framework automatically.
4. Use these settings if prompted:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
5. Leave environment variables empty. None are needed.

The included `vercel.json` pins those deployment settings explicitly.

## Demo Disclaimer

Demo only. Attorney review required.
