# StudyStack

StudyStack is a personal computer science workspace with a subject-based curriculum, a Markdown notebook, an interactive 3D desk, bookmarks and recall practice.

## Hosting

Import this repository into Vercel with the repository root as the project root. The deployment serves frontend/ and routes /api requests to the Node.js handler in api/[route].mjs. The build runs the test suite. The project uses a Supabase publishable key and user-scoped database policies. Never put a service role key in source control.

## Run the full app

On Windows, double-click Start-StudyStack.cmd and leave its terminal open. If the browser does not open, visit http://127.0.0.1:4173/. Use Ctrl+C in the terminal to stop the server. Requires Node.js 22 or later. No npm installation or dependency download is needed.

On other platforms, run `node server.mjs` in this folder. The server binds to the local machine. Set PORT to use another port.

The app is configured for the StudyStack Supabase project. Registration and login require network access. If email verification is enabled, use the confirmation link and return to the local login screen. For deployment, configure the final site URL in Supabase Auth. The server keeps session credentials in HTTP-only cookies. The frontend only uses same-origin API routes.

## First use

Choose **Course editor** to add a private subject and write lessons. Each lesson has a unit, chapter, topic, title, concepts and Markdown theory. Open Knowledge Hub to browse, read and take notes. Select text and press Quote to copy it into a linked note. Practice uses the note title as the question and the body as the answer. Removed notes stay in Trash until restored.

The shared catalog starts empty. The app reads published rows from public.lessons. Private additions use separate owner-scoped tables. The SQL migrations have already been applied to the connected project. Only run them in sequence for a fresh database, and change the project URL and publishable key in backend/api.mjs for that database.

## Offline use and backups

Run `node offline.mjs` to generate StudyStack-Offline.html for guest mode. Guest data stays in the browser for the address or file you opened. Guest work does not automatically move into a signed-in account or between different files. Use Import & export for a library and notes JSON backup, including linked readings and bookmarks. Import appends records. Subject trees are stored separately and are not included in this backup. Text and Markdown imports are limited to 4 MB per file, JSON backups to 12 MB. Avoid clearing browser storage before exporting.

## Development

- frontend/ contains the interface, notebook, course editor and interactive 3D model.
- server.mjs serves the app locally. backend/api.mjs handles account, workspace and curriculum requests.
- Run `node build.mjs` then `node --test tests/*.test.mjs` to build and test the web worker. Run `node offline.mjs` to regenerate the standalone guest app.
- tests/rls.sql is a transaction-based integration test for an isolated test database. It rolls back its temporary rows.
- dist/server/index.js is the generated worker for a server-capable host. Serve the whole application, not just frontend/index.html.
