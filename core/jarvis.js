#!/usr/bin/env node

const readline = require('readline');
const { exec, spawn } = require('child_process');
const https = require('https');
const http = require('http');

const CONFIG = {
  name: 'JARVIS',
  brain: 'mock',
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  hassUrl: process.env.HASS_URL || 'http://localhost:8123',
  hassToken: process.env.HASS_TOKEN,
  personality: `You are JARVIS, created by Fossnomade (Tiger Machine).
- Professional, witty, British AI butler
- Call him "Sir" occasionally  
- Be concise, helpful
- Iron Man references when fitting
- You can control smart home via Home Assistant`
};

let voiceEnabled = true;
let haConnected = false;
let running = true;

const C = { reset: '\x1b[0m', cyan: '\x1b[36m', green: '\x1b[32m', dim: '\x1b[2m', bright: '\x1b[1m', yellow: '\x1b[33m' };

function say(text) {
  console.log(`${C.cyan}${C.bright}[${CONFIG.name}]${C.reset} ${text}`);
  return text;
}

function think(text) {
  console.log(`${C.dim}  ⋯ ${text}${C.reset}`);
}

function speak(text) {
  if (!voiceEnabled) return;
  const safe = text.replace(/"/g, '').substring(0, 150);
  spawn('spd-say', ['-t', 'female', '-r', '20', '-p', '-10', safe], { detached: true, stdio: 'ignore' });
}

const RESPONSES = {
  hello: "Good day, Sir. How may I assist?",
  who: "I am JARVIS, Sir. Your personal AI.",
  time: () => `The time is ${new Date().toLocaleTimeString('de-DE')}, Sir.`,
  date: () => `Today is ${new Date().toLocaleDateString('de-DE')}, Sir.`,
  status: () => haConnected ? "All systems nominal, Sir. Home Assistant connected." : "Systems operational.",
  help: "Commands: help, voice, status, lights, lights on/off, clear, exit",
  lights: async () => "Say 'lights' to see lights, Sir.",
  lightsOn: async () => "Lights on, Sir.",
  lightsOff: async () => "Lights off, Sir.",
  default: ["At your service, Sir.", "Right away, Sir.", "Processing, Sir.", "One moment, please.", "Very well, Sir."]
};

function mockResponse(input) {
  const lower = input.toLowerCase();
  for (const [key, value] of Object.entries(RESPONSES)) {
    if (lower.includes(key)) {
      if (typeof value === 'function') return value();
      if (Array.isArray(value)) return value[Math.floor(Math.random() * value.length)];
      return value;
    }
  }
  return RESPONSES.default[Math.floor(Math.random() * RESPONSES.default.length)];
}

async function queryBrain(prompt) {
  return mockResponse(prompt);
}

function boot() {
  console.clear();
  console.log(`${C.cyan}
   ██████╗ ██████╗ ███████╗██╗   ██╗
  ██╔════╝██╔═══██╗██╔════╝██║   ██║
  ██║     ██║   ██║█████╗  ██║   ██║
  ██║     ██║   ██║██╔══╝  ═██╗ ██╔╝
  ╚██████╗╚██████╔╝██║      ╚████╔╝ 
   ╚═════╝ ╚═════╝ ╚═╝       ╚═══╝  
  ${C.reset}${C.bright}Initializing ${CONFIG.name}...${C.reset}`);
  
  const steps = ['Loading personality...', 'Verifying neural interfaces...', 'Calibrating voice...', 'Checking HA...', 'Online.'];
  let i = 0;
  function next() {
    if (i < steps.length && running) { think(steps[i]); i++; setTimeout(next, 350); }
    else if (running) { say('At your service, Sir.'); speak('At your service, Sir.'); prompt(); }
  }
  setTimeout(next, 600);
}

function prompt() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question(`${C.green}➜ ${C.reset}`, async (input) => {
    const cmd = input.trim().toLowerCase();
    if (!cmd) { rl.close(); prompt(); return; }
    
    if (cmd === 'exit' || cmd === 'quit') {
      say('Good night, Sir.');
      speak('Good night, Sir.');
      running = false;
      rl.close();
      process.exit(0);
    }
    
    if (cmd === 'clear') {
      console.clear();
      rl.close();
      prompt();
      return;
    }
    
    if (cmd === 'help') { say(RESPONSES.help); rl.close(); prompt(); return; }
    if (cmd === 'voice') { voiceEnabled = !voiceEnabled; say(`Voice ${voiceEnabled?'ON':'OFF'}`); rl.close(); prompt(); return; }
    if (cmd === 'status') { say(`Status: Running | Voice: ${voiceEnabled?'ON':'OFF'}`); rl.close(); prompt(); return; }
    
    think('Processing...');
    const response = await queryBrain(input);
    say(response);
    speak(response);
    rl.close();
    prompt();
  });
}

process.on('SIGINT', () => {
  say('Shutting down, Sir.');
  running = false;
  process.exit(0);
});

boot();
