# Maynard Custom, the website

- `site/` is the finished website. This folder is what goes online.
- `src/content.py` holds every text, price, build, review and question. **This is the file to edit.**
- `index.html` in the main folder only sends visitors of the old GitHub address to the new site. `src/build.py` writes it.
- `wrangler.jsonc` tells Cloudflare to publish only `site/`.
- `src/pages/` holds the layout of the pages, `src/3d/rig.js` the 3D PC.

## Change something

1. Edit `src/content.py`.
2. Run `python3 src/build.py` (needs nothing but Python).
3. Look at it with `src/preview.sh`.
4. Commit and push. The site updates by itself about a minute later.

Things that stay hidden until you fill them in, all in `src/content.py`:

- `EXTRA`: phone number, Instagram, Facebook, Discord, your area, a warranty.
- `READY`: PCs you have for sale right now.

## New build with photos

`python3 src/photos.py ~/Pictures/new-build 5` makes small web copies and removes location data. Then describe each photo in `PHOTOS`, add the ones to show to `GALLERY`, and add the build to `BUILDS`.

## Build tracker

Customers type a code to see how far along their PC is. The codes live in `site/shared/orders.js`. Never put names or addresses there: anyone can read that file.

## Reviews

Send customers to `/review/`. Their text arrives by email. Copy it into `REVIEWS` in `src/content.py`.

## Only if you change the 3D PC

`esbuild src/3d/rig.js --bundle --minify --format=iife --target=es2020 --outfile=site/shared/rig.js`

Three.js is under the MIT licence (`src/3d/THREE-LICENSE`), the fonts under the Open Font License (`site/shared/fonts/OFL.txt`).
