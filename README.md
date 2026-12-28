# Zexuan Meng — academic homepage

## Version 3

The [academic homepage](https://shawnmenz.github.io/) brings the profile, news and publications together in a two-column layout. News shows the five most recent entries, with photos and certificates available on demand. The [blog](https://shawnmenz.github.io/blog/) has its own page.

GitHub Pages serves the HTML, CSS, JavaScript and PDF files directly from this repository. The site does not run a Markdown generator on push.

## Preview

Open `index.html` directly, or run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and visit [localhost](http://127.0.0.1:8000/). The four legacy landing pages redirect to the new homepage, publications section, blog or CV. Retired articles are not part of the site.

## Edit

- Update the bio, publications and news in `index.html`. A publication includes its authors, links and BibTeX. Keep the button's `aria-controls` equal to the unique ID of the citation below it.
- The profile and navigation appear in both `index.html` and `blog/index.html`. Keep those two sections in sync. Assets on the blog use a relative `../` prefix.
- Shared styles and progressive enhancements live in `assets/site.css` and `assets/site.js`. Basic navigation, contact links, images and paper links work without JavaScript.
- To regenerate the academic CV after editing `source/CV.tex`, run `pdflatex -halt-on-error source/CV.tex` from the repository root with TeX Live installed.

## Write a blog post in Markdown

Write the article in Markdown, then use [Pandoc](https://pandoc.org/) to generate the article body. Run the commands from the repository root. Use a different filename for each post.

1. Create `blog/first-post.md`. Start with the article title and use second-level headings for sections.

   ```markdown
   # Notes on RGB-T Segmentation

   Write the introduction here.

   ## Experiment

   Add a figure, a code block or a formula such as $x^2 + y^2 = 1$.
   ```

2. Copy the existing layout once. Convert the Markdown to an HTML fragment. On macOS, `pbcopy` puts the result on the clipboard.

   ```sh
   cp -n blog/index.html blog/first-post.html
   pandoc blog/first-post.md -f gfm+tex_math_dollars -t html5 --mathml --shift-heading-level-by=1 --wrap=none | pbcopy
   ```

3. In `blog/first-post.html`, replace the contents of `<main>` up to the opening `<footer>` tag with the copied fragment. Keep the main element, footer and sidebar. Update the page title, description and canonical URL in `<head>`. On later edits, repeat the conversion and replace only the article body.

4. In `blog/index.html`, replace the empty state below the Blog heading with a dated link. Put subsequent links above the older ones.

   ```html
   <p><time datetime="2026-12-27">Dec 27, 2026</time> · <a href="first-post.html">Notes on RGB-T Segmentation</a></p>
   ```

5. Open `blog/index.html` locally and follow the link. Commit the article, the index and any images you use. Only include the Markdown source if you want it to be public.

   ```sh
   git add blog/index.html blog/first-post.html
   git commit -m "Publish notes on RGB-T segmentation"
   git push origin main
   ```

## Previous versions

- **Version 2** used Hugo and the LoveIt theme, with English and Chinese pages.
- **Version 1** used Bootstrap and drew inspiration from Jekyll.

The [earlier changelog](https://github.com/ShawnMenz/ShawnMenz.github.io/blob/fa0aceeb4e2add9b00b756bc6de0b334ac542503/README.md) records the individual releases.

## Credits

The homepage was written for this repository, with the academic highlights on [Keunhong Park's website](https://keunhong.com/) as a design reference.

- The portrait is retained from Zexuan Meng's previous site.

## Image rights

The images in `img/` are copyright Zexuan Meng. Permission is required for reuse.
