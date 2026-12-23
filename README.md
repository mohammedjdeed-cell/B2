# telc B2 Trainer

Practice app for the oral exam telc Deutsch B2. Static page plus three small functions for the optional AI partner.

- `index.html`: the 52 Teil 2 topics (text, arguments, model dialogue), Redemittel, grammar, vocabulary.
- `ui/`: the look and navigation both parts share (colours, type, buttons, rows, icons). `ui/bilder.js` and `ui/bilder.css` draw the memory pictures. `ui/i18n.js` holds the interface in English and Arabic: write the German text in the code and add a line there. `app.css` and `sprechen/app.css` hold only what one part needs.
- `sprechen/`: speaking practice for Teil 1, 2 and 3 with preparation time, partner, recording and review.
- `stimme/`: reading aloud, for both parts. `stimme.js` picks between the voices of the device and the app's own ten natural voices, and draws the voice setting. The natural voices come from the Wortschatz app: `neural.js` plays them, `tts-worker.js` makes the speech on the device. Picking one downloads about 160 MB once (npm packages `@3sln/donki-lle-voice-multi*` 0.1.1 through jsDelivr or unpkg, checked by SHA-256) into the cache `b2-stimme-1`; until then, and whenever it fails, the voice of the device speaks. `frame.html` with the header `Document-Isolation-Policy` (`vercel.json`) lets the worker use several processor cores; GitHub Pages cannot send that header, so speech starts later there. `proben/` holds the samples. `ort*` is onnxruntime-web 1.31.1 (MIT). Model: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone, [OpenRAIL-M](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE): its use limits apply, among them that machine-made speech must not be passed off as human.
- `api/`, `lib/`: the AI partner (Vercel functions).

## Contents

| File | Holds |
|---|---|
| `diskussionen.json` | The 52 texts. `hinweis` is an optional note where the facts in a text are out of date. |
| `template.json` | Arguments (at least four for and four against; the dialogue draws on the first three), experience, conclusion and model dialogue for each text. Every dialogue has the same five turns (`schritt`): topic and text, two advantages, one advantage and two disadvantages, one disadvantage and own experience, conclusion. The owner set this structure; keep it. |
| `merkbilder.json` | The memory picture of each text: landmark (`bild`), place (`welt`, one per category) and time of day (`licht`), then one picture and one word for each argument. The word must stand in the sentence. Drawings are in `ui/bilder.svg` (Fluent Emoji by Microsoft, MIT licence). |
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
