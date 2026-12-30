#!/usr/bin/env bash
set -euo pipefail

if [ ! -d .venv ]; then
  if command -v uv >/dev/null 2>&1; then
    uv venv .venv --python 3.12
  else
    python3 -m venv .venv
  fi
fi

if command -v uv >/dev/null 2>&1; then
  uv pip install --python .venv/bin/python -e ".[dev]"
else
  .venv/bin/pip install -q -e ".[dev]"
fi

cd frontend
npm ci --no-audit --no-fund
npx playwright install --with-deps chromium --only-shell
