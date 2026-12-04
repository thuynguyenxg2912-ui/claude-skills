import { loadFont } from "@remotion/google-fonts/BeVietnamPro";

export const { fontFamily } = loadFont("normal", {
  weights: ["500", "700", "800", "900"],
  subsets: ["vietnamese", "latin"],
});

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Ba màu chủ đạo: vàng nhấn keyword, xanh thẫm làm nền thẻ, trắng cho chữ
export const mau = {
  nhan: "#FFC83D",
  nen: "#0B2A4A",
  nenDam: "#061A30",
  chu: "#FFFFFF",
  phu: "#9FD3FF",
  canhBao: "#FF6B5B",
};

// Vùng an toàn khung dọc (px)
export const an = { trai: 86, phai: 162, tren: 192, duoi: 384 };
