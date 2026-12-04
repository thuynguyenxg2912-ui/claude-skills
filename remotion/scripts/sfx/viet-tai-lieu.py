# Sinh SOURCES.md và LICENSES.md từ sfx-catalog.json (chạy lại mỗi khi thư viện đổi)
import json, collections
cat = json.load(open("public/audio/sfx/sfx-catalog.json", encoding="utf-8"))["sounds"]
L = ["# Nguồn gốc 40 âm thanh (SOURCES)", "",
     "Sinh tự động từ `sfx-catalog.json` bởi `scripts/sfx/viet-tai-lieu.py`. Bản gốc tải về lưu ở `tai-nguyen-sfx/goc/` (ngoài git).", "",
     "| # | id | Nguồn | Tác giả | File gốc | Xử lý |", "|---|---|---|---|---|---|"]
for i, s in enumerate(cat, 1):
    L.append(f"| {i} | `{s['id']}` | {s['sourceType']}{' — [trang](' + s['sourcePage'] + ')' if s['sourcePage'] else ''} | {s['creator'] or '—'} | {('`' + s['originalFile'].split('/')[-1] + '`') if s.get('originalFile') else '—'} | {s['processingNotes']} |")
dem = collections.Counter(s["sourceType"] for s in cat)
L += ["", "## Tổng", ""] + [f"- {k}: {v}" for k, v in dem.items()]
L += ["", "## Mã băm file gốc (sha256)", ""] + [f"- `{s['id']}`: {s['sourceFileHash'] or 'tự tổng hợp — không có file gốc'}" for s in cat]
open("public/audio/sfx/SOURCES.md", "w", encoding="utf-8").write("\n".join(L) + "\n")

G = collections.defaultdict(list)
for s in cat: G[(s["licenseName"], s["licenseUrl"], s["commercialUseStatus"], s["attributionRequired"])].append(s)
L = ["# Giấy phép (LICENSES)", "",
     "Tất cả 40 âm đều được phép dùng thương mại, **không bắt buộc ghi công**. Ghi công tự nguyện có sẵn ở cột attributionText trong catalog.", "",
     "Đã kiểm: giấy phép Kenney lấy từ `License.txt` trong chính gói zip tải từ kenney.nl (bản sao: `licenses/Kenney-License.txt`); "
     "giấy phép Wikimedia Commons lấy từ metadata API của từng file; giấy phép các âm `remotion.media` lấy từ trang tài liệu từng âm "
     "(dòng *Attribution*), KHÔNG suy ra từ giấy phép MIT/Remotion License của mã package.", "",
     "**Đã loại:** `ding.wav` của @remotion/sfx — chính trang tài liệu ghi *\"not explicitly released under a free license\"*. "
     "Thư mục `wow` trong kho soundcn (âm thanh game World of Warcraft) — có bản quyền.", ""]
for (ten, url, tm, ghi), ds in G.items():
    L += [f"## {ten}", "", f"- Liên kết: {url or '—'}", f"- Thương mại: {tm}", f"- Bắt buộc ghi công: {'có' if ghi else 'không'}",
          f"- Áp dụng cho ({len(ds)}): " + ", ".join(f"`{s['id']}`" for s in ds), ""]
    for s in ds:
        if s["attributionText"]: L.append(f"  - `{s['id']}` — {s['attributionText']}")
    L.append("")
open("public/audio/sfx/LICENSES.md", "w", encoding="utf-8").write("\n".join(L) + "\n")
print("ok", dict(dem))
