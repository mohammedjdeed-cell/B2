# telc B2 Trainer

Practice app for the oral exam telc Deutsch B2. Static page plus three small functions for the optional AI partner.

- `index.html`: the 52 Teil 2 topics (text, arguments, model dialogue), Redemittel, grammar, vocabulary.
- `ui/`: the look and navigation both parts share (colours, type, buttons, rows, icons). `ui/i18n.js` holds the interface in English and Arabic: write the German text in the code and add a line there. `app.css` and `sprechen/app.css` hold only what one part needs.
- `sprechen/`: speaking practice for Teil 1, 2 and 3 with preparation time, partner, recording and review.
- `api/`, `lib/`: the AI partner (Vercel functions).

## Contents

| File | Holds |
|---|---|
| `diskussionen.json` | The 52 texts. `hinweis` is an optional note where the facts in a text are out of date. |
| `template.json` | Arguments (at least three for and three against), experience, conclusion and model dialogue for each text. Every dialogue has the same five turns (`schritt`): topic and text, two advantages, one advantage and two disadvantages, one disadvantage and own experience, conclusion. The owner set this structure; keep it. |
| `sprechen/data/redemittel.json` | Phrases for both parts of the app. |
| `sprechen/data/teil1.json`, `teil3.json` | Tasks for Teil 1 and 3. |

After changing `template.json` or `diskussionen.json`, commit, then run `node scripts/alte-inhalte.mjs HEAD~1` and commit `alte-inhalte.json`. Without this, learners who have edited anything keep seeing their saved copy of the old text.

## Run and test

Needs Node 22.

```
npm install
npm start        # http://localhost:3000
npm test
```

## AI partner

Everything else works without it. To switch it on, set two environment variables in the Vercel project and redeploy:

- `ANTHROPIC_API_KEY`: a key from the Claude Console. The organization needs 30-day data retention.
- `ACCESS_CODE`: any code. Give it only to people who may use up the API budget; they enter it once in the speaking app's settings.
