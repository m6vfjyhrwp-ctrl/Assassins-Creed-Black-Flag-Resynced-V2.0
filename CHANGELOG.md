# Changelog

## 2.0.0 — Production Core
- Replaced the empty map engine with a dependency-free production pan/zoom engine.
- Added one-finger panning, two-finger pinch zoom, double-tap zoom, mouse-wheel zoom, inertia, and hard edge clamping.
- Kept marker touch targets visually stable while zooming.
- Reset now restores map transform and continues clearing route, scan, and selection through the existing reset event.
- Updated application, diagnostics, version metadata, and offline cache to 2.0.0.
- Hardened service-worker caching to avoid caching failed responses and ignore cross-origin requests.
- Preserved the `acbf-companion-m3` save key and database/user-data schema.
- Added a testing report and upgrade guide.

## 1.2.0 — Mobile Polish
- Improved mobile viewport fitting, safe areas, touch targets, bottom navigation, and map image presentation.
