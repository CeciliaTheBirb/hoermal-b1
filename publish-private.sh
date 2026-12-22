#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v gh >/dev/null || { echo "请先安装 GitHub CLI 并登录你的账号。"; exit 1; }
gh auth status --hostname github.com >/dev/null 2>&1 || { echo "请运行 gh auth login 并完成 GitHub 登录。"; exit 1; }
owner="$(gh api --hostname github.com user --jq .login)"
if gh repo view "$owner/hoermal-b1" >/dev/null 2>&1; then
 echo "已有同名仓库，未作改动。"
 exit 1
fi
if [[ -d .git ]] && git remote get-url origin >/dev/null 2>&1; then
 echo "当前项目已关联远程仓库，未作改动。"
 exit 1
fi
if [[ ! -d .git ]]; then git init -b main; fi
git add -- .gitignore README.md docs src index.html package.json package-lock.json tsconfig.json vite.config.mjs publish-private.sh
if ! git diff --cached --quiet; then
 git -c user.name="$owner" -c user.email="$owner@users.noreply.github.com" commit -m "Add Hör mal B1 listening and speaking practice"
fi
gh repo create "$owner/hoermal-b1" --private --source=. --remote=origin --push
gh repo view "$owner/hoermal-b1" --json url,visibility
