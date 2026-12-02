# Jellyfin intro as a video

`jellyfin-intro.mp4` is a grand, glassy Jellyfin intro made for playback as a video (1080p, 60 fps, 6.5 s,
with JellyStream's Jellyfin soundtrack). `jellyfin-intro-mobile.mp4` is the same intro in portrait
(1080×1920) for phones, with the logo, name and glass floor reframed for the tall screen. Because it's pre-rendered, it can use effects far too heavy to run
live, and still plays smoothly on a Raspberry Pi.

- a slow aurora of purple and blue light in the dark, with soft glass dust drifting through it
- a swarm of glowing particles spirals in and settles, one by one, into the shape of the logo's center gem,
  which glows brighter as they gather and turns solid with a flash on the chord
- the frosted-glass body then crystallizes outward from the gem (blurring and tinting the light behind it),
  with a gloss and bright rims
- an anamorphic lens flare, a flash and a frosted shock ring at the landing; a sheen sweeps across the glass
- "Jellyfin" appears letter by letter, each one coming into focus from frosted to sharp, on a glass floor with
  a mirrored reflection
- the ending: a slow camera push-in, the glass dissolves into frost, fade to black
- every edge of the frame fades to pure black, so it blends into black bars when the screen's shape
  doesn't match (a windowed browser, an ultrawide or a tablet)

Upload them as the Jellyfin intro: JellyStream settings → Intros → Jellyfin → **TV / desktop** →
`jellyfin-intro.mp4`, and **Phone** → `jellyfin-intro-mobile.mp4`.
Remove the upload to go back to JellyStream's live animation. When the video ends, JellyStream fades to Home and
the service pills pop in, as it does for any uploaded intro.

The scene is `grand.html`. To re-render after changing it: `./render.sh` for widescreen or `./render.sh mobile` for portrait (needs python3, Node with Playwright,
and ffmpeg; takes about 10 minutes each). `build.py` injects the logo shapes and the soundtrack from `Web/client.js`.
