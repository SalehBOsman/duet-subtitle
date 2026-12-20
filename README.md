# Duet

A dual-subtitle mobile player for the 52-second Sintel trailer. Expo SDK 54, React Native 0.81, TypeScript and Expo Router. Both mobile platforms use the same custom player layout.

## Run

Use Node 22 LTS or newer and npm from this folder.

```sh
npm ci
npm start
```

Open with an SDK 54 compatible Expo Go client. If the current store client requires a newer SDK, build locally with Android Studio and the Android SDK or with Xcode on macOS.

```sh
npx expo run:android
npx expo run:ios
```

A development session needs access to Metro. Release builds package the video, poster and subtitles locally. No media server or account is needed.

For the web version, run `npx expo start --web`. Netlify builds and publishes the static web export using `netlify.toml`.

## Watch

- Press Play. English and Malay start together. Jump to 0:12 for dialogue, drag the timeline to seek, or use the circular ten-second buttons. Tap the speed value for 0.5× to 2× playback.
- Open Subtitles or the sliders icon. Choose Off for either or both languages. The other active language is disabled in each picker. Swap exchanges their positions. Changes apply immediately and persist locally. The preview uses the first dialogue cue so silent intervals still let you check styling.
- Enter fullscreen with the expand icon. Rotate for landscape. Tap the playing picture in fullscreen or landscape to hide or reveal controls. Use the collapse icon to exit fullscreen. Landscape always retains a compact control bar when visible.
- Retry reloads the video after a source failure. A missing or invalid track is marked unavailable independently.

## Implementation

- app/index.tsx owns one expo-video player and a contained 854 × 480 frame. Controls sit outside it. Android uses textureView. Native controls, native fullscreen and native subtitle selection are disabled.
- src/session.ts consumes native timeUpdate events every 0.1 seconds and samples currentTime on state and language changes. Seeking updates the target immediately and subsequent native events reconcile it. There is no playback timer.
- Metro loads UTF-8 WebVTT as strings. src/tracks.ts isolates file failures. src/cues.ts parses plain text, IDs, multiline payloads and timestamps. All matching cues use a start-inclusive, end-exclusive interval. The parser ignores positioning, regions and styling. One invalid cue makes its track unavailable.
- src/Overlay.tsx uses native text measurements to reduce both font sizes together if wrapping needs more room. Extremely dense overlaps or extreme system font sizes may exceed the available area at the minimum scale.
- src/preferences.ts and src/store.ts use Zustand persistence with AsyncStorage. src/design.tsx holds the theme and accessible button component.

## Verification

```sh
npm run check
npm test
npx expo install --check
npx expo export --platform all
```

The tests exercise real VTT files, the session hook with a mock native event emitter, layout rules, and a memory-backed storage adapter. React 19 emits a deprecation warning for react-test-renderer. Expo export produces Hermes bundles and assets, not signed app binaries.

On each device check audio and video at normal and double speed, pause at 0:12, seek past 0:16 and back, swap languages, set both off and relaunch. Check the Tamil and Chinese pair with large text in all layouts. Rotate, toggle fullscreen, and confirm captions stay above the Android video surface and within safe areas. Check TalkBack or VoiceOver, including slider adjustment. Test a disconnected development server during loading and retry after reconnecting.

## Media attribution

[Sintel trailer](https://media.w3.org/2010/05/sintel/trailer.mp4) © 2010 [Blender Foundation](https://durian.blender.org/), Durian Open Movie Team. [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/). The MP4 is unchanged. The poster is a frame from the trailer. The four WebVTT files are sample transcriptions, sound captions and translations prepared for this prototype, not official subtitle tracks.
