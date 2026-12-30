# Client-side source (whiteboard and layout)

The original zip only contained the compiled client output (`client/dist`) and not the React source. So that work can continue without the original source:

- `app.readable.js` — the previous bundle, just readable (not minified) and before this version's changes were applied.
- `wb.jsx` — the **new whiteboard** (smooth pen, shapes, text, select/resize/rotate, view-only mode). Standalone and readable.
- `helpers.js` — helper components: video grid layout, waiting queue and access requests, and the in-app modals `__HnAskHost` / `__hnAskConfirm` / `__hnAskText` (replacing browser `confirm()` and `prompt()`; if the modal host is not installed it falls back to the previous behaviour).
- `hamneshin-extra.css` — full interface redesign: light/dark colour tokens, accent themes, glass sign-in page and lobby, room header (`.hn-header`), tiles, floating control dock, panels, chat, board, waiting queue, modals (`.hn-modal*`) and phone layout.
- `build.py` — applies the room and panel changes (waiting queue, layout, class name, modals, fixing the empty panel tab after a password change, …) to `app.readable.js` and writes new hashed files into `client/dist/assets` (the server caches `assets` as "immutable", so the name must change with every change).

Interface changes in this version: the "نام کلاس (اختیاری)" ("Class name (optional)") title in the create/join form, shown in the room header; a clear "the class is not open yet" message and an automatic retry every 4 seconds for a student who arrives before the host; confirming and entering values with the app's own styled modals (removing a member, deleting a teacher/student, temporary password, clearing the board); removing the credit line from inside the room (it stays only on the landing page).

## Rebuilding

```sh
npm i -g esbuild        # once; or ESBUILD="npx esbuild" python3 build.py
cd client-src && python3 build.py
```

After building, rebuild/restart the `meet` container (`docker compose up -d --build`).

If you have the original React project source, it is better to drop `wb.jsx` straight in as the `Whiteboard` component of that project; it only needs `React`.
