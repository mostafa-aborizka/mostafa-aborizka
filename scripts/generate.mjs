import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchGitHubActivity } from './github.mjs';
import {
  renderAboutCard,
  renderStackCard,
  renderProjectCard,
  renderActivityCard,
  renderSectionHeading,
  renderPillButton,
} from './svg.mjs';
import { renderReadme } from './readme.mjs';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Generate all SVG assets and README.md deterministically into `rootDir`.
 */
export async function generateAll({
  rootDir = DEFAULT_ROOT,
  token = process.env.GITHUB_TOKEN || '',
  fetchFn = fetch,
} = {}) {
  const configPath = path.join(rootDir, 'profile.config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  const activity = await fetchGitHubActivity({
    username: config.username,
    token,
    fallback: config.activityFallback,
    fetchFn,
  });

  const assetsDir = path.join(rootDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  const outputs = new Map([
    ['assets/about.svg', renderAboutCard(config.about, activity.avatarDataUri)],
    ['assets/stack.svg', renderStackCard(config.pillars)],
    ['assets/heading-projects.svg', renderSectionHeading('FEATURED SYSTEMS')],
    ['assets/heading-connect.svg', renderSectionHeading('CONNECT WITH ME')],
    ['assets/activity.svg', renderActivityCard(activity)],
    [
      'assets/btn-repo.svg',
      renderPillButton({
        label: '↗ Source Code',
        color: '#c9d1d9',
        borderColor: '#242d3b',
        width: 146,
      }),
    ],
    [
      'assets/btn-swagger.svg',
      renderPillButton({
        label: '● Live Swagger Docs',
        color: '#3fb950',
        borderColor: '#2ea043',
        width: 186,
      }),
    ],
  ]);

  for (const project of config.projects) {
    outputs.set(`assets/project-${project.id}.svg`, renderProjectCard(project));
  }

  for (const item of config.connect) {
    outputs.set(
      `assets/btn-${item.id}.svg`,
      renderPillButton({
        label: item.label,
        color: item.color,
        borderColor: item.borderColor,
      })
    );
  }

  outputs.set('README.md', renderReadme(config));

  const writtenFiles = [];
  for (const [relPath, content] of outputs) {
    const absPath = path.join(rootDir, relPath);
    fs.writeFileSync(absPath, content, 'utf8');
    writtenFiles.push(relPath);
  }

  return {
    writtenFiles,
    isLive: activity.isLive,
    avatarIsLive: activity.avatarIsLive,
    warnings: activity.warnings,
  };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  generateAll()
    .then(({ writtenFiles, isLive, avatarIsLive, warnings }) => {
      for (const warning of warnings) {
        console.warn(`[warn] ${warning}`);
      }
      console.log(
        `Generated ${writtenFiles.length} files (activity: ${isLive ? 'live GitHub API' : 'fallback'}, avatar: ${avatarIsLive ? 'live' : 'fallback'}).`
      );
    })
    .catch((err) => {
      console.error('Failed to generate profile assets:', err);
      process.exitCode = 1;
    });
}
