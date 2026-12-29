# Ruang Media Studio & Arcade

Live: https://xyznemui.github.io/notion-archive/showcase/media-studio/

Local GIF/video loop preview; video-to-GIF export (up to 5 seconds, 320 × 320, 10 fps, maximum 50 frames, infinite loop); original-media download; transparent 512 × 512 PNG sticker maker; WebM loop recording using MediaRecorder and Canvas Capture; Snake, Memory Match and Reaction Test; on-demand MP4/WebM/OGV or YouTube tutorial player.

All media editing is browser-side. Files are not uploaded or saved to a backend. GIF input is previewed and downloaded unchanged; video-to-GIF encoding uses the bundled dependency-free encoder. GIF output uses a 3-3-2 palette with binary transparency and Netscape infinite-loop metadata. Its literal-only 9-bit LZW stream periodically resets the dictionary: files are larger than optimally compressed GIFs, but the bundled encoder avoids external dependencies and variable-width decoder edge cases. WebM export depends on browser support. GIF capture keeps up to 50 RGBA frames in browser memory, so very large source videos can use substantial memory; use the WebM option for longer clips. After GIF export, the source video's original timestamp and paused/playing state are restored. Remote tutorial content loads only after the visitor submits a URL.

Run \`python3 -m http.server 8080\` from the repository root and open \`/showcase/media-studio/\`. Test with \`node showcase/media-studio/validate.mjs\`.
