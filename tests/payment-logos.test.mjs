import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const assets = ['Stripe', 'Klarna'];
const root = 'dist';
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('betalingslogoene står ved bestilling og i undersidenes bunntekst', () => {
  for (const [page, before, after] of [
    ['index.html', /class="hero-actions"/, /class="stats"/],
    ['priser.html', /class="notice"/, /aria-label="Slik fungerer betaling og levering"/],
    ['booking.html', /BOOKING_PRIVACY_NOTICE/, /<form id="bookingForm"/],
  ]) {
    const html = read(page);
    const first = html.indexOf('payment-logos');
    // Astro may inline scoped CSS before the document markup.
    const anchor = html.search(before);
    const end = html.search(after);
    assert.ok(first >= 0 && anchor >= 0 && end > anchor, page);
    const block = html.slice(anchor, end);
    for (const brand of assets) assert.ok(block.includes(`src="/assets/payment/${brand.toLowerCase()}.svg" alt="${brand}"`), page);
    assert.match(block, /Klarna via Stripe når alternativet vises/);
  }
  const pages = fs.readdirSync(root, { recursive: true }).filter((name) => name.endsWith('.html') && name !== 'index.html');
  assert.equal(pages.length, 14);
  for (const name of pages) {
    const footer = read(name).match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer, name);
    assert.match(footer, /\bpayment-logos compact\b/);
    assert.match(footer, /Klarna når tilgjengelig/);
    for (const brand of assets) assert.ok(footer.includes(`alt="${brand}"`), name);
  }
  for (const brand of assets) assert.match(read(`assets/payment/${brand.toLowerCase()}.svg`), /<svg\b/);
});
