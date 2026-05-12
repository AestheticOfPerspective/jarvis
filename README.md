# 🤖 JARVIS AI Assistant

**Iron Man vibes meet Tiger Machine**

```
   ██████╗ ██████╗ ███████╗██╗   ██╗
  ██╔════╝██╔═══██╗██╔════╝██║   ██║
  ██║     ██║   ██║█████╗  ██║   ██║
  ██║     ██║   ██║██╔══╝  ═██╗ ██╔╝
  ╚██████╗╚██████╔╝██║      ╚████╔╝ 
   ╚═════╝ ╚═════╝ ╚═╝       ╚═══╝  
```

## 🚀 Quick Start

```bash
cd ~/Projects/jarvis
npm start
```

### Available Commands

| Command | What it does |
|---------|--------------|
| `help` | Show commands |
| `voice` | Toggle voice on/off |
| `status` | System status |
| `lights` | Show all lights |
| `lights on` | Turn all lights on |
| `lights off` | Turn all lights off |
| `clear` | Clear screen |
| `exit` | Goodbye |

---

## 🔧 Setup

### Voice (Ubuntu)
```bash
sudo apt install -y espeak-ng speech-dispatcher
```

### Home Assistant
```bash
export HASS_URL="http://localhost:8123"
export HASS_TOKEN="your-long-lived-access-token"
```

Get token: **Profile → Long-Lived Access Tokens → Create Token**

### Telegram Bot
```bash
export JARVIS_TELEGRAM_TOKEN="token-from-BotFather"
npm run telegram
```

### Discord Bot
```bash
export JARVIS_DISCORD_TOKEN="token-from-DiscordDev"
npm run discord
```

### Claude API (Opus 4.6)
```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

---

## 🎛️ Running Multiple Instances

```bash
# Terminal JARVIS (1)
npm start

# Telegram Bot (2)
npm run telegram

# Discord Bot (3)  
npm run discord
```

---

## 🧠 Brains

| Brain | How to enable |
|-------|----------------|
| Built-in | Default (no setup) |
| Claude | Set ANTHROPIC_API_KEY |
| LM Studio | Start LM Studio on port 1234 |
| Ollama | `snap install ollama` |

---

## 📁 Structure

```
jarvis/
├── core/
│   ├── jarvis.js       # Main terminal app
│   ├── telegram-bot.js # Telegram bot
│   ├── discord-bot.js  # Discord bot
│   ├── home-assistant.js # HA bridge
│   └── tts.js         # Voice module
├── config.yaml        # Personality config
├── package.json
└── README.md
```

---

*At your service, Sir.* 🦾
