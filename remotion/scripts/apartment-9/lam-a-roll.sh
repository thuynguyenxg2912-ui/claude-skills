#!/bin/bash
# A-roll (nói trước máy) video "Tòa apartment 9 phòng studio": thu về 1080×1920 30 fps rồi trang điểm tự nhiên.
#   bash scripts/apartment-9/lam-a-roll.sh <face_landmarker.task>
set -e
N=public/nguon/apartment-9
for c in c9 c10 c11 c13 c17 c18; do
  ffmpeg -v error -y -i $N/$c.mov -an -vf "scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p $N/$c-30.mp4
  python scripts/mau/trang-diem-tu-nhien.py $N/$c-30.mp4 $N/$c-on.mp4 "$1" 2>/dev/null
  rm $N/$c-30.mp4
done
