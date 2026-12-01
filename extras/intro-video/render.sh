#!/bin/sh
# Re-render the intro video from grand.html.
#   ./render.sh          TV / desktop: 1920x1080 -> jellyfin-intro.mp4
#   ./render.sh mobile   phones (portrait): 1080x1920 -> jellyfin-intro-mobile.mp4
# Needs python3, node with playwright, ffmpeg.
set -e
cd "$(dirname "$0")"
if [ "$1" = "mobile" ]; then W=1080; H=1920; OUT=jellyfin-intro-mobile.mp4; else W=1920; H=1080; OUT=jellyfin-intro.mp4; fi
python3 build.py
rm -rf frames
W=$W H=$H node render.cjs
ffmpeg -y -hide_banner -loglevel error -framerate 60 -i frames/f%04d.png -i score.wav \
  -c:v libx264 -preset slow -crf 17 -tune animation -pix_fmt yuv420p -profile:v high -level 4.2 \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
rm -rf frames score.wav scene.html
echo "$OUT ready"
