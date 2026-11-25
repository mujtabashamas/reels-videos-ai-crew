#!/bin/zsh
cd /Users/mac/aiovix/reels-videos-app/video
STYLE="cinematic, deep black and teal tones with warm gold light, volumetric haze, fine floating dust, shallow depth of field, slow steady camera movement, vertical composition, no sudden changes, no cuts, no animals, no text, no symbols"
D=reel2/v2
P=(
"Soft mist slowly rises and fills the valleys and mountains, the stars dim gently, the golden light stays steady and bright above, the tiny faceless silhouette stands still"
"The golden light holds quietly and steadily in the calm sky above the misty mountains, very slow movement, the tiny silhouette standing still"
"The tiny faceless silhouette walks slowly and steadily forward toward the golden light, seen from behind, the golden light brightening slightly"
"The tiny faceless silhouette stands beneath the golden light, one thin thread of warm light reaching down from the golden light to the silhouette"
"The thin thread of warm light between the golden light and the silhouette glows steadily and slowly brightens, calm and still"
"The camera slowly pulls back and rises, the tiny silhouette becoming even smaller beneath the vast starry sky and the golden light"
"The tiny faceless silhouette stands steady with the golden light above, the mountains faint behind, calm loopable ending"
)
for i in {4..10}; do
  ffmpeg -v error -y -sseof -0.08 -i $D/s$((i-1)).mp4 -frames:v 1 $D/last$((i-1)).png
  python3 kling_i2v.py "${P[$((i-3))]}. $STYLE" $D/last$((i-1)).png $D/s$i.mp4 5 720p > $D/log$i.txt 2>&1
  echo "== s$i"; python3 check_clip.py $D/s$i.mp4 $D/last$((i-1)).png 2>&1 | tail -4
done
echo CHAIN_DONE
