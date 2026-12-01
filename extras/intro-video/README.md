# Jellyfin intro as a video

`jellyfin-intro.mp4` is JellyStream's built-in Jellyfin intro (the full version: light specks, glowing
outline, light rays, bloom and the soundtrack) rendered frame by frame to a 1080p, 60 fps video.

Devices that struggle with the live animation (a Raspberry Pi) play video smoothly, so upload this as the
Jellyfin intro: JellyStream settings → Intros → Jellyfin → **TV / desktop** → upload.
Remove the upload to go back to the live animation.

The video ends with the logo and name bursting toward you on black; JellyStream then fades to Home and the
service pills pop in, as it does for any uploaded intro.

To re-render after changing the animation in `Web/client.js`: `./render.sh`
(needs python3, Node with Playwright, and ffmpeg).
