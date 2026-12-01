# Glowline theme

The Glowline look for the Claude desktop app: pure black, spectrum-rimmed bubbles with a comet,
and a comet across the top while Claude works.

## Set it up on another computer

1. Clone it to the same place:

   ```bash
   git clone https://github.com/joshrod209/glowline-theme.git ~/Developer/glowline-theme
   ```

2. Add this to `~/.claude/settings.json` (merge it into an existing `env` block if there is one):

   ```json
   "env": { "CLAUDE_CODE_PLUGIN_DIRS": "~/Developer/glowline-theme" }
   ```

3. Start a new Code session in the Claude desktop app.

To get later changes, run `git pull` in `~/Developer/glowline-theme`.
