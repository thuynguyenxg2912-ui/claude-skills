import { PHONG_CACH, type PhongCach } from "./phong-cach";
import { PHONG_CACH_2 } from "./phong-cach-2";

// Danh mục đầy đủ mọi phong cách keyword: PC01–PC20 (bộ 1) + PC21–PC40 (bộ 2). Tra cứu: docs/keyword-phong-cach.md
export const TAT_CA_PHONG_CACH: PhongCach[] = [...PHONG_CACH, ...PHONG_CACH_2];
export const layPhongCach = (id: string) => {
  const p = TAT_CA_PHONG_CACH.find((x) => x.id === id.toUpperCase());
  if (!p) throw new Error(`Không có phong cách ${id} (có PC01–PC${TAT_CA_PHONG_CACH.length})`);
  return p;
};
