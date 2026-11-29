# polished-artifact

UI style skills for AI coding agents. Each skill is one visual style. When the agent builds a web page, an HTML file or an artifact, it follows the style's rules and copies the style's small UI library instead of inventing CSS, so every page looks polished and consistent.

## Styles

| Skill | Look | Default |
|---|---|---|
| [`craft-ui`](skills/craft-ui/SKILL.md) | Warm cream paper, navy ink, one teal accent, hairline borders, uppercase condensed labels, isometric SVG drawings | Yes |

Ask for another style by name (for example "use terminal-ui"). Without a name, the agent uses `craft-ui`.

## Install (Claude Code)

```bash
claude plugin marketplace add quando1910/polished-artifact
claude plugin install polished-artifact@polished-artifact
```

Restart the session after install.
