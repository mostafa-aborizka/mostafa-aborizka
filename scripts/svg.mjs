const MONO_FONT = "'Courier New', Consolas, 'Liberation Mono', monospace";
const SANS_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const HEATMAP_LEVELS = ['#181f2a', '#0e4429', '#006d32', '#26a641', '#39d353'];

/**
 * Escape XML/SVG special characters.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function renderAvatarFallback() {
  return [
    '  <rect x="714" y="30" width="92" height="102" fill="#232e42" />',
    '  <rect x="742" y="48" width="36" height="36" fill="#d9a074" />',
    '  <rect x="742" y="44" width="36" height="10" fill="#1e222b" />',
    '  <rect x="748" y="60" width="10" height="8" fill="#161b22" />',
    '  <rect x="762" y="60" width="10" height="8" fill="#161b22" />',
    '  <rect x="758" y="63" width="4" height="2" fill="#161b22" />',
    '  <rect x="730" y="90" width="60" height="42" fill="#4a5568" />',
  ].join('\n');
}

export function renderAboutCard(about, avatarDataUri = null) {
  const avatarBlock = avatarDataUri
    ? [
        '  <defs>',
        '    <clipPath id="avatarClip">',
        '      <rect x="714" y="30" width="92" height="102" rx="2" />',
        '    </clipPath>',
        '  </defs>',
        `  <image x="714" y="30" width="92" height="102" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)" href="${escapeXml(avatarDataUri)}" />`,
      ].join('\n')
    : renderAvatarFallback();

  return [
    '<svg viewBox="0 0 840 164" width="840" height="164" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="About Mostafa Aborizka">',
    '  <rect x="1" y="1" width="838" height="162" rx="10" fill="#11161f" stroke="#242d3b" stroke-width="1.5" />',
    `  <text x="26" y="34" font-family="${MONO_FONT}" font-size="13" font-weight="700" letter-spacing="2" fill="#3fb950">&gt; ABOUT</text>`,
    `  <text x="26" y="66" font-family="${SANS_FONT}" font-size="24" font-weight="800" fill="#f0f6fc">${escapeXml(about.name)}</text>`,
    `  <text x="26" y="93" font-family="${MONO_FONT}" font-size="12.5" fill="#c9d1d9">${escapeXml(about.headline)}</text>`,
    `  <text x="26" y="113" font-family="${MONO_FONT}" font-size="12.5" fill="#9da7b3">${escapeXml(about.bio)}</text>`,
    `  <text x="26" y="142" font-family="${MONO_FONT}" font-size="11.5" fill="#58a6ff">${escapeXml(about.status)}</text>`,
    `  <text x="310" y="142" font-family="${MONO_FONT}" font-size="11.5" fill="#6e7681">·  ${escapeXml(about.meta)}</text>`,
    '  <rect x="708" y="24" width="104" height="114" rx="4" fill="#1b2333" stroke="#e6edf3" stroke-width="2.5" />',
    avatarBlock,
    '</svg>',
    '',
  ].join('\n');
}

export function renderStackCard(pillars) {
  const cols = pillars.slice(0, 4);
  const colWidth = 210;
  const dividers = [1, 2, 3]
    .map(
      (i) =>
        `  <line x1="${i * colWidth}" y1="20" x2="${i * colWidth}" y2="104" stroke="#212835" stroke-width="1" />`
    )
    .join('\n');

  const blocks = cols
    .map((pillar, index) => {
      const x = index * colWidth + 22;
      return [
        `  <text x="${x}" y="34" font-family="${MONO_FONT}" font-size="11" font-weight="700" fill="${escapeXml(pillar.color)}">${escapeXml(pillar.tag)}</text>`,
        `  <text x="${x}" y="60" font-family="${SANS_FONT}" font-size="16" font-weight="700" fill="#f0f6fc">${escapeXml(pillar.title)}</text>`,
        `  <text x="${x}" y="82" font-family="${MONO_FONT}" font-size="11" fill="#8b949e">${escapeXml(pillar.line1)}</text>`,
        `  <text x="${x}" y="99" font-family="${MONO_FONT}" font-size="11" fill="#8b949e">${escapeXml(pillar.line2)}</text>`,
      ].join('\n');
    })
    .join('\n');

  return [
    '<svg viewBox="0 0 840 124" width="840" height="124" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Backend Strengths and Stack">',
    '  <rect x="1" y="1" width="838" height="122" rx="10" fill="#11161f" stroke="#242d3b" stroke-width="1.5" />',
    dividers,
    blocks,
    '</svg>',
    '',
  ].join('\n');
}

function renderSprite(kind) {
  if (kind === 'clinic') {
    return [
      '  <rect x="16" y="18" width="68" height="68" rx="6" fill="#0d242c" stroke="#1b5466" stroke-width="1.5" />',
      '  <rect x="42" y="28" width="16" height="48" fill="#39c5cf" />',
      '  <rect x="26" y="44" width="48" height="16" fill="#39c5cf" />',
      '  <rect x="46" y="34" width="8" height="36" fill="#7ce3eb" />',
      '  <rect x="32" y="48" width="36" height="8" fill="#7ce3eb" />',
      '  <rect x="46" y="48" width="8" height="8" fill="#ffffff" />',
    ].join('\n');
  }

  return [
    '  <rect x="16" y="18" width="68" height="68" rx="6" fill="#2c240d" stroke="#5c4a14" stroke-width="1.5" />',
    '  <rect x="30" y="30" width="40" height="44" fill="#d4a017" />',
    '  <rect x="36" y="36" width="28" height="32" fill="#f6c945" />',
    '  <rect x="46" y="42" width="8" height="20" fill="#2c240d" />',
    '  <rect x="42" y="46" width="16" height="4" fill="#2c240d" />',
    '  <rect x="42" y="54" width="16" height="4" fill="#2c240d" />',
    '  <rect x="26" y="40" width="4" height="8" fill="#ffe484" />',
    '  <rect x="70" y="40" width="4" height="8" fill="#ffe484" />',
  ].join('\n');
}

export function renderProjectCard(project) {
  const highlights = (project.highlights || []).slice(0, 3);
  const highlightLines = highlights
    .map(
      (line, idx) =>
        `  <text x="18" y="${110 + idx * 20}" font-family="${MONO_FONT}" font-size="11.5" fill="#c9d1d9">▸ ${escapeXml(line)}</text>`
    )
    .join('\n');

  return [
    `<svg viewBox="0 0 410 218" width="410" height="218" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(project.title)}">`,
    '  <rect x="1" y="1" width="408" height="216" rx="10" fill="#11161f" stroke="#242d3b" stroke-width="1.5" />',
    renderSprite(project.sprite),
    `  <text x="98" y="38" font-family="${SANS_FONT}" font-size="15.5" font-weight="800" fill="#f0f6fc">${escapeXml(project.title)}</text>`,
    '  <rect x="322" y="23" width="72" height="20" rx="10" fill="#122d1e" stroke="#2ea043" stroke-width="1" />',
    '  <circle cx="334" cy="33" r="3" fill="#3fb950" />',
    `  <text x="342" y="37" font-family="${MONO_FONT}" font-size="10" font-weight="700" fill="#3fb950">${escapeXml(project.badge || 'LIVE API')}</text>`,
    `  <text x="98" y="57" font-family="${MONO_FONT}" font-size="11" fill="#8b949e">${escapeXml(project.subtitle)}</text>`,
    `  <text x="98" y="75" font-family="${MONO_FONT}" font-size="10.5" fill="${escapeXml(project.statusColor || '#3fb950')}">${escapeXml(project.statusLine)}</text>`,
    highlightLines,
    '  <line x1="16" y1="170" x2="394" y2="170" stroke="#1e2633" stroke-width="1" />',
    `  <text x="18" y="196" font-family="${MONO_FONT}" font-size="11" fill="${escapeXml(project.stackColor || '#58a6ff')}">${escapeXml(project.stack)}</text>`,
    '</svg>',
    '',
  ].join('\n');
}

export function renderActivityCard(activity) {
  const totalWeeks = 26;
  const rawWeeks = Array.isArray(activity?.weeks) ? activity.weeks : [];
  const padded = [];
  const padCount = Math.max(0, totalWeeks - rawWeeks.length);
  for (let i = 0; i < padCount; i += 1) {
    padded.push([0, 0, 0, 0, 0, 0, 0]);
  }
  for (const w of rawWeeks.slice(-totalWeeks)) {
    const col = Array.isArray(w) ? w : [];
    padded.push(Array.from({ length: 7 }, (_, d) => Math.max(0, Math.min(4, Number(col[d] ?? 0)))));
  }

  const cells = [];
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < totalWeeks; col += 1) {
      const level = padded[col][row];
      const fill = HEATMAP_LEVELS[level] || HEATMAP_LEVELS[0];
      cells.push(
        `    <rect data-cell="1" x="${col * 21}" y="${row * 15}" width="14" height="11" rx="2" fill="${fill}" />`
      );
    }
  }

  const totalNum = Number(activity?.totalContributions ?? 0);
  const totalText = Number.isFinite(totalNum) && totalNum > 0 ? String(totalNum) : '—';
  const bestStreak = Number(activity?.bestStreak ?? 0);
  const streakText = Number.isFinite(bestStreak) && bestStreak > 0
    ? `${bestStreak} ${bestStreak === 1 ? 'day' : 'days'}`
    : '—';
  const shippedText = String(activity?.shippedLabel || '2 Live');

  return [
    '<svg viewBox="0 0 840 176" width="840" height="176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GitHub Contribution Activity">',
    '  <rect x="1" y="1" width="838" height="174" rx="10" fill="#11161f" stroke="#242d3b" stroke-width="1.5" />',
    `  <text x="26" y="34" font-family="${MONO_FONT}" font-size="13" font-weight="700" letter-spacing="2" fill="#3fb950">&gt; ACTIVITY</text>`,
    `  <text x="814" y="34" text-anchor="end" font-family="${MONO_FONT}" font-size="10.5" fill="#6e7681">auto-synced via GitHub Actions</text>`,
    '  <g transform="translate(26, 52)">',
    cells.join('\n'),
    '  </g>',
    '  <line x1="590" y1="48" x2="590" y2="152" stroke="#212835" stroke-width="1" />',
    `  <text x="616" y="66" font-family="${MONO_FONT}" font-size="10.5" letter-spacing="1.5" fill="#8b949e">CONTRIBUTIONS (1Y)</text>`,
    `  <text x="616" y="90" font-family="${SANS_FONT}" font-size="22" font-weight="800" fill="#f0f6fc">${escapeXml(totalText)}</text>`,
    `  <text x="616" y="118" font-family="${MONO_FONT}" font-size="10.5" letter-spacing="1.5" fill="#8b949e">BEST STREAK</text>`,
    `  <text x="616" y="142" font-family="${SANS_FONT}" font-size="20" font-weight="800" fill="#3fb950">${escapeXml(streakText)}</text>`,
    `  <text x="730" y="118" font-family="${MONO_FONT}" font-size="10.5" letter-spacing="1.5" fill="#8b949e">SHIPPED</text>`,
    `  <text x="730" y="142" font-family="${SANS_FONT}" font-size="20" font-weight="800" fill="#58a6ff">${escapeXml(shippedText)}</text>`,
    '</svg>',
    '',
  ].join('\n');
}

export function renderSectionHeading(title) {
  const text = `> ${title}`;
  const lineStart = Math.min(420, Math.max(150, text.length * 10 + 20));
  return [
    `<svg viewBox="0 0 840 28" width="840" height="28" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">`,
    `  <text x="2" y="19" font-family="${MONO_FONT}" font-size="13.5" font-weight="700" letter-spacing="2" fill="#3fb950">${escapeXml(text)}</text>`,
    `  <line x1="${lineStart}" y1="15" x2="838" y2="15" stroke="#242d3b" stroke-width="1.5" stroke-dasharray="4 4" />`,
    '</svg>',
    '',
  ].join('\n');
}

export function renderPillButton({
  label,
  color = '#c9d1d9',
  borderColor = '#242d3b',
  width,
}) {
  const computedWidth =
    typeof width === 'number' && width > 0
      ? width
      : Math.max(118, Math.round(String(label).length * 8.4 + 34));

  return [
    `<svg viewBox="0 0 ${computedWidth} 36" width="${computedWidth}" height="36" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(label)}">`,
    `  <rect x="1" y="1" width="${computedWidth - 2}" height="34" rx="8" fill="#11161f" stroke="${escapeXml(borderColor)}" stroke-width="1.5" />`,
    `  <text x="${computedWidth / 2}" y="22" text-anchor="middle" font-family="${MONO_FONT}" font-size="12" font-weight="600" fill="${escapeXml(color)}">${escapeXml(label)}</text>`,
    '</svg>',
    '',
  ].join('\n');
}
