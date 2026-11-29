# Claude Code Instructions

Follow the workspace rules and tool workflow defined in `AGENTS.md` and `docs/AI_AGENT_TOOLING.md`.

## Quick Bootstrap
If either Graphify or RTK is unavailable in your session, run:
```bash
bash scripts/setup-ai-tools.sh
```
Verify status anytime with:
```bash
bash scripts/setup-ai-tools.sh --verify-only
```

## Session Workflow
1. **Graphify (`graphify-out/GRAPH_REPORT.md` & `.mcp.json` `graphify`)**:
   - Consult `graphify-out/GRAPH_REPORT.md` or the `graphify` MCP tools before running recursive file searches.
   - Refresh AST graph after structural edits via `graphify extract . --code-only`.
2. **RTK (`rtk`)**:
   - Prefix verbose shell commands with `rtk` to minimize context-window pollution from raw terminal logs.
