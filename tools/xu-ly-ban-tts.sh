#!/usr/bin/env bash
# Xử lý bản TTS gốc thành bản ứng viên để NGƯỜI nghe duyệt trên trang #duyet (không ghi vào public/).
# Cách xử lý giống bản đang dùng (changes/2026-12-01, 2026-12-03): fade cuối, thêm khoảng lặng, loudnorm −16 LUFS,
# mono 24 kHz 96 kbps. Bản gốc bị cắt cụt lúc tạo: fade chỉ làm đuôi êm hơn, KHÔNG khôi phục được âm đã mất.
#
# Không cắt khoảng lặng đầu (các bản Lan chỉ bị cụt ở cuối). Với tempo ≠ 1, khoảng lặng 180 ms bị kéo dài theo.
# Sửa bộ lọc ở đây thì sửa mô tả VOICES[…].xuLy trong src/dev/duyet.ts cho khớp (mô tả được ghi vào meta.json).
#
# Dùng: tools/xu-ly-ban-tts.sh <giọng-gốc> <giọng-ra> <tempo> <file>...
#   ví dụ: tools/xu-ly-ban-tts.sh lan lan-xl 1 words/pin.mp3 words/rau.mp3
#          tools/xu-ly-ban-tts.sh lan lan-cham 0.85 words/pin.mp3
set -euo pipefail
src=$1 out=$2 tempo=$3; shift 3
awk -v t="$tempo" 'BEGIN { exit !(t ~ /^[0-9]+(\.[0-9]+)?$/ && t >= 0.5 && t <= 2) }' || { echo "tempo phải là số trong khoảng 0.5–2" >&2; exit 1; }
[[ $src =~ ^[a-z0-9-]+$ && $out =~ ^[a-z0-9-]+$ ]] || { echo "tên giọng chỉ gồm a-z, 0-9, -" >&2; exit 1; }
root=$(cd "$(dirname "$0")/.." && pwd)
for f in "$@"; do
  [[ $f =~ ^(letters|tones|help|words)/[a-z0-9-]+\.mp3$ ]] || { echo "bỏ qua tên không hợp lệ: $f" >&2; continue; }
  in="$root/audio-src/tts/$src/$f"; dst="$root/audio-src/tts/$out/$f"
  [[ -f $in ]] || { echo "không có $in" >&2; continue; }
  mkdir -p "$(dirname "$dst")"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
  st=$(awk -v d="$dur" 'BEGIN { s = d - 0.04; print (s > 0 ? s : 0) }')
  ffmpeg -v error -y -i "$in" \
    -af "afade=t=out:st=$st:d=0.04,apad=pad_dur=0.18,atempo=$tempo,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.03" \
    -ac 1 -ar 24000 -b:a 96k "$dst"
  printf '%s  %s s -> %s s\n' "$f" "$dur" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$dst")"
done
