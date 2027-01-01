/** Shared by the pages and the browser script, so a command reads the same before and after choosing an agent. */
export const agents = [
  { id: 'claude-code', name: 'Claude Code' },
  { id: 'codex', name: 'Codex' },
  { id: 'cursor', name: 'Cursor' },
  { id: 'gemini-cli', name: 'Gemini CLI' },
  { id: 'github-copilot', name: 'GitHub Copilot' },
  { id: 'opencode', name: 'OpenCode' },
];

/** The public repository the Skills CLI downloads from. */
export const REPO = 'thisMeSandeep/wowskills';
export const ALL = '*';

export const command = (skill: string, agent = '') =>
  `npx skills add ${REPO} --skill ${skill === ALL ? "'*'" : skill}${agent ? ` -a ${agent}` : ''}`;

/** Words of a command, each kept whole when the line wraps, so "--skill" never splits at its dashes. */
export const words = (text: string) => text.split(' ');
