# AI Agent Developer Tooling Guide

This guide documents the GitHub-sourced AI developer tools configured for this workspace (`ai-doc-writer`): **Graphify** and **RTK**. All other GitHub CLI/MCP tools were intentionally removed.

---

## 1. Active Tooling Matrix

| # | Tool | GitHub Repository | Status | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 1 | **RTK** | [`rtk-ai/rtk`](https://github.com/rtk-ai/rtk) | **Installed** (`rtk`) | Single static Rust binary (`checksums.txt` SHA-256 verified). Cuts CLI stdout token bloat by 60–90% with zero runtime dependencies. |
| 2 | **Graphify** | [`Graphify-Labs/graphify`](https://github.com/Graphify-Labs/graphify) | **Installed** (`graphify`, `graphify-mcp`) | Knowledge graph engine backing `graphify-out/` (~57x benchmarked token reduction on this codebase). |

---

## 2. One-Command Setup & Verification

### Install Graphify & RTK
```bash
bash scripts/setup-ai-tools.sh
```

### Verify Without Modifying Anything
```bash
bash scripts/setup-ai-tools.sh --verify-only
```

---

## 3. MCP Configuration (`.mcp.json`)

The repository includes `.mcp.json` at the root configured for Graphify:

- `graphify`: `graphify-mcp graphify-out/graph.json`

### Zero-Install Fallback (`uvx`)
In ephemeral environments where `scripts/setup-ai-tools.sh` has not been run globally:
- Graphify MCP: `uvx --with mcp --from git+https://github.com/Graphify-Labs/graphify.git python -m graphify.serve graphify-out/graph.json`

---

## 4. Practical CLI Cheat-Sheet

### Graphify (Knowledge Graph)
```bash
# Inspect token-reduction stats on the existing graph
graphify benchmark graphify-out/graph.json

# Explain connections around a component/module
graphify explain "EquationTools.tsx"

# Find shortest architectural path between two modules
graphify path "App.tsx" "EquationTools.tsx"

# Rebuild code-only AST graph locally after code edits
graphify extract . --code-only
```

### RTK (Terminal Output Compression)
```bash
rtk vitest run tests/unit/equationWordParity.test.tsx
rtk eslint components/
rtk gain
```

---

## 5. Workspace Isolation

`.ai-tools/` and `graphify-out/` are ignored by `.gitignore`, `eslint.config.js`, and `tsconfig.json` so Vite builds and ESLint runs remain fast and clean.
