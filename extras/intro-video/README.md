# Jellyfin intro as a video

`jellyfin-intro.mp4` is a grand, glassy Jellyfin intro made for playback as a video (1080p, 60 fps, 6.5 s,
with JellyStream's Jellyfin soundtrack). Because it's pre-rendered, it can use effects far too heavy to run
live, and still plays smoothly on a Raspberry Pi.

- a slow aurora of purple and blue light in the dark, with soft glass dust drifting through it
- dozens of light streaks swirl in and trace the logo's outline
- the logo fills as frosted glass (blurring and tinting the light behind it), with a gloss, bright rims and a
  glowing gem core that lands on the chord
- tall frosted glass slabs swing in from the depth behind the logo, light running along their edges
- an anamorphic lens flare, a flash and a frosted shock ring at the landing; a sheen sweeps across the glass
- "Jellyfin" appears letter by letter, each one coming into focus from frosted to sharp, on a glass floor with
  a mirrored reflection
- the ending: a slow camera push-in, the slabs part, the glass dissolves into frost, fade to black

Upload it as the Jellyfin intro: JellyStream settings → Intros → Jellyfin → **TV / desktop** → upload.
Remove the upload to go back to JellyStream's live animation. When the video ends, JellyStream fades to Home and
the service pills pop in, as it does for any uploaded intro.

The scene is `grand.html`. To re-render after changing it: `./render.sh` (needs python3, Node with Playwright,
and ffmpeg; takes about 10 minutes). `build.py` injects the logo shapes and the soundtrack from `Web/client.js`.
