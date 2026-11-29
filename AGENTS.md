# AI Agent Engineering & Tooling Instructions

This repository (`ai-doc-writer`) is a TypeScript + React 19 + Vite + TipTap + MathLive word processor application.
It uses **Graphify** and **RTK** to keep architectural navigation fast and terminal output compact.

---

## 1. Bootstrap & Verification

Check whether the local toolchain is available:

```bash
bash scripts/setup-ai-tools.sh --verify-only
```

If either tool is missing, install and configure Graphify and RTK automatically:

```bash
bash scripts/setup-ai-tools.sh
```

> **Note for `.git`-less snapshots:** If `.git` does not exist in the workspace, git hook installation (`graphify hook install`) is automatically skipped.

---

## 2. Active Tools & When AI Agents Should Use Them

| Tool | Source | Interface | Primary Purpose |
| :--- | :--- | :--- | :--- |
| **Graphify** | `Graphify-Labs/graphify` (`graphifyy`) | CLI (`graphify`) & MCP (`graphify-mcp`) | Architectural navigation via `graphify-out/GRAPH_REPORT.md` & `graph.json` (~57x fewer tokens vs raw scans) |
| **RTK** | `rtk-ai/rtk` | CLI proxy (`rtk <cmd>`) | Compresses verbose test, lint, build, and git terminal output by 60–90% |

---

## 3. Recommended Workflow for AI Agents

1. **Architecture First (`Graphify`)**:
   - Read `graphify-out/GRAPH_REPORT.md` or query `graphify` (`graphify explain "<Symbol>"`, `graphify path "A" "B"`, or MCP `query_graph` / `get_neighbors`) before scanning `components/` or `utils/`.
   - After major structural changes, refresh the code graph locally (no LLM API key required):
     ```bash
     graphify extract . --code-only
     ```
2. **Compact Terminal Output (`RTK`)**:
   - When executing verbose shell commands (`vitest`, `eslint`, `git`, `ls`, `grep`), wrap them with `rtk` where available:
     ```bash
     rtk vitest run tests/unit/equationWordParity.test.tsx
     rtk eslint components/
     ```

---

## 4. Safety & Repository Boundaries

- **Do not add CLI/MCP tools into `package.json` `dependencies`**: Keep browser runtime bundles clean.
- **Keep ESLint & TypeScript clean**: `.ai-tools/` and `graphify-out/` are excluded in `.gitignore`, `eslint.config.js`, and `tsconfig.json`.
- **Verification**: Always verify application changes with `npm run build`, `npm run lint`, and `npx vitest run`.
