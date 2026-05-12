const { Telegraf } = require('telegraf');
const exec = require('child_process');
const https = require('https');
const http = require('http');

const BOT_TOKEN = process.env.JARVIS_TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.log('❌ Set JARVIS_TELEGRAM_TOKEN');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const CONFIG = { brain: 'mock', anthropicKey: process.env.ANTHROPIC_API_KEY };

const RESPONSES = [
  "At your service, Sir.", "Right away.", "Processing.", "One moment, Sir.",
  "Consider it done.", "As you wish.", "Very well, Sir.", "On it, Sir."
];

const brainOptions = {
  anthropic: 'Claude Opus 4.6',
  'lm-studio': 'LM Studio',
  ollama: 'Ollama',
  mock: 'Built-in'
};

console.log('🤖 JARVIS Telegram Bot starting...');

function mockResponse(input) {
  const lower = input.toLowerCase();
  if (lower.includes('hello') || lower.includes('hi')) return "Good day, Sir. How may I assist?";
  if (lower.includes('who are you')) return "I am JARVIS, Sir. Your personal AI.";
  if (lower.includes('time')) return `Time: ${new Date().toLocaleTimeString('de-DE')}`;
  if (lower.includes('status')) return "All systems operational, Sir.";
  if (lower.includes('help')) return "I'm here to help, Sir.";
  return RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
}

async function queryBrain(prompt) {
  if (CONFIG.anthropicKey) {
    try {
      const data = JSON.stringify({ model: 'opus-4-6-20250514', max_tokens: 300, messages: [{ role: 'user', content: `You are JARVIS. ${prompt}` }] });
      const result = await new Promise((resolve) => {
        const req = https.request({ hostname: 'api.anthropic.com', port: 443, path: '/v1/messages', method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': CONFIG.anthropicKey, 'anthropic-version': '2023-06-01' } }, (res) => { let b = ''; res.on('data', c => b += c); res.on('end', () => { try { resolve(JSON.parse(b).content?.[0]?.text); } catch(e) { resolve(null); } }); });
        req.on('error', () => resolve(null)); req.write(data); req.end();
      });
      if (result) { CONFIG.brain = 'anthropic'; return result; }
    } catch(e) {}
  }
  return mockResponse(prompt);
}

function speak(text) {
  const safe = text.replace(/"/g, '').substring(0, 150);
  exec.exec(`spd-say -t female -r 20 -p -10 "${safe}"`, () => {});
}

bot.command('start', ctx => ctx.reply('🤖 JARVIS Online.\nAt your service, Sir.'));
bot.command('help', ctx => ctx.reply('/start /help /status /voice'));
bot.command('status', ctx => ctx.reply(`🟢 Brain: ${brainOptions[CONFIG.brain]}`));
bot.command('voice', ctx => ctx.reply('Toggle voice - configure manually'));
bot.on('text', async ctx => {
  if (ctx.message.text.startsWith('/')) return;
  ctx.sendChatAction('typing');
  const response = await queryBrain(ctx.message.text);
  ctx.reply(response);
  if (Math.random() > 0.6) speak(response);
});

bot.launch();
console.log('🤖 Running. Press Ctrl+C to stop.');
