import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateAll } from '../scripts/generate.mjs';

const expectedAssets = [
  'about.svg',
  'stack.svg',
  'heading-projects.svg',
  'project-wallet.svg',
  'project-clinic.svg',
  'btn-repo.svg',
  'btn-swagger.svg',
  'activity.svg',
  'heading-connect.svg',
  'btn-linkedin.svg',
  'btn-github.svg',
  'btn-email.svg',
];

test('generateAll writes all 12 SVGs and README.md deterministically with identical bytes across runs', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-gen-'));
  try {
    fs.copyFileSync(
      new URL('../profile.config.json', import.meta.url),
      path.join(tmpDir, 'profile.config.json')
    );

    const offlineFetch = async () => {
      throw new Error('offline');
    };

    const run1 = await generateAll({
      rootDir: tmpDir,
      token: '',
      fetchFn: offlineFetch,
    });
    assert.equal(run1.isLive, false);
    assert.equal(run1.writtenFiles.length, expectedAssets.length + 1);

    const snapshot1 = new Map();
    for (const file of expectedAssets) {
      const full = path.join(tmpDir, 'assets', file);
      assert.ok(fs.existsSync(full), `Missing asset ${file}`);
      const content = fs.readFileSync(full, 'utf8');
      assert.ok(content.startsWith('<svg '), `${file} must start with <svg`);
      assert.ok(content.trimEnd().endsWith('</svg>'), `${file} must end with </svg>`);
      snapshot1.set(file, content);
    }
    const readme1 = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
    assert.ok(readme1.includes("Hey 👨‍💻 I'm Mostafa Aborizka"));

    await generateAll({
      rootDir: tmpDir,
      token: '',
      fetchFn: offlineFetch,
    });

    for (const file of expectedAssets) {
      const content2 = fs.readFileSync(path.join(tmpDir, 'assets', file), 'utf8');
      assert.equal(content2, snapshot1.get(file), `${file} must be byte-identical across runs`);
    }
    const readme2 = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
    assert.equal(readme2, readme1, 'README.md must be byte-identical across runs');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('generateAll is deterministic in live GraphQL + avatar mode and surfaces warnings', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile-gen-live-'));
  try {
    fs.copyFileSync(
      new URL('../profile.config.json', import.meta.url),
      path.join(tmpDir, 'profile.config.json')
    );

    const fakePng = new Uint8Array([137, 80, 78, 71]);
    const liveFetch = async (url) => {
      if (String(url).includes('graphql')) {
        return {
          ok: true,
          json: async () => ({
            data: {
              user: {
                contributionsCollection: {
                  contributionCalendar: {
                    totalContributions: 180,
                    weeks: [
                      {
                        contributionDays: [
                          { contributionCount: 3 },
                          { contributionCount: 5 },
                          { contributionCount: 2 },
                          { contributionCount: 0 },
                          { contributionCount: 1 },
                          { contributionCount: 0 },
                          { contributionCount: 0 },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          }),
        };
      }
      return {
        ok: true,
        headers: new Headers({ 'content-type': 'image/png' }),
        arrayBuffer: async () => fakePng.buffer,
      };
    };

    const run1 = await generateAll({ rootDir: tmpDir, token: 'live-tok', fetchFn: liveFetch });
    assert.equal(run1.isLive, true);
    assert.equal(run1.avatarIsLive, true);
    assert.deepEqual(run1.warnings, []);
    const about1 = fs.readFileSync(path.join(tmpDir, 'assets/about.svg'), 'utf8');
    const act1 = fs.readFileSync(path.join(tmpDir, 'assets/activity.svg'), 'utf8');

    await generateAll({ rootDir: tmpDir, token: 'live-tok', fetchFn: liveFetch });
    assert.equal(fs.readFileSync(path.join(tmpDir, 'assets/about.svg'), 'utf8'), about1);
    assert.equal(fs.readFileSync(path.join(tmpDir, 'assets/activity.svg'), 'utf8'), act1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
