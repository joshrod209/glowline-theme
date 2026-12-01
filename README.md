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

## Install as a plugin (works in cloud sessions too)

At the prompt of a terminal session:

```
/plugin install glowline-theme --marketplace joshrod209/glowline-theme
```

To turn it on for every session in a project, local or cloud, add this to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "glowline": { "source": { "source": "github", "repo": "joshrod209/glowline-theme" } }
  },
  "enabledPlugins": { "glowline-theme@glowline": true }
}
```

This repository is private, so it installs only where GitHub access to it is set up.
