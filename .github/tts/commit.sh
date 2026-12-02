# v3
#!/bin/bash
# 만든 소리 파일을 저장 (다른 저장과 겹치면 다시 받아 붙여서 재시도)
git add tts
git diff --cached --quiet && exit 0
git -c user.name="lingopet-bot" -c user.email="actions@users.noreply.github.com" commit -q -m "$1"
for i in 1 2 3 4 5; do
  git push -q origin HEAD:main && exit 0
  git pull -q --rebase -X ours origin main || { git rebase --abort; git pull -q --no-rebase -X ours origin main; }
  sleep $((i * 3))
done
exit 1
