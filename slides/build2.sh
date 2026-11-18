#!/bin/bash
# Build the animated deck, then (optionally) per-click previews: ./build2.sh preview
cd /home/user/kpdl/slides
export NODE_PATH=/home/user/kpdl/slides/node_modules
node build_deck3.js 2>&1 | tail -3
python3 /root/.claude/skills/synced/*/pptx/scripts/office/validate.py KPDL_GiuaKy_LexicalEntailment.pptx 2>&1 | tail -2
if [ "$1" = "preview" ]; then
  rm -rf preview && mkdir -p preview
  for k in 0 1 2 3 4 5 6 7 99; do
    PREVIEW_STATE=$k OUT_FILE=/home/user/kpdl/slides/preview/state$k.pptx node build_deck3.js >/dev/null 2>&1
    (cd preview && python3 /root/.claude/skills/synced/*/pptx/scripts/office/soffice.py --headless --convert-to pdf state$k.pptx >/dev/null 2>&1 && pdftoppm -jpeg -r 50 state$k.pdf s$k)
  done
  ls preview | grep -c jpg
fi
