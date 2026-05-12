const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const exec = require('child_process');
const https = require('https');
const http = require('http');

const BOT_TOKEN = process.env.JARVIS_DISCORD_TOKEN || process.env.DISCORD_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.log('❌ Set JARVIS_DISCORD_TOKEN');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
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

console.log('🤖 JARVIS Discord Bot starting...');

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

client.once('ready', () => console.log(`🤖 ${client.user.tag} online`));

client.on('messageCreate', async msg => {
  if (msg.author.bot) return;
  const content = msg.content.toLowerCase();
  
  if (content === '!jarvis' || content === '!help') {
    msg.reply({ embeds: [new EmbedBuilder().setColor(0x00ffff).setTitle('🤖 JARVIS Commands').addFields({ name: '!jarvis', value: 'Show this' }, { name: '!status', value: 'System status' }, { name: '!speak <text>', value: 'Text to speech' })] });
    return;
  }
  
  if (content === '!status') {
    msg.reply(`🟢 Brain: ${brainOptions[CONFIG.brain]}`);
    return;
  }
  
  if (content.startsWith('!speak ')) {
    speak(content.replace('!speak ', ''));
    return;
  }
  
  if (content.includes('jarvis')) {
    msg.channel.sendTyping();
    const response = await queryBrain(msg.content);
    msg.reply(response);
    if (Math.random() > 0.7) speak(response);
  }
});

client.login(BOT_TOKEN);
