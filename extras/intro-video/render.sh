#!/bin/sh
# Re-render jellyfin-intro.mp4 from the animation in Web/client.js. Needs python3, node with playwright, ffmpeg.
set -e
cd "$(dirname "$0")"
python3 build.py
rm -rf frames
node render.cjs
ffmpeg -y -hide_banner -loglevel error -framerate 60 -i frames/f%04d.png -i score.wav \
  -c:v libx264 -preset slow -crf 17 -tune animation -pix_fmt yuv420p -profile:v high -level 4.2 \
  -c:a aac -b:a 192k -shortest -movflags +faststart jellyfin-intro.mp4
rm -rf frames score.wav scene.html
echo "jellyfin-intro.mp4 ready"
