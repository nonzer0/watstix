// Gives omp the beads context that `bd setup claude|codex` installs as JSON
// hooks, which omp does not run: `bd prime` output is injected before the first
// turn of a session and again after compaction or /clear wipes it.
import type { ExtensionAPI } from '@oh-my-pi/pi-coding-agent';

export default function beadsPrime(pi: ExtensionAPI): void {
  let primed = false;
  const reprime = () => {
    primed = false;
  };

  pi.on('session_start', reprime);
  pi.on('session_switch', reprime);
  pi.on('session_compact', reprime);
  pi.on('session_clear', reprime);

  pi.on('before_agent_start', async (_event, ctx) => {
    // Subagents get the AGENTS.md beads rules through CLAUDE.md; the full
    // prime (~6 KB) per helper is not worth it.
    if (primed || ctx.agent.kind === 'sub') return;
    primed = true;

    const result = await pi.exec('bd', ['prime'], { cwd: ctx.cwd });
    const content = result.stdout.trim();
    // Outside a beads workspace `bd prime` prints nothing.
    if (result.code !== 0 || !content) return;

    return {
      message: {
        customType: 'beads-prime',
        content,
        display: false,
      },
    };
  });
}
