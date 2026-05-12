#!/usr/bin/env node

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const VOICE_CONFIGS = {
  english: {
    voice: 'en-GB',
    speed: 130,
    pitch: 90
  },
  'british': {
    voice: 'en-GB',
    speed: 120,
    pitch: 85
  },
  'ai': {
    voice: 'en-US',
    speed: 140,
    pitch: 95
  }
};

let currentVoice = 'british';

function speak(text, voiceName = null) {
  const voice = VOICE_CONFIGS[voiceName || currentVoice] || VOICE_CONFIGS['british'];
  
  console.log(`🗣️ JARVIS: "${text}"`);
  
  const espeakCmd = `espeak-ng -s ${voice.speed} -p ${voice.pitch} -v ${voice.voice} "${text.replace(/"/g, '\\"')}"`;
  const spdCmd = `spd-say -t female2 -i ${Math.round(voice.speed * 100 / 130)} -p ${voice.pitch} "${text.replace(/"/g, '\\"')}"`;
  
  exec(espeakCmd, (err) => {
    if (err) {
      exec(spdCmd);
    }
  });
}

function speakFile(filepath) {
  if (!fs.existsSync(filepath)) {
    console.log('File not found:', filepath);
    return;
  }
  
  const cmd = `espeak-ng -f "${filepath}"`;
  exec(cmd);
}

function setVoice(voiceName) {
  if (VOICE_CONFIGS[voiceName]) {
    currentVoice = voiceName;
    console.log(`Voice changed to: ${voiceName}`);
  } else {
    console.log(`Unknown voice. Available: ${Object.keys(VOICE_CONFIGS).join(', ')}`);
  }
}

const args = process.argv.slice(2);
if (args[0] === 'speak') {
  speak(args.slice(1).join(' '));
} else if (args[0] === 'voice') {
  setVoice(args[1]);
} else {
  console.log(`
JARVIS TTS Module
-----------------
Usage:
  node tts.js speak "Hello Sir"
  node tts.js voice british
  
Available voices: english, british, ai
  `.trim());
}

module.exports = { speak, speakFile, setVoice, VOICE_CONFIGS };
