# polished-artifact

UI style skills for AI coding agents. Each skill is one visual style. When the agent builds a web page, an HTML file or an artifact, it follows the style's rules and copies the style's small UI library instead of inventing CSS, so every page looks polished and consistent.

## Styles

| Skill | Look | Default |
|---|---|---|
| [`craft-ui`](skills/craft-ui/SKILL.md) | Warm cream paper, navy ink, one teal accent, hairline borders, uppercase condensed labels, isometric SVG drawings | Yes |

Ask for another style by name (for example "use terminal-ui"). Without a name, the agent uses `craft-ui`.

## Install (Claude Code)

```bash
claude plugin marketplace add <path-or-git-url-of-this-repo>
claude plugin install polished-artifact@polished-artifact
```

Restart the session after install.

## Repository layout

```
.claude-plugin/
  plugin.json          plugin manifest
  marketplace.json     lets this repo be added as a marketplace
skills/
  craft-ui/
    SKILL.md           rules the agent follows
    tokens.css         colours, fonts, components
    layout.css         page patterns: explorer, landing, docs, dashboard
    craft.js           drawing and page helpers (global `Craft`)
    example.html       reference page built with the library
```

## Add a style

1. Create `skills/<name>-ui/` with a `SKILL.md`, its CSS/JS library and an `example.html`.
2. In the `description`, say the skill is used only when the user names it, so `craft-ui` stays the default.
3. Add a row to the table above.
