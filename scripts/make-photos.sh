#!/bin/sh
# Makes every picture on the page from photo/original.jpg. Needs ImageMagick with WebP support.
# To change the photo, replace that file (landscape, 4:3, at least 1600 px wide) and run this again.
set -eu
cd "$(dirname "$0")/.."
command -v magick >/dev/null && im=magick || im=convert
src=photo/original.jpg
out=public/images

# The photo in the small editor.
$im "$src" -auto-orient -resize 1600x1200^ -gravity center -extent 1600x1200 -strip -quality 82 "$out/photo.webp"

# The four rays at the top: the same photo, each one brighter. The number is the factor on linear light.
i=1
for light in 0.45 0.95 1.95 4.5; do
  $im "$src" -auto-orient -resize 1600x1200^ -gravity center -extent 1600x1200 -modulate 100,130 \
    -colorspace RGB -evaluate multiply "$light" -colorspace sRGB -strip -quality 80 "$out/ray-$i.webp"
  i=$((i + 1))
done
