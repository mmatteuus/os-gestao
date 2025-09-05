const fetch = require('node-fetch');

const DEFAULT_URLS = (process.env.FUNCTION_URLS || 'http://localhost:8888/.netlify/functions/products,http://localhost:8888/.netlify/functions/services').split(',');

describe('Netlify Functions HTTP smoke tests', () => {
  for (const url of DEFAULT_URLS) {
    test(`GET ${url}`, async () => {
      const res = await fetch(url, { method: 'GET' });
      const text = await res.text();
      expect(res.status).toBeLessThan(400);
      // optional: expect JSON
      // expect(() => JSON.parse(text)).not.toThrow();
    });
  }
});
