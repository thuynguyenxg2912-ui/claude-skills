"""Tạo trang luyện nghe: python3 tao_bai_nghe.py vao.json ra.html"""
import json
import sys
from pathlib import Path

PAGE = """<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Luyện nghe</title>
<style>
:root{color-scheme:light dark}
body{font:18px/1.6 system-ui,sans-serif;max-width:40rem;margin:auto;padding:1.25rem}
button{font:inherit;padding:.7rem 1rem;margin:.25rem .25rem .25rem 0;border-radius:.6rem;border:1px solid #888;cursor:pointer}
#script p{margin:.4rem 0}
</style></head><body>
<h1 id="title"></h1>
<p>Nghe 2–3 lần, trả lời câu hỏi trong chat rồi mới mở lời thoại.</p>
<button data-rate="0.95">▶ Bình thường</button><button data-rate="0.7">▶ Chậm</button><button id="stop">■ Dừng</button>
<p id="status" role="status"></p>
<details><summary>Hiện lời thoại</summary><div id="script"></div></details>
<script>
const D=__DATA__,S=window.speechSynthesis,$=i=>document.getElementById(i);
$('title').textContent=D.title;
for(const l of D.lines){const p=document.createElement('p');p.textContent=l.who+': '+l.text;$('script').append(p)}
const who=[...new Set(D.lines.map(l=>l.who))];
let run=0,keep=[];
function play(rate){
  if(!S){$('status').textContent='Trình duyệt này không đọc được. Hãy mở bằng Chrome hoặc Safari.';return}
  S.cancel();const me=++run,all=S.getVoices(),us=all.filter(v=>/^en[-_]US/i.test(v.lang));
  const vs=us.length?us:all.filter(v=>/^en/i.test(v.lang));
  keep=D.lines.map((l,i)=>{const u=new SpeechSynthesisUtterance(l.text),n=who.indexOf(l.who);
    u.lang='en-US';u.rate=rate;u.pitch=n%2?0.8:1.15;if(vs.length)u.voice=vs[n%vs.length];
    u.onstart=()=>{if(me===run)$('status').textContent='Đang đọc câu '+(i+1)+'/'+D.lines.length};
    u.onerror=()=>{if(me===run)$('status').textContent='Máy không phát được tiếng. Hãy báo gia sư trong chat.'};
    u.onend=()=>{if(me===run&&i===D.lines.length-1)$('status').textContent='Hết bài.'};
    return u});
  keep.forEach(u=>S.speak(u));
}
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>play(+b.dataset.rate));
$('stop').onclick=()=>{run++;if(S)S.cancel();$('status').textContent=''};
</script></body></html>
"""

data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
assert data["title"] and all(l["who"] and l["text"] for l in data["lines"])
out = Path(sys.argv[2])
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(PAGE.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")), encoding="utf-8")
print(out)
