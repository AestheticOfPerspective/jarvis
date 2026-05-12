# JARVIS Voice Control

JARVIS can use system TTS (speech-dispatcher).

## Quick Test

```bash
spd-say "Hello Sir, I am JARVIS"
```

## Install Voice Packages (Ubuntu)

```bash
sudo apt install -y espeak-ng speech-dispatcher
```

## Voice Settings

JARVIS uses `spd-say` with:
- Voice: female
- Rate: 20 (faster)
- Pitch: -10 (lower)

---

## Next: Telegram/Discord?

Run these to enable bots:

**Telegram:**
```bash
export JARVIS_TELEGRAM_TOKEN="your-token-from-BotFather"
npm run telegram
```

**Discord:**
```bash
export JARVIS_DISCORD_TOKEN="your-token-from-DiscordDev"
npm run discord
```

---

## Home Assistant?

Get your Long-Lived Access Token from Home Assistant, then:

```bash
export HASS_URL="http://localhost:8123"
export HASS_TOKEN="your-long-lived-token"
```

Then I'll add HA control to JARVIS! 🏠
