#!/bin/zsh
# F_sheets.png: a 6-still row per film (stills evenly spaced over each film). usage: tools/sheets.sh out/r3 F1_open_1900x2136.mp4 F2_...mp4 ...
d=$1; shift; i=0; rows=()
for f in "$@"; do
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$d/$f"); fps=$(awk -v d="$dur" 'BEGIN{printf "%.5f", 6/d}')
  ffmpeg -v error -y -i "$d/$f" -vf "fps=$fps,scale=420:-1,tile=6x1" -frames:v 1 "$d/_row$i.png"; rows+=(-i "$d/_row$i.png"); i=$((i+1))
done
ffmpeg -v error -y "${rows[@]}" -filter_complex "vstack=inputs=$i" "$d/F_sheets.png"; rm -f "$d"/_row*.png; echo "$d/F_sheets.png"
