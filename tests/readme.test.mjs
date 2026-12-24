import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { renderReadme } from '../scripts/readme.mjs';

const config = JSON.parse(
  fs.readFileSync(new URL('../profile.config.json', import.meta.url), 'utf8')
);

test('renderReadme includes greeting, hero GIF, About card without link bar, Stack card, two flagship projects, Activity, and Connect pills', () => {
  const md = renderReadme(config);

  assert.ok(md.includes("Hey 👨‍💻 I'm Mostafa Aborizka"));
  assert.ok(
    md.includes(
      'https://i.pinimg.com/originals/42/b4/22/42b4229a9ec3145edaa895b2415dd720.gif'
    )
  );
  assert.ok(md.includes('assets/about.svg'));
  assert.ok(md.includes('assets/stack.svg'));
  assert.ok(md.includes('assets/heading-projects.svg'));
  assert.ok(md.includes('assets/project-wallet.svg'));
  assert.ok(md.includes('assets/project-clinic.svg'));
  assert.ok(md.includes('assets/btn-repo.svg'));
  assert.ok(md.includes('assets/btn-swagger.svg'));
  assert.ok(md.includes('https://github.com/mostafa-aborizka/wallet-ledger-api'));
  assert.ok(md.includes('https://wallet-ledger-4aaf4.containers.snapdeploy.app/docs'));
  assert.ok(md.includes('https://github.com/mostafa-aborizka/ClinicAppointmentSystem'));
  assert.ok(md.includes('https://clinicappointmentsystem-4aaf4.containers.snapdeploy.app/api-docs'));
  assert.ok(md.includes('assets/activity.svg'));
  assert.ok(md.includes('assets/heading-connect.svg'));
  assert.ok(md.includes('assets/btn-linkedin.svg'));
  assert.ok(md.includes('assets/btn-github.svg'));
  assert.ok(md.includes('assets/btn-email.svg'));
  assert.ok(md.includes('https://www.linkedin.com/in/mostafa-aborizka/'));
  assert.ok(md.includes('mailto:mostafaaborizka1@gmail.com'));

  // Ensure no link bar sits directly between about.svg and stack.svg
  const aboutIdx = md.indexOf('assets/about.svg');
  const stackIdx = md.indexOf('assets/stack.svg');
  const betweenAboutAndStack = md.slice(aboutIdx, stackIdx);
  assert.ok(!betweenAboutAndStack.includes('linkedin.com'));
  assert.ok(!betweenAboutAndStack.includes('snapdeploy.app'));
});

test('renderReadme excludes TaskManager and any GitHub-stripped style or script tags', () => {
  const md = renderReadme(config);
  assert.ok(!md.toLowerCase().includes('taskmanager'));
  assert.ok(!md.toLowerCase().includes('<style'));
  assert.ok(!md.toLowerCase().includes('<script'));
});

test('renderReadme escapes HTML special characters in config text and URLs', () => {
  const dirtyConfig = structuredClone(config);
  dirtyConfig.greeting = 'Hey <dev> & "friends"';
  dirtyConfig.projects[0].title = 'Wallet & "Ledger"';
  dirtyConfig.projects[0].repoUrl = 'https://example.com/?a=1&b=2';

  const md = renderReadme(dirtyConfig);
  assert.ok(md.includes('Hey &lt;dev&gt; &amp; &quot;friends&quot;'));
  assert.ok(md.includes('alt="Wallet &amp; &quot;Ledger&quot;"'));
  assert.ok(md.includes('href="https://example.com/?a=1&amp;b=2"'));
});
