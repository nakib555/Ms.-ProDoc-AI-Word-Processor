#!/usr/bin/env bash
set -euo pipefail

# Reproducible installer & verifier for approved GitHub-sourced AI agent tools:
#   1. rtk (rtk-ai/rtk)                  - CLI output compression (GitHub Releases, SHA-256 verified)
#   2. graphify (Graphify-Labs/graphify) - Codebase knowledge graph CLI + MCP wrapper

VERIFY_ONLY=0

for arg in "$@"; do
  case "$arg" in
    --verify-only) VERIFY_ONLY=1 ;;
    -h|--help)
      cat <<'EOF'
Usage: bash scripts/setup-ai-tools.sh [OPTIONS]

Options:
  --verify-only      Verify installed tools (rtk, graphify, graphify-mcp) without modifying anything
  -h, --help         Show this help message
EOF
      exit 0
      ;;
    *)
      echo "[FAIL] Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

LOCAL_BIN="${HOME}/.local/bin"
mkdir -p "$LOCAL_BIN"
export PATH="${LOCAL_BIN}:/usr/local/bin:${PATH}"

OS=$(uname -s)
ARCH=$(uname -m)

link_system_bin() {
  local name="$1"
  local target="${LOCAL_BIN}/${name}"
  if [ -x "$target" ] && [ -w "/usr/local/bin" ]; then
    ln -sf "$target" "/usr/local/bin/${name}"
  fi
}

verify_tools() {
  local failures=0
  echo "=== Verifying AI Agent Developer Tooling (Graphify & RTK) ==="

  check_cmd() {
    local label="$1"
    local cmd="$2"
    if command -v "$cmd" >/dev/null 2>&1; then
      local ver
      ver=$("$cmd" --version 2>/dev/null | head -n 1 || echo "installed")
      echo "[OK]   ${label}: $(command -v "$cmd") (${ver})"
    else
      echo "[FAIL] ${label}: '${cmd}' not found on PATH"
      failures=$((failures + 1))
    fi
  }

  check_cmd "uv" "uv"
  check_cmd "rtk (rtk-ai/rtk)" "rtk"

  if command -v graphify >/dev/null 2>&1; then
    echo "[OK]   graphify (Graphify-Labs/graphify): $(command -v graphify)"
  else
    echo "[FAIL] graphify: not found on PATH"
    failures=$((failures + 1))
  fi

  if command -v graphify-mcp >/dev/null 2>&1; then
    echo "[OK]   graphify-mcp: $(command -v graphify-mcp)"
  else
    echo "[FAIL] graphify-mcp: wrapper not found on PATH"
    failures=$((failures + 1))
  fi

  if [ "$failures" -gt 0 ]; then
    echo "Verification finished with ${failures} missing tool(s)." >&2
    return 1
  fi
  echo "All required AI agent tools (Graphify & RTK) verified cleanly."
}

if [ "$VERIFY_ONLY" -eq 1 ]; then
  verify_tools
  exit $?
fi

for req in curl tar; do
  if ! command -v "$req" >/dev/null 2>&1; then
    echo "[FAIL] Required prerequisite '${req}' is not installed." >&2
    exit 1
  fi
done

echo "=== Installing Graphify & RTK (${OS} ${ARCH}) ==="

# 1. Install uv (Astral) for isolated Graphify environment
if ! command -v uv >/dev/null 2>&1; then
  echo "[INFO] Installing uv..."
  curl -LsSf https://releases.astral.sh/installers/uv/latest/uv-installer.sh | sh
fi
link_system_bin "uv"
link_system_bin "uvx"

TMP_DIR=$(mktemp -d)
trap 'rm -rf "$TMP_DIR"' EXIT

# 2. Install RTK (rtk-ai/rtk) from GitHub Releases with SHA-256 checksum verification
case "${OS}:${ARCH}" in
  Linux:x86_64)  RTK_TARGET="x86_64-unknown-linux-musl" ;;
  Linux:aarch64) RTK_TARGET="aarch64-unknown-linux-musl" ;;
  Darwin:arm64)  RTK_TARGET="aarch64-apple-darwin" ;;
  Darwin:x86_64) RTK_TARGET="x86_64-apple-darwin" ;;
  *) echo "[FAIL] Unsupported platform for RTK: ${OS} ${ARCH}" >&2; exit 1 ;;
esac

echo "[INFO] Downloading rtk-ai/rtk (${RTK_TARGET})..."
RTK_JSON=$(curl -fsSL https://api.github.com/repos/rtk-ai/rtk/releases/latest)
RTK_TAG=$(printf "%s" "$RTK_JSON" | grep -m1 '"tag_name"' | sed -E 's/.*"([^"]+)".*/\1/')
RTK_ARCHIVE="rtk-${RTK_TARGET}.tar.gz"
curl -fsSL "https://github.com/rtk-ai/rtk/releases/download/${RTK_TAG}/${RTK_ARCHIVE}" -o "${TMP_DIR}/${RTK_ARCHIVE}"
curl -fsSL "https://github.com/rtk-ai/rtk/releases/download/${RTK_TAG}/checksums.txt" -o "${TMP_DIR}/rtk-checksums.txt"
EXPECTED_SHA=$(grep "${RTK_ARCHIVE}" "${TMP_DIR}/rtk-checksums.txt" | awk '{print $1}')
if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL_SHA=$(sha256sum "${TMP_DIR}/${RTK_ARCHIVE}" | awk '{print $1}')
else
  ACTUAL_SHA=$(shasum -a 256 "${TMP_DIR}/${RTK_ARCHIVE}" | awk '{print $1}')
fi
if [ "$EXPECTED_SHA" != "$ACTUAL_SHA" ]; then
  echo "[FAIL] SHA-256 verification failed for ${RTK_ARCHIVE}" >&2
  exit 1
fi
tar -xzf "${TMP_DIR}/${RTK_ARCHIVE}" -C "${TMP_DIR}"
install -m 755 "${TMP_DIR}/rtk" "${LOCAL_BIN}/rtk"
link_system_bin "rtk"

# 3. Install Graphify (Graphify-Labs/graphify) with MCP support + portable graphify-mcp launcher
echo "[INFO] Installing Graphify-Labs/graphify via uv..."
uv tool install --force --with mcp "git+https://github.com/Graphify-Labs/graphify.git"
link_system_bin "graphify"

UV_TOOL_DIR=$(uv tool dir)
GRAPHIFY_PY="${UV_TOOL_DIR}/graphifyy/bin/python"
cat > "${LOCAL_BIN}/graphify-mcp" <<EOF
#!/usr/bin/env bash
exec "${GRAPHIFY_PY}" -m graphify.serve "\$@"
EOF
chmod 755 "${LOCAL_BIN}/graphify-mcp"
link_system_bin "graphify-mcp"

# 4. Git-only integrations (only when inside a git repository)
if [ -d ".git" ]; then
  graphify hook install || true
else
  echo "[INFO] No .git directory detected; skipping git hook installation."
fi

verify_tools
