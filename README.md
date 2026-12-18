# KEYSTAGE

**A free, browser-based piano and music playground.**

KEYSTAGE is an independent music app built from scratch. It takes inspiration from the broad feature category of mobile piano and music-production apps, while using its own identity, interface, code, and original demo material.

## Included

- 50+ synthesized instrument patches across keys, synths, strings, world instruments, bass, brass, and winds.
- Multi-touch two-octave piano with computer-keyboard controls and octave shifting.
- Local Web Audio engine with filter, attack, release, reverb, and delay controls.
- Original song sketches, including an original composition titled **Ural Mountains**.
- Public-domain melody examples such as Ode to Joy, Twinkle Twinkle Little Star, Greensleeves, and more.
- Song search and categories.
- Performance recorder, local takes, playback, and Standard MIDI File export.
- 16-step drum sequencer with kick, snare, hi-hat, and clap voices.
- Practice tools for note recognition and scale exploration.
- Favorites, saved sound presets, and local projects.
- Background themes, custom accent color, and an optional locally stored background image.
- Optional Web MIDI input on browsers that support it.
- Installable PWA and offline app shell.

## Run locally

No package manager, account, API key, subscription, or backend is required.

1. Download or clone this repository.
2. Serve the folder from a local web server (service workers require localhost or HTTPS).
3. Open the site in a modern browser.
4. Tap/click a piano key once to initialize browser audio.

The simplest local server is:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main`. The included workflow publishes the static app.

The site will be available at the GitHub Pages URL shown in repository settings.

## Audio notes

The instrument library is generated in real time with the browser's Web Audio API. These patches are playable synth interpretations rather than commercial recordings or proprietary sample libraries. Audio begins after the first user interaction, as required by modern browsers.

The Ural Mountains entry is an original in-app melody sketch. It is not a transcription or reproduction of the commercially released track with the same title.

## Local data

Settings, favorites, presets, takes, and projects are stored in the browser's local storage. They do not sync to an account or server. Export MIDI files from the Studio view to keep a portable copy of recorded note data.

## License

The application source is released under the MIT License. Original code and original demo melodies in this repository are included under that license. Third-party names are used only for descriptive identification of public-domain compositions or inspiration context; no third-party brand affiliation is claimed.
