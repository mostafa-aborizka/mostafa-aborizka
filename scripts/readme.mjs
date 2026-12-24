/**
 * Render GitHub-safe README.md from profile.config.json.
 * @param {object} config
 * @returns {string}
 */
export function renderReadme(config) {
  const projectCells = config.projects
    .map(
      (project) => [
        '      <td align="center" valign="top" width="50%">',
        `        <a href="${project.repoUrl}">`,
        `          <img src="./assets/project-${project.id}.svg" alt="${project.title}" width="405" />`,
        '        </a>',
        '        <br />',
        `        <a href="${project.repoUrl}"><img src="./assets/btn-repo.svg" alt="${project.title} source code" height="32" /></a>&nbsp;&nbsp;<a href="${project.liveDocsUrl}"><img src="./assets/btn-swagger.svg" alt="${project.title} live Swagger docs" height="32" /></a>`,
        '      </td>',
      ].join('\n')
    )
    .join('\n');

  const connectButtons = config.connect
    .map(
      (item) =>
        `  <a href="${item.url}"><img src="./assets/btn-${item.id}.svg" alt="${item.label}" height="36" /></a>`
    )
    .join('&nbsp;&nbsp;\n');

  return [
    `<h1 align="center">${config.greeting}</h1>`,
    '',
    '<p align="center">',
    `  <img src="${config.heroGifUrl}" alt="${config.about.name} coding banner" width="840" />`,
    '</p>',
    '',
    '<p align="center">',
    `  <img src="./assets/about.svg" alt="About ${config.about.name}" width="840" />`,
    '</p>',
    '',
    '<p align="center">',
    '  <img src="./assets/stack.svg" alt="Backend Strengths and Stack" width="840" />',
    '</p>',
    '',
    '<p align="center">',
    '  <img src="./assets/heading-projects.svg" alt="Featured Systems" width="840" />',
    '</p>',
    '',
    '<div align="center">',
    '  <table>',
    '    <tr>',
    projectCells,
    '    </tr>',
    '  </table>',
    '</div>',
    '',
    '<p align="center">',
    '  <img src="./assets/activity.svg" alt="GitHub Contribution Activity" width="840" />',
    '</p>',
    '',
    '<p align="center">',
    '  <img src="./assets/heading-connect.svg" alt="Connect with Me" width="840" />',
    '</p>',
    '',
    '<p align="center">',
    connectButtons,
    '</p>',
    '',
  ].join('\n');
}
