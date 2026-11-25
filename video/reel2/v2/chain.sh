#!/bin/zsh
cd /Users/mac/aiovix/reels-videos-app/video
STYLE="cinematic, deep black and teal tones with warm gold light, volumetric haze, fine floating dust, shallow depth of field, slow steady camera movement, vertical composition, no sudden changes, no cuts, no animals, no text, no symbols"
D=reel2/v2
python3 kling_clip.py "A tiny distant human silhouette seen from behind, faceless and in dark clothing, standing still on a ridge, looking out over a vast mountain range under a starry night sky, thin teal haze in the valleys. $STYLE" $D/s1.mp4 5 720p 9:16 > $D/log1.txt 2>&1
echo "== s1"; python3 check_clip.py $D/s1.mp4 2>&1 | tail -3
P=(
"The camera slowly tilts up from the silhouette to a vast starry sky, then slowly sweeps down over the dark land toward the distant mountain range, the tiny silhouette staying small and faceless"
"A single radiant golden light descends slowly from the sky toward the dark land, soft rays spreading through the haze, calm and majestic"
)
for i in 2 3; do
  ffmpeg -v error -y -sseof -0.08 -i $D/s$((i-1)).mp4 -frames:v 1 $D/last$((i-1)).png
  python3 kling_i2v.py "${P[$((i-1))]}. $STYLE" $D/last$((i-1)).png $D/s$i.mp4 5 720p > $D/log$i.txt 2>&1
  echo "== s$i"; python3 check_clip.py $D/s$i.mp4 $D/last$((i-1)).png 2>&1 | tail -4
done
echo CHAIN_DONE
