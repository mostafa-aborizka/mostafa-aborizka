import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  escapeXml,
  renderAboutCard,
  renderStackCard,
  renderProjectCard,
  renderActivityCard,
  renderSectionHeading,
  renderPillButton,
} from '../scripts/svg.mjs';

const config = JSON.parse(
  fs.readFileSync(new URL('../profile.config.json', import.meta.url), 'utf8')
);

test('escapeXml escapes all XML special characters', () => {
  assert.equal(
    escapeXml(`A & B <tag attr="1" alt='2'>`),
    'A &amp; B &lt;tag attr=&quot;1&quot; alt=&apos;2&apos;&gt;'
  );
});

test('renderAboutCard renders escaped copy, embeds real avatar when provided, and falls back to silhouette when null', () => {
  const withAvatar = renderAboutCard(config.about, 'data:image/png;base64,AAAA');
  assert.ok(withAvatar.startsWith('<svg '));
  assert.ok(withAvatar.includes('&gt; ABOUT'));
  assert.ok(withAvatar.includes('PostgreSQL &amp; Redis'));
  assert.ok(withAvatar.includes('href="data:image/png;base64,AAAA"'));
  assert.ok(!withAvatar.includes('GH AVATAR'));

  const withoutAvatar = renderAboutCard(config.about, null);
  assert.ok(withoutAvatar.includes('&gt; ABOUT'));
  assert.ok(!withoutAvatar.includes('<image '));
  assert.ok(withoutAvatar.includes('#d9a074'));
});

test('renderStackCard renders all four backend strength pillars with escaped labels', () => {
  const svg = renderStackCard(config.pillars);
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes('01 // RUNTIME'));
  assert.ok(svg.includes('02 // DATA &amp; LOCKS'));
  assert.ok(svg.includes('03 // ASYNC &amp; AUTH'));
  assert.ok(svg.includes('04 // OPS &amp; QA'));
  assert.ok(svg.includes('Node &amp; NestJS'));
  assert.ok(svg.includes('PostgreSQL'));
  assert.ok(svg.includes('Redis &amp; BullMQ'));
  assert.ok(svg.includes('Docker &amp; CI'));
});

test('renderProjectCard renders vault and clinic pixel sprites, LIVE API badge, and all 3 highlights', () => {
  const walletSvg = renderProjectCard(config.projects[0]);
  assert.ok(walletSvg.includes('wallet-ledger-api'));
  assert.ok(walletSvg.includes('LIVE API'));
  assert.ok(walletSvg.includes('#d4a017'));
  assert.ok(walletSvg.includes('Atomic Stripe-style Idempotency-Key'));

  const clinicSvg = renderProjectCard(config.projects[1]);
  assert.ok(clinicSvg.includes('ClinicAppointmentSystem'));
  assert.ok(clinicSvg.includes('LIVE API'));
  assert.ok(clinicSvg.includes('#39c5cf'));
  assert.ok(clinicSvg.includes('Partial unique index blocks double-booking'));
});

test('renderActivityCard renders 26x7 heatmap cells and never shows 0 days or CURRENT STREAK', () => {
  const activeSvg = renderActivityCard({
    totalContributions: 142,
    bestStreak: 6,
    shippedLabel: '2 Live',
    weeks: config.activityFallback.weeks,
    isLive: true,
  });

  const cellMatches = activeSvg.match(/data-cell="1"/g) || [];
  assert.equal(cellMatches.length, 26 * 7);
  assert.ok(activeSvg.includes('142'));
  assert.ok(activeSvg.includes('6 days'));
  assert.ok(activeSvg.includes('2 Live'));
  assert.ok(!activeSvg.includes('CURRENT STREAK'));

  const zeroStreakSvg = renderActivityCard({
    totalContributions: 0,
    bestStreak: 0,
    shippedLabel: '2 Live',
    weeks: [],
    isLive: true,
  });
  assert.ok(!zeroStreakSvg.includes('0 days'));
  assert.ok(zeroStreakSvg.includes('—'));
});

test('renderSectionHeading and renderPillButton produce deterministic escaped SVGs', () => {
  const h1 = renderSectionHeading('FEATURED SYSTEMS');
  const h2 = renderSectionHeading('FEATURED SYSTEMS');
  assert.equal(h1, h2);
  assert.ok(h1.includes('&gt; FEATURED SYSTEMS'));

  const p1 = renderPillButton({
    label: '✉ mostafaaborizka1@gmail.com',
    color: '#3fb950',
    borderColor: '#242d3b',
  });
  const p2 = renderPillButton({
    label: '✉ mostafaaborizka1@gmail.com',
    color: '#3fb950',
    borderColor: '#242d3b',
  });
  assert.equal(p1, p2);
  assert.ok(p1.startsWith('<svg '));
  assert.ok(p1.includes('mostafaaborizka1@gmail.com'));
});

test('renderAboutCard uses tspan so status and meta never overlap and renderProjectCard keeps title/pill spacing clear', () => {
  const aboutSvg = renderAboutCard(config.about, null);
  assert.ok(aboutSvg.includes('<tspan '));
  assert.ok(!aboutSvg.includes('x="310"'));

  const clinicSvg = renderProjectCard(config.projects[1]);
  assert.ok(clinicSvg.includes('font-size="14.5"'));
  assert.ok(clinicSvg.includes('width="80"'));
});

test('renderActivityCard handles singular 1 day, negative numbers, NaN, and XML special chars cleanly', () => {
  const oneDay = renderActivityCard({
    totalContributions: 1,
    bestStreak: 1,
    shippedLabel: '2 & Live',
    weeks: [],
    isLive: true,
  });
  assert.ok(oneDay.includes('1 day'));
  assert.ok(!oneDay.includes('1 days'));
  assert.ok(oneDay.includes('2 &amp; Live'));

  const badNums = renderActivityCard({
    totalContributions: Number.NaN,
    bestStreak: -3,
    shippedLabel: '2 Live',
    weeks: [],
    isLive: true,
  });
  assert.ok(!badNums.includes('NaN'));
  assert.ok(!badNums.includes('-3'));
});
