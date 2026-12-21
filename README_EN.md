# AETHER 3.2 · Astral Echo for DeepSeek Harness

[中文](README.md) · [MIT](LICENSE)

An 18-second journey from a mechanical iris to an original celestial gate. Press Space or tap to wake the stars within 10 seconds. The orbital sequence plays automatically. Centered text prefers locally installed SlideTownsoul. The final cue waits up to 30 extra seconds for Enter before opening automatically. The gate settles into a centered, click-through wallpaper at 52% opacity. Adjust its visibility and speed independently.

## Try it

Open [preview/index.html](preview/index.html) locally after extracting the ZIP. Click the light button to play with sound. Click Skip or press **Esc** to skip. Use a hardware-accelerated WebGL 2 client for the 3D scene. A simpler 2D sequence covers clients without it.

## Install or update

1. In **Plugins → Add plugin**, select the extracted folder containing `package.json` and `client.js`. The client is prebuilt. Keep the linked directory in place.
2. Restart Desktop or reload the Web client. Keep only one automatic intro active.
3. Open **Settings → AETHER 3.2 · Astral Echo → Astral preset → Replay intro**. The preset keeps your playback mode, spectrum, greeting, call sign and accessibility preferences. Browsers may mute automatic playback; manual replay starts from a user gesture.

## Controls and scope

Choose ice, amber or violet. Adjust dust, glow, annotations, volume and duration (8–32 seconds). Cinematic mode caps the render buffer at 8,294,400 pixels. Automatic mode scales down on slow frames. System or plugin reduced motion shows a silent still for about one second. Replay on every load, daily, once or manually.

The overlay starts when the client shell mounts, after the native window opens. Preferences and the automatic playback date use origin-local storage. All geometry, materials and sound are generated locally. Integration target: Desktop 0.2.2-rc.5.

## Build

Node.js 22.14+ and npm. Run `npm run build`, `npm run check` and `npm pack`. Commit the regenerated client and standalone player with source changes. The GitHub workflow checks determinism and packages a release on version tags.

Independent project. Product inspiration: [dsh-boot-suite](https://github.com/LeeRolling/dsh-boot-suite).

Wallpaper 2.0 draws golden runes and equations into the central horizon. Use the bottom-right preview button to hide the controls and Esc to restore them.
