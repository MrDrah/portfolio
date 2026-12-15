# Quentin Milavec · Technical Project Manager

Static Vite portfolio for [GitHub Pages](https://mrdrah.github.io/portfolio/). Each project has a standalone showcase with its own HTML entry point.

## Run locally

Use Node.js 24. Run `npm ci` and `npm run dev`. To check production output, run `npm run build` and `npm run preview`. Open the preview address with `/portfolio/` or `/portfolio/citycraft/`. The CityCraft page has its own HTML entry point, so a direct request or refresh works with a static host.

## Update the showcase media

Put public-ready, metadata-stripped JPEGs in `public/citycraft-media/`.

| File | Where it appears |
| --- | --- |
| `shibuya-workshop.jpg` | Workshop gallery. Retain any visible map credits. |
| `shibuya-render.jpg` | Home project card and showcase hero. |
| `shibuya-framed-print.jpg` | Gallery photograph of the framed Shibuya print. |

Keep the filenames to replace existing images. Update image dimensions, alt text, and captions in `citycraft/index.html` and, for the hero, in `index.html`. Label renders and photographs in the captions. Keep raw assets and confidential screenshots outside the checkout.

For BentoMinder, Ember, and Cocktail Cabinet, put public-ready portrait screenshots in `public/app-media/<project>/`. Use sample records and a fresh browser profile. Keep the matching showcase HTML in sync with the filenames, dimensions, alt text, and captions. Each phone frame opens the original screenshot at full size.

The home cards use `thumbnail.jpg` in each app’s media folder. Use a 640 × 400 JPEG to keep the three previews aligned.

## Update the résumé

Export a public-safe PDF and replace `public/quentin-milavec-resume.pdf`. Use a clean export with selectable text. Check the text and metadata for home address, personal phone, confidential names and files, and unpublished employment details. Keep the master career record and other résumé source files outside this repository. After rebuilding, open the PDF through the home page’s download link.

## Publish

GitHub Pages uses **GitHub Actions** as its source. The workflow builds pull requests and publishes the `dist/` artifact on pushes to `main`. Run the workflow manually on `main` to redeploy the same revision. Check the home page and the showcase in a signed-out browser after the Pages job succeeds.
