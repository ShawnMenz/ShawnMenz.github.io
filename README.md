# Zexuan Meng — academic homepage

This repository serves plain HTML, CSS and JavaScript directly from its root. There is no build step for GitHub Pages. The checked-in PDF is ready to use.

## Preview

Open `index.html` directly, or run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and visit [localhost](http://127.0.0.1:8000/). The four legacy landing pages redirect to the new homepage, publications section, blog or CV. Retired articles are not part of the site.

## Edit

- Update the bio, publications and news in `index.html`. A publication includes its authors, links and BibTeX. Keep the button's `aria-controls` equal to the unique ID of the citation below it.
- The profile and navigation appear in both `index.html` and `blog/index.html`. Keep those two sections in sync. Assets on the blog use a relative `../` prefix.
- For a new post, copy `blog/index.html` to `blog/your-title.html` and replace the main section with the article. Update its title, description and canonical URL, and replace the empty state on the blog index with a dated link to the new article.
- Shared styles and progressive enhancements live in `assets/site.css` and `assets/site.js`. Basic navigation, contact links, images and paper links work without JavaScript.
- To regenerate the academic CV after editing `source/CV.tex`, run `pdflatex -halt-on-error source/CV.tex` from the repository root with TeX Live installed.

## Credits

The homepage was written for this repository, with the academic highlights on [Keunhong Park's website](https://keunhong.com/) as a design reference.

- The portrait is retained from Zexuan Meng's previous site.
