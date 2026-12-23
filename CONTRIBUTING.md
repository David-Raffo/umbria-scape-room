# Contributing

Thanks for your interest in improving Umbría.

## Development setup

```bash
git clone https://github.com/David-Raffo/umbria-scape-room.git
cd umbria-scape-room
python3 -m http.server 8080 -d public
```

Open <http://localhost:8080>. The game is plain HTML, CSS and JavaScript modules, so there is no build step: reload the page to see changes.

## Before opening a pull request

```bash
npm install
npx playwright install chromium
npm test
npm run test:partida
npm run test:movil
npm run test:mando
```

The full playthrough takes a few minutes because it renders in software.

- Keep pull requests focused on a single change.
- Every puzzle must have a single solution that can be worked out inside the game. If you change one, update its hints, `docs/SPOILERS.md` and `tests/puzles.mjs`.
- Game text is written in Spanish.
- Keep spoilers out of issues, pull request titles and the README. They belong in `docs/SPOILERS.md`.
- Describe what changed and how you tested it.

## Reporting bugs

Open an issue using the bug report template and include the browser, the graphics card and the room where it happened.
