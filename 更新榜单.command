#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
python3 tracker.py || echo "本次未更新，显示之前保存的榜单。"
[[ -f index.html ]] && open index.html
