#!/bin/bash
# 만든 소리 파일을 저장 — 다른 저장과 겹치면 최신을 받아 위에 얹고 다시 올림 (밀리지 않은 저장이 남지 않게)
git config user.name "lingopet-bot"; git config user.email "actions@users.noreply.github.com"
git add tts
git diff --cached --quiet || git commit -q -m "$1"
for i in 1 2 3 4 5 6; do
  git fetch -q origin main || { sleep 3; continue; }
  [ "$(git rev-list --count origin/main..HEAD)" = "0" ] && exit 0
  git rebase -q -X theirs origin/main 2>/dev/null || { git rebase --abort 2>/dev/null; git merge -q -X ours --no-edit origin/main; }
  git push -q origin HEAD:main && exit 0
  sleep $((i * 3))
done
echo "::error::could not push voice files"; exit 1
