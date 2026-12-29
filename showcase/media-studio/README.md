# Ruang Media Studio & Arcade

Live: https://xyznemui.github.io/notion-archive/showcase/media-studio/

Local GIF/video loop preview; original-media download; transparent 512×512 PNG sticker maker; WebM loop recording using MediaRecorder and Canvas Capture; Snake, Memory Match and Reaction Test; on-demand MP4/WebM/OGV or YouTube tutorial player.

All media editing is browser-side. Files are not uploaded or saved to a backend. GIF files are previewed and downloaded unchanged; arbitrary video-to-GIF transcoding is not included. WebM export depends on browser support. Remote tutorial content loads only after the visitor submits a URL.

Run `python3 -m http.server 8080` from the repository root and open `/showcase/media-studio/`. Test with `node showcase/media-studio/validate.mjs`.