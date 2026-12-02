# Pyton — interactive Python workshop · 4.0

A block-based introduction to programming with 20 lessons, free mode, battles against ORBIT and a shared collection of custom levels. The interface is available in Russian, English and Kazakh.

## Run with SQLite

Node.js 24 is recommended. The backend uses Vinext and Cloudflare D1, which runs SQLite. Wrangler persists the local SQLite database under `.wrangler/state`.

When extracting the ZIP, keep the hidden `.openai` folder alongside `package.json`.

```sh
npm ci
npm run build
npm run db:local
npm run dev
```

Open the address printed by the server. `npm start` previews the built application. Run the build before `db:local`; the migration helper applies only pending migrations. Local and hosted databases are separate. On managed hosting, `d1: "DB"` in `.openai/hosting.json` provisions the persistent binding, and publishing applies migrations before deploying the application.

Lessons, free mode and battles can also run from `web/index.html` after `node scripts/prepare-app.cjs`. Shared level creation and browsing require the web server and database.

## Custom games

Open **Custom games** and choose **Add a level**. Enter a name, task description, creator nickname, content language and Python reference solution. Set the robot’s start and stars on an 8 × 5 field. Optionally require a loop, a condition or matching final variable values. Neither creators nor players need an account.

For the default field, the robot starts at (0, 2) and stars are at (1, 2), (2, 2), (3, 2) and (4, 2):

```python
score = 0
for _ in range(4):
    robot.move("right", 1)
    score += 1
print(score)
```

The reference is checked in the browser and again on the server before publishing. It must collect every star. The goal is derived from the final position, console output, robot speech and selected rules. Players solve the level in the existing block editor; their code need not be identical to the reference. The reference can be viewed as a hint.

Reference solutions support assignments, `+=`, `print`, lists and `.append()`, `while`, `for` / `range` with one or two arguments, `if` / `else`, `robot.move`, `robot.say`, `robot.home` and `time.sleep`. Indentation is four spaces. Input, user functions, classes and third-party imports are not supported in references. This is a bounded learning runtime, not CPython, and submitted source is never passed to `eval` or an operating-system interpreter.

The collection searches names, descriptions and nicknames, supports sorting by plays, name or date added, and loads 12 levels per page. Search normalises case for Latin, Russian and Kazakh text. Creator content is preserved in its original language.

A play is recorded when a new level session starts. Running the program again inside that session does not add another play. Session tokens and a SQLite trigger prevent duplicate counting when a request is retried. Publication requests also have an idempotency key. Counts represent sessions started, not unique people or wins.

## Existing modes and language support

The first 12 lessons cover sequencing, variables, expressions, loops, conditions and input. Lessons 13–20 introduce `while`, lists, functions with parameters and return values, and classes with constructors, attributes and methods. Free mode includes examples and JSON/Python export. Battles use matching fields and a shared start. Pick a built-in task or search for a custom game by name. For custom games, ORBIT builds the creator’s reference program, and each new round counts as a play. Difficulty changes its pauses between blocks and before running. ORBIT is an explicitly labelled local simulator that builds and executes a route through the same learning runtime. Hiding the tab pauses a battle.

Lesson progress, drafts and battle history remain browser-local. Custom levels and shared counts live in SQLite. Language switching preserves programs and does not translate user-authored strings or count a new play for the current custom level.

## Profile and battle practice

The profile has nine XP levels with a title at each level, plus 15 achievements. Each mission awards XP once. Each built-in battle awards up to 30 XP on Beginner, 50 on Skilled or 80 on Expert. Improving the difficulty credits the difference. Custom battles count for win achievements. For earlier rounds, the profile uses the results still present in battle history.

The 10 built-in battles include four advanced tasks on `while`, list logging, functions with return values and classes. Both sides must use the required construct. Open **Battle vs AI** and look under **Advanced tasks**.

## Source

- `web/`: source HTML, styles and browser scripts.
- `shared/learning-core.mjs`: common expression parser and block executor.
- `shared/level-tools.mjs`: reference-code parser and level validation.
- `lib/levels-api.mjs`: anonymous API, bound SQL parameters and whitelisted sorts.
- `app/route.ts`, `app/api/[...segments]/route.ts`: page and API routing.
- `db/schema.ts`, `drizzle/`: schema and immutable migrations.
- `scripts/prepare-app.cjs`: generates browser copies and public assets.
- `scripts/build-locales.py`: validates and builds messages per language.

`public/` and `dist/` are generated. Database state, local environment files, runtime caches and dependencies are excluded from the source archive.

## API

| Request | Purpose |
| --- | --- |
| `GET /api/levels?q=&sort=newest&page=1` | Search and list; sorts: `newest`, `popular`, `name` |
| `POST /api/levels` | Validate and publish; includes `createKey` |
| `GET /api/levels/:id` | Read without counting a play |
| `POST /api/levels/:id/plays` | Start a play; includes `sessionToken` |

## Validate

```sh
npm test
npm run check
npx tsc --noEmit
```

Tests cover all lessons and 40 battle variants in three languages, translations, Python export, reference parsing, real SQLite migrations and trigger behaviour, persistence after reconnecting, anonymous creation, retries, parallel play starts, Unicode search, sorts, pagination and invalid solutions. Browser QA covers publishing, playing and the shared counter.
