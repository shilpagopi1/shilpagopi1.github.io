# Shilpa’s machine learning site

Hugo Extended 0.139.4 and PaperMod v8.0. The theme is a pinned Git submodule.

## Preview locally

Install Git and Hugo Extended (on macOS, `brew install hugo` installs the current release). For identical builds use the version in the workflow.

```sh
git clone --recurse-submodules https://github.com/shilpa-gopi/shilpagopi.github.io.git
cd shilpagopi.github.io
git submodule update --init --recursive
hugo server -D
```

For an existing checkout, start with the submodule command. Open the URL Hugo prints. Omit `-D` to hide drafts. Run `hugo --minify` for a production build in public/.

## Publish an article

1. Run `hugo new content articles/my-topic.md`.
2. Edit the file in content/articles. Set the title, date, a short summary and tags such as `tags: [optimization, theory]`. Use level-two and level-three headings for the table of contents.
3. Preview with `hugo server -D`. The draft on mean squared error demonstrates math, a Markdown table and a fenced Python block.
4. Set `draft: false` and check that the date is not in the future. Commit the article and any images, then push to main. Hugo updates search, tags and RSS during the build.

Set `math: true` to load MathJax from jsDelivr. Use `\(x^2\)` inline and `$$` on separate lines around display equations. Add a language after the opening code fence for highlighting.

For a post with images, use content/articles/my-topic/index.md instead of my-topic.md and place plot.png beside it. Use either form below.

```md
![Description of the plot](plot.png)

{{< figure src="plot.png" alt="Description of the plot" caption="Figure 1. Caption." >}}
```

## Profiles and pages

Edit content/about.md and content/research.md directly. Add verified links to About, for example `[Hugging Face](https://huggingface.co/YOUR_HANDLE)`. For supported icons, append entries under params.socialIcons in hugo.yaml, e.g. `- {name: linkedin, url: 'https://www.linkedin.com/in/YOUR_HANDLE/'}`. The main feed is index.xml and the article feed is articles/index.xml.

## GitHub Pages

Create an empty GitHub repository named shilpagopi.github.io under shilpa-gopi if needed. In Settings → Pages select GitHub Actions as the source. Push main with `git push -u origin main`. The Pages workflow builds and deploys every push to main and can also run manually from Actions.

Expected project URL: https://shilpa-gopi.github.io/shilpagopi.github.io/

For the root URL https://shilpa-gopi.github.io/ use the repository name shilpa-gopi.github.io and update origin, the clone command and baseURL. Deployment takes the actual base URL from GitHub Pages.
