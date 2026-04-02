# jarvis-clap

Double clap to activate JARVIS — plays a welcome sound and opens Terminal. Just like Tony Stark.

## Install

```bash
# Prerequisite
brew install sox

# Install JARVIS
npm install -g jarvis-clap
```

## Usage

```bash
# Run in foreground
jarvis

# Install as auto-start service (runs on login)
jarvis install

# Check status
jarvis status

# Remove the service
jarvis uninstall
```

## Options

```bash
# Adjust clap sensitivity (0.0 = hair trigger, 1.0 = thunder only)
jarvis --threshold 0.5

# Use a custom sound file
jarvis --sound ~/my-sound.mp3
```

## How it works

JARVIS listens to your MacBook microphone via `sox`. When it detects two sharp sounds (claps) within 0.1–0.5 seconds of each other, it:

1. Plays the welcome sound through your MacBook speakers
2. Opens Terminal

Detection is paused for 10 seconds after each trigger to prevent the sound playback from re-triggering.

## Requirements

- macOS (uses CoreAudio, `afplay`, and `osascript`)
- Node.js >= 16
- [sox](https://sox.sourceforge.net/) — `brew install sox`

## Troubleshooting

**Not triggering?** Lower the threshold: `jarvis --threshold 0.2`

**Triggering on random noise?** Raise it: `jarvis --threshold 0.5`

**No sound playing?** Check your output device in System Settings > Sound.

## License

MIT
