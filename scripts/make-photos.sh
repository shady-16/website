#!/bin/sh
# Makes the pictures on the page from photo/original.jpg. Needs ImageMagick with WebP support.
# To change the photo, replace that file (landscape, 4:3, at least 1500 px wide) and run this again.
set -eu
cd "$(dirname "$0")/.."
command -v magick >/dev/null && im=magick || im=convert
size=1500x1125
out=public/images
photo=$(mktemp).png
trap 'rm -f "$photo"' EXIT
$im photo/original.jpg -auto-orient -resize "$size^" -gravity center -extent "$size" -strip "$photo"

# The photo in the small editor.
$im "$photo" -quality 74 "$out/photo.webp"

# The four rays at the top: the same photo, each one brighter. The number is the factor on linear light.
# What lies outside a ray is never seen, so it is painted black to make the file smaller. The shapes
# come from index.html, where the photo sits at x=-7 y=-1 and is 130.7 by 98 units large.
i=1
for light in 0.3 0.6 1.2 2.1; do
  shape=$(sed -n "s/.*id=\"ray-$i\"><path d=\"\([^\"]*\)\".*/\1/p" public/index.html)
  $im "$photo" -modulate 100,112 -colorspace RGB -evaluate multiply "$light" -colorspace sRGB \
    \( -size "$size" xc:black -fill white -stroke white -strokewidth 1 \
      -draw "scale 11.4767,11.4796 translate 7,1 path '$shape'" \) \
    -compose multiply -composite -quality 74 "$out/ray-$i.webp"
  i=$((i + 1))
done
