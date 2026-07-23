# Testing Report — 2.0.0

## Automated checks completed
- JavaScript syntax validation for `app.js`, `engine.js`, `database.js`, and `service-worker.js`.
- JSON parsing for `manifest.webmanifest` and `VERSION.json`.
- Static verification that every locally referenced HTML, manifest, and service-worker asset exists.
- ZIP structure check confirming deployable files are at archive root.
- Storage compatibility check confirming `acbf-companion-m3` remains unchanged.

## Functional code-path review
- Map controls bind to existing IDs and dispatch the existing `acbf:map-reset` event.
- Reset restores pan/zoom and the app listener clears route, route summary, scan, and selected sheet.
- Import validation occurs before in-memory save data is replaced.
- Offline shell includes all startup-critical files.

## Device testing still required
Physical iPhone Safari and Home Screen installation cannot be simulated fully in this build environment. Test pinch gestures, safe areas, offline launch, and update behavior on the target iPhone after deployment.
