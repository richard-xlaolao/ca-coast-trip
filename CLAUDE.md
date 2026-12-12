# 加州海岸五日自驾 · editing guide

Chinese road-trip page (SF → Big Sur → LA → I‑5 back, Dec 11–16, 2026) for the owner's family.
Chinese is the primary language; there is an EN / 中文 toggle.

## Where the page lives
- **Main copy: a private Claude artifact.** Slug `057da34f-1f4e-4b4f-a314-9881fb121d03`
  (https://claude.ai/artifact/1gKsdkguyPjtAKyAR9s9wQ). The owner's iPhone Home Screen web app opens this.
- **Older public copy: GitHub Pages** (`index.html`, `sw.js`, `manifest.webmanifest`, icons at the repo root):
  https://richard-xlaolao.github.io/ca-coast-trip/ . This copy has the online base maps, but no language toggle
  or hide-map button. Don't change it unless the owner asks.

## Source of truth: `build/`
- `src.html`: the Chinese page (inline Leaflet, `TRIP` / `ROUTES` / `LAND` data, base64 photos).
- `dict.json`: Chinese → English map. Keys are trimmed text nodes, or alt/title/aria-label values.
  Text joined with " · " is translated piece by piece, and durations/distances are handled by rules in `i18n.js`.
- `i18n.js`: the language toggle, and a MutationObserver that also translates map labels.
- `maptoggle.js`: the 隐藏地图 / Hide map and 全屏地图 / Full-screen map buttons.
- `build.py`: patches `src.html` for artifact limits (no remote base maps, shorter phone map, credits text),
  then inlines the dict and both scripts. Run it from inside `build/`: `cd build && python3 build.py ../out.html`.

## Making a change
1. Edit `build/src.html`. Add an English entry to `build/dict.json` for every new or changed Chinese string,
   or English mode will show Chinese. Check coverage by switching languages in the built page.
2. Run the build (above), then publish `out.html` to the artifact. Use claude-artifacts `publish_files`
   or `publish_version` with `slug` and the `base_version` from `get_artifact`. The page is about 8.4 MiB;
   the limit is 16 MiB. Keep the title 加州海岸五日自驾.
3. Commit the `build/` changes and push to `main`, so the repo always matches what is published.
   Never commit `out.html`.
4. Changing a stop's location or adding a stop needs new road routes (`ROUTES`) and drive times.
   Don't draw straight lines or make up drive times; say so if real routing isn't possible.

## Privacy (this repo is public)
No names, emails, phone numbers, full lodging addresses, booking or order numbers, or credentials in any file.
The artifact stays private; don't change who can see it.
