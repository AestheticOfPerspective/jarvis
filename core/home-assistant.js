#!/usr/bin/env node

const https = require('https');
const http = require('http');

const CONFIG = {
  hassUrl: process.env.HASS_URL || 'http://localhost:8123',
  hassToken: process.env.HASS_TOKEN
};

if (!CONFIG.hassToken) {
  console.log('❌ Set HASS_TOKEN for Home Assistant');
  console.log('Get from: Profile → Long-Lived Access Tokens → Create Token');
  process.exit(1);
}

async function hassRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, CONFIG.hassUrl);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Authorization': `Bearer ${CONFIG.hassToken}`,
        'Content-Type': 'application/json'
      }
    };
    
    const req = client.request(options, (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch(e) {
          resolve({ error: 'Parse error', body });
        }
      });
    });
    
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function getStates() {
  const data = await hassRequest('GET', '/api/states');
  return data.filter(s => s.state !== 'unavailable').map(s => ({
    entity: s.entity_id,
    state: s.state,
    name: s.attributes?.friendly_name || s.entity_id
  }));
}

async function callService(domain, service, data = {}) {
  return hassRequest('POST', `/api/services/${domain}/${service}`, data);
}

async function getLights() {
  const states = await getStates();
  return states.filter(s => s.entity.startsWith('light.'));
}

async function getSwitches() {
  const states = await getStates();
  return states.filter(s => s.entity.startsWith('switch.'));
}

async function getSensors() {
  const states = await getStates();
  return states.filter(s => s.entity.startsWith('sensor.'));
}

async function toggleLight(entityId, state) {
  return callService('light', state ? 'turn_on' : 'turn_off', { entity_id: entityId });
}

async function setClimate(entityId, temp) {
  return callService('climate', 'set_temperature', { entity_id: entityId, temperature: temp });
}

module.exports = {
  CONFIG,
  getStates,
  getLights,
  getSwitches,
  getSensors,
  toggleLight,
  setClimate,
  hassRequest
};

if (require.main === module) {
  (async () => {
    console.log('🏠 JARVIS Home Assistant Bridge');
    console.log('URL:', CONFIG.hassUrl);
    
    try {
      const lights = await getLights();
      console.log(`\nFound ${lights.length} lights:`);
      lights.forEach(l => console.log(`  ${l.name}: ${l.state}`));
      
      const switches = await getSwitches();
      console.log(`\nFound ${switches.length} switches:`);
      switches.forEach(s => console.log(`  ${s.name}: ${s.state}`));
    } catch(e) {
      console.log('❌ Error:', e.message);
    }
  })();
}
