#!/usr/bin/env node
const fetch = require('node-fetch');
const argv = require('yargs/yargs')(process.argv.slice(2)).argv;

async function testUrl(url) {
  try {
    const res = await fetch(url, { method: 'GET' });
    const text = await res.text();
    console.log(`URL: ${url} -> ${res.status}`);
    return { url, status: res.status, body: text };
  } catch (err) {
    console.error(`URL: ${url} -> ERROR`, err.message);
    return { url, error: err.message };
  }
}

async function main() {
  const urls = (argv.urls || '').split(',').filter(Boolean);
  if (!urls.length) {
    console.error('No URLs provided. Use --urls "http://.../fn1,http://.../fn2"');
    process.exit(2);
  }
  const results = [];
  for (const u of urls) {
    const r = await testUrl(u.trim());
    results.push(r);
  }
  const failed = results.filter(r => r.status && r.status >= 400 || r.error);
  if (failed.length) {
    console.error('Some tests failed');
    process.exit(1);
  }
  console.log('All tests passed');
}

main();
