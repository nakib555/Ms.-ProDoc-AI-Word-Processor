# GitHub Copilot & VS Code Agent Instructions

Read `AGENTS.md` and `docs/AI_AGENT_TOOLING.md` for full tooling guidance, and check `.mcp.json` for configured MCP servers.

## Key Rules
1. Ensure AI tools are installed via `bash scripts/setup-ai-tools.sh --verify-only` (run `bash scripts/setup-ai-tools.sh` if missing).
2. Read `graphify-out/GRAPH_REPORT.md` or query `graphify` (`graphify explain <Node>`) before scanning large directories.
3. Use `ast-grep` (never `sg` on Linux) for structural TypeScript/React AST searches and rewrites.
4. Use `serena` MCP for semantic symbol navigation, `context7` MCP for up-to-date library docs, and `repomix` for compressed context bundles.
5. Prefix noisy CLI checks with `rtk` where helpful to reduce terminal output overhead.
6. Do not install `LLMLingua` unless explicitly requested (excluded intentionally to keep the workspace lean).
