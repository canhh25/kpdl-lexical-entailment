#!/bin/bash
cd /home/user/kpdl/slides
NODE_PATH=/home/user/kpdl/slides/node_modules node build_deck.js 2>&1 | tail -3
python3 /root/.claude/skills/synced/*/pptx/scripts/office/validate.py KPDL_GiuaKy_LexicalEntailment.pptx 2>&1 | tail -2
python3 /root/.claude/skills/synced/*/pptx/scripts/office/soffice.py --headless --convert-to pdf KPDL_GiuaKy_LexicalEntailment.pptx >/dev/null 2>&1
rm -f slide-*.jpg; pdftoppm -jpeg -r 80 KPDL_GiuaKy_LexicalEntailment.pdf slide
