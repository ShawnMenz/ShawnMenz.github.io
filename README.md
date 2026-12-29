# Zexuan Meng · Academic Homepage

[Website](https://shawnmenz.github.io/) · [Publications](https://shawnmenz.github.io/#publications) · [Blog](https://shawnmenz.github.io/blog/) · [CV](https://shawnmenz.github.io/CV.pdf)

**Version 3** brings my profile, news and publications together on a two-column homepage. The blog uses the same layout, with one Markdown file per article.

## Preview locally

With Git, Python 3 and [Pandoc](https://pandoc.org/) installed, **double-click [Preview.command](Preview.command) in Finder** on macOS. The blog opens in your browser.

Keep the terminal open. Save changes in `blog/`, then refresh the browser. Restart the preview after editing the homepage, shared styles or CV. Press **Control+C** in the terminal to stop the server.

From the repository root, `python3 scripts/build_site.py --preview` starts the same preview. Omit `--preview` to build offline and open `_site/index.html` directly. Each build replaces `_site/`.

## History and credits

Version 2 used Hugo and the LoveIt theme for English and Chinese pages. Version 1 used Bootstrap and drew inspiration from Jekyll. The [earlier changelog](https://github.com/ShawnMenz/ShawnMenz.github.io/blob/fa0aceeb4e2add9b00b756bc6de0b334ac542503/README.md) documents those releases.

[Keunhong Park’s website](https://keunhong.com/) inspired the presentation of academic highlights in Version 3. The portrait comes from my previous site.

Images in `img/` are © Zexuan Meng. Permission is required for reuse.
