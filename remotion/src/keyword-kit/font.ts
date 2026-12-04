import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

// Font cục bộ của bộ Keyword kit (public/fonts/keyword-kit, giấy phép OFL/Apache kèm theo).
// Đăng ký dưới tên riêng "KK …" để không lẫn với "Be Vietnam Pro" dự án đang tải từ Google Fonts.
// Không phụ thuộc mạng lúc render. staticFile() tự mã hoá ký tự [ ] trong tên file.
export const HO_FONT: Record<string, string> = {
  "Be Vietnam Pro": "KK Be Vietnam Pro",
  Lora: "KK Lora",
  "Roboto Slab": "KK Roboto Slab",
  "Source Code Pro": "KK Source Code Pro",
};
export const hoFont = (ten: string) => HO_FONT[ten] ?? ten;

// Weight thật có trong gói: BVP chỉ 400/700/800/900 (+ 800 nghiêng); Lora 400–700 (thường + nghiêng); Slab 100–900; Mono 200–900.
const MAT: [string, string, string, string][] = [
  ["Be Vietnam Pro", "BeVietnamPro-Regular.ttf", "400", "normal"],
  ["Be Vietnam Pro", "BeVietnamPro-Bold.ttf", "700", "normal"],
  ["Be Vietnam Pro", "BeVietnamPro-ExtraBold.ttf", "800", "normal"],
  ["Be Vietnam Pro", "BeVietnamPro-Black.ttf", "900", "normal"],
  ["Be Vietnam Pro", "BeVietnamPro-ExtraBoldItalic.ttf", "800", "italic"],
  ["Lora", "Lora[wght].ttf", "400 700", "normal"],
  ["Lora", "Lora-Italic[wght].ttf", "400 700", "italic"],
  ["Roboto Slab", "RobotoSlab[wght].ttf", "100 900", "normal"],
  ["Source Code Pro", "SourceCodePro[wght].ttf", "200 900", "normal"],
];

// Weight gần nhất mà file font thật hỗ trợ — tránh trình duyệt tự "giả đậm"
export const weightThat = (ten: string, w: number, nghieng: boolean) => {
  if (ten === "Be Vietnam Pro") {
    if (nghieng) return 800;
    return [400, 700, 800, 900].reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  }
  if (ten === "Lora") return Math.min(700, Math.max(400, w));
  if (ten === "Source Code Pro") return Math.min(900, Math.max(200, w));
  return Math.min(900, Math.max(100, w));
};

let hua: Promise<void> | null = null;
let daXong = false;
export const taiFontKit = () => {
  if (!hua) {
    hua = Promise.all(
      MAT.map(async ([ten, file, weight, style]) => {
        const face = new FontFace(hoFont(ten), `url("${staticFile(`fonts/keyword-kit/${file}`)}")`, { weight, style });
        await face.load();
        document.fonts.add(face);
      }),
    ).then(() => {
      daXong = true;
    });
  }
  return hua;
};

// Chặn render cho tới khi đủ 9 mặt font — đo chữ trước khi font tải xong sẽ ra kích thước sai
export const useFontKit = () => {
  const [san, setSan] = useState(daXong);
  const [handle] = useState(() => (daXong ? null : delayRender("Keyword kit: tải font cục bộ")));
  useEffect(() => {
    if (daXong) return;
    let con = true;
    taiFontKit()
      .then(() => {
        if (!con) return;
        setSan(true);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        throw e;
      });
    return () => {
      con = false;
    };
  }, [handle]);
  return san;
};
