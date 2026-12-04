# Nguồn gốc 40 âm thanh (SOURCES)

Sinh tự động từ `sfx-catalog.json` bởi `scripts/sfx/viet-tai-lieu.py`. Bản gốc tải về lưu ở `tai-nguyen-sfx/goc/` (ngoài git).

| # | id | Nguồn | Tác giả | File gốc | Xử lý |
|---|---|---|---|---|---|
| 1 | `pop-soft` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `pluck_002.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. Chỉnh đỉnh +1.0 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 2 | `pop-crisp` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `pluck_001.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. Chỉnh đỉnh +0.4 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 3 | `pop-warm` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `drop_003.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 4 | `pop-bubble` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `drop_004.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 5 | `pop-deep` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `bong_001.ogg` | Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 6 | `click-soft` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `click_002.ogg` | Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 7 | `click-dry` | downloaded — [trang](https://www.remotion.dev/docs/sfx/mouse-click) | Pixeliota | `mouse-click.wav` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 8 | `tick-light` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `tick_002.ogg` | Chỉnh đỉnh +1.1 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 9 | `tap-wood` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactWood_light_000.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 10 | `switch-clean` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `toggle_001.ogg` | Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 11 | `whoosh-short` | downloaded — [trang](https://www.remotion.dev/docs/sfx/whoosh) | 1bob | `whoosh.wav` | WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 12 | `whoosh-soft` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -12.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 13 | `whoosh-air` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -6.5 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 14 | `whoosh-deep` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -14.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 15 | `whoosh-reverse` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -12.6 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 16 | `impact-soft` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactGeneric_light_000.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 17 | `impact-tight` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactPlank_medium_001.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 18 | `impact-low` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactWood_medium_000.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 19 | `impact-muted` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactSoft_medium_001.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 20 | `impact-bright` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactGlass_light_001.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 21 | `chime-warm` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `confirmation_001.ogg` | Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 22 | `ding-short` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `glass_001.ogg` | WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 23 | `chime-double` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `confirmation_004.ogg` | Chỉnh đỉnh -0.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 24 | `bell-soft` | downloaded — [trang](https://kenney.nl/assets/impact-sounds) | Kenney (www.kenney.nl) | `impactBell_heavy_000.ogg` | Nguồn stereo hai kênh trùng nhau → lưu mono. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 25 | `sparkle-subtle` | downloaded — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `glass_004.ogg` | Chỉnh đỉnh -0.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 26 | `riser-short` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -3.1 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 27 | `riser-air` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -4.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 28 | `swell-warm` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh +8.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 29 | `reverse-chime` | downloaded-processed — [trang](https://kenney.nl/assets/interface-sounds) | Kenney (www.kenney.nl) | `confirmation_002.ogg` | Đảo ngược thời gian từ bản gốc CC0 (derived). Chỉnh đỉnh -1.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 30 | `downlifter-soft` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh -5.1 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 31 | `page-turn` | downloaded — [trang](https://kenney.nl/assets/rpg-audio) | Kenney (www.kenney.nl) | `bookFlip2.ogg` | Chỉnh đỉnh -8.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 32 | `paper-slide` | downloaded — [trang](https://kenney.nl/assets/casino-audio) | Kenney (www.kenney.nl) | `card-slide-1.ogg` | WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 33 | `pencil-mark` | downloaded — [trang](https://commons.wikimedia.org/wiki/File:Pencil_scratchings.ogg) | gypsygirl | `Pencil_scratchings.ogg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original` | Trích 0.36 s từ giây 36.70 của bản gốc. Chỉnh đỉnh -10.2 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 34 | `marker-stroke` | downloaded — [trang](https://commons.wikimedia.org/wiki/File:377124_tubbsmedia_marker-lines.wav) | TubbsMedia | `377124_tubbsmedia_marker-lines.wav?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original` | Trích 0.72 s từ giây 6.28 của bản gốc. Chỉnh đỉnh -12.9 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 35 | `stamp-soft` | downloaded — [trang](https://kenney.nl/assets/rpg-audio) | Kenney (www.kenney.nl) | `bookPlace1.ogg` | Chỉnh đỉnh +0.8 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 36 | `shutter-soft` | downloaded — [trang](https://commons.wikimedia.org/wiki/File:Holga_shuttersound.ogg) | Doitashimashite at Dutch Wikipedia | `Holga_shuttersound.ogg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original` | Trích 0.72 s từ giây 0.28 của bản gốc. Chỉnh đỉnh -0.1 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 37 | `keyboard-short` | downloaded — [trang](https://commons.wikimedia.org/wiki/File:Laptop_keyboard.ogg) | russiandoll | `Laptop_keyboard.ogg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original` | Trích 0.75 s từ giây 9.84 của bản gốc. Chỉnh đỉnh -17.7 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 38 | `digital-blip` | downloaded — [trang](https://kenney.nl/assets/ui-audio) | Kenney (www.kenney.nl) | `rollover2.ogg` | WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 39 | `transition-swish` | downloaded — [trang](https://www.remotion.dev/docs/sfx/whip) | JW_Audio | `whip.wav` | WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |
| 40 | `logo-resolve` | locally-synthesized | locally synthesized — scripts/sfx/xay-thu-vien.py | — | Tổng hợp bằng numpy (nhiễu lọc/sóng sin), seed cố định — không phải bản thu thật. Chỉnh đỉnh +5.3 → -1,0 dBFS. WAV PCM 48 kHz 16-bit; khử DC; cắt lặng dư; fade biên ngắn. |

## Tổng

- downloaded: 30
- locally-synthesized: 9
- downloaded-processed: 1

## Mã băm file gốc (sha256)

- `pop-soft`: sha256:c977fe249ff42d1c93a552b33abc13a8399df3879fa510475426e5c4bbac1da9
- `pop-crisp`: sha256:be97ec4893a02d6eccfb678daa76c83e34cb2583b834ec2593d2641def739fa4
- `pop-warm`: sha256:43d086d50f90493a98cd2e09aa6dbf150d164f1578e1ec768d21cb185571ad87
- `pop-bubble`: sha256:10738707f9300f9b963ceba46d5da2ed4a221faf7d39484a643c2d3bc151c5f2
- `pop-deep`: sha256:d21d0f0b782445db579d11e2506b24cd1ac9d664ee33aeaf807761aa7b6fd710
- `click-soft`: sha256:adcd1f4adc35f1b41bc1b5bbefeff7aa44f2f3f0d96d3199b544140c7c1e761c
- `click-dry`: sha256:887a9259203cafa24ad90274029d574ba29438bcdc87e6f384e4472f85736348
- `tick-light`: sha256:869442f54214be902ec7437f79e400dc91c1bfd90d18a6dd2d5b7e41ffbf457b
- `tap-wood`: sha256:eb45e35b4bed784d3f120de4afec4b0d6ac09d9e143cce8cfcb7d739e1b1f3c3
- `switch-clean`: sha256:ca1d2dde5f0b286abac4f070e23edab8f30927c8a533665cdf2ac6492a415e49
- `whoosh-short`: sha256:d98f010fa5f03fd3f4f77418f8ba6a962d36e63357265772771c4ac69c1a63a7
- `whoosh-soft`: tự tổng hợp — không có file gốc
- `whoosh-air`: tự tổng hợp — không có file gốc
- `whoosh-deep`: tự tổng hợp — không có file gốc
- `whoosh-reverse`: tự tổng hợp — không có file gốc
- `impact-soft`: sha256:f0e982611e97512fee5f777986b67e8b435434b601f94992ec044f7e89fb5acb
- `impact-tight`: sha256:d7c304319f8beac616231b62041fa8da74045b62d7155965516efb9b19303df4
- `impact-low`: sha256:1723a9fd25103ed41af06054814e84e65f4a772bac86ab2dc927da93d9592ff5
- `impact-muted`: sha256:7642a4fd43e547afe4f7adfadb3dabb681c0ff512f52c1674bae30a726841faf
- `impact-bright`: sha256:05e513fbd42829060eb37855f8c3866722ec5c39a8937c9bfde518cc609effa2
- `chime-warm`: sha256:063564703b6094d70718a3e787a55cc9141611e4ecd6b6637f8828f79b4a8c3a
- `ding-short`: sha256:183eebee20eb0a532b0b85104d139cbf2673eb66d95c3cc733ac9ea98362e7e8
- `chime-double`: sha256:568967a3d9f8a8f6af54ea01729c4882284308f2a27d78c07ffd7ee0d6951661
- `bell-soft`: sha256:94b8bb5f2d43ab65e4bcc32b28562416e9bc2c51d9fd4be1e333660ee52f977f
- `sparkle-subtle`: sha256:2379b58f953e3d86982aa8cddcae763022c6258e9820171bf905ce58b4e97766
- `riser-short`: tự tổng hợp — không có file gốc
- `riser-air`: tự tổng hợp — không có file gốc
- `swell-warm`: tự tổng hợp — không có file gốc
- `reverse-chime`: sha256:33b17a9a9a2397c62b285c52c33a907fdffb476909c99e42dde603f6a7a8b12c
- `downlifter-soft`: tự tổng hợp — không có file gốc
- `page-turn`: sha256:3409042acbfaebc24c1a6327dc073e36f9250841712e96c5040da566a97df73c
- `paper-slide`: sha256:006cf9822d15d7063f8899e56041f41646df30adb6fbd8b974ee5d5420012690
- `pencil-mark`: sha256:5ed2289c8a8c0d1ef60a75b446b6cc96e60d307f2d0efb23a9c0669dc739b9e7
- `marker-stroke`: sha256:9d0f56c470f0e6f29bab556ee799686f3e8b5d46a51fa149f0d9f216d123de25
- `stamp-soft`: sha256:26f3ce60fbde85b678b0ad7f6624d80535fe540d88232ad1e38e47a96662d977
- `shutter-soft`: sha256:6095acfee7535037f24864cfba87a9369fea04667b0d2dc21f52d0a14d834d08
- `keyboard-short`: sha256:687c8961b838f75344d99a9762934e1741a390d942a2b4b375d01d0d99cfdd20
- `digital-blip`: sha256:d0bc0fcba496d73df1da8c145e5330df75f87ab5a4f33a9b71461b006b5c338e
- `transition-swish`: sha256:8713e68578c7f579bdfc24ff77fd3e3eefc1a9b5d1232a63c10800b81d0ead5f
- `logo-resolve`: tự tổng hợp — không có file gốc
