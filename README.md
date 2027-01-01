# Shilpa’s machine learning site

Hugo Extended 0.135.0 and PaperMod v8.0. The theme is a pinned Git submodule.

## Preview locally

Install Git and Hugo Extended 0.135.0 from https://github.com/gohugoio/hugo/releases/tag/v0.135.0. PaperMod v8.0 uses site.Social, which triggers a build error starting in Hugo 0.136.0.

```sh
git clone --recurse-submodules https://github.com/shilpagopi1/shilpagopi1.github.io.git
cd shilpagopi1.github.io
git submodule update --init --recursive
hugo server -D
```

For an existing checkout, start with the submodule command. Open the URL Hugo prints. Omit `-D` to hide drafts. Run `hugo --minify` for a production build in public/.

## Publish an article

1. Run `hugo new content articles/my-topic.md`.
2. Edit the file in content/articles. Set the title, date, a short summary and tags such as `tags: [optimization, theory]`. Use level-two and level-three headings for the table of contents.
3. Preview with `hugo server -D`.
4. Set `draft: false` and check that the date is not in the future. Commit the article and any images, then push to main. Hugo updates search, tags and RSS during the build.

Set `math: true` to load MathJax from jsDelivr. Use `\(x^2\)` inline and `$$` on separate lines around display equations. Add a language after the opening code fence for highlighting.

For a post with images, use content/articles/my-topic/index.md instead of my-topic.md and place plot.png beside it. Use either form below.

```md
![Description of the plot](plot.png)

{{< figure src="plot.png" alt="Description of the plot" caption="Figure 1. Caption." >}}
```

## Research articles

The article archetype includes `{{< article-info >}}`. Keep it at the end of the article or move it into the reproducibility section. It generates a BibTeX citation using the article title, year and public URL.

- Set `project: theory-lab` on an article to associate it with content/research/theory-lab.md. Set `repository` on the project to the public implementation URL.
- When you revise an article, add or change `lastmod: YYYY-MM-DD` in its front matter. Use the actual revision date and keep the original publication date. Later dates appear in the article information block.
- The About contact links and homepage icons use the LinkedIn and email entries in `params.socialIcons`. These are public.

## Profiles and pages

Edit content/about.md and content/research/theory-lab.md directly. Add verified links to About, for example `[Hugging Face](https://huggingface.co/YOUR_HANDLE)`. For supported icons, append entries under params.socialIcons in hugo.yaml, e.g. `- {name: linkedin, url: 'https://www.linkedin.com/in/YOUR_HANDLE/'}`. The main feed is index.xml and the article feed is articles/index.xml.

## GitHub Pages

In Settings → Pages select GitHub Actions as the source. Push main with `git push -u origin main`. The workflow builds and deploys each push to main.

The site will be available at https://shilpagopi1.github.io/ after deployment. The workflow reads the base URL from GitHub Pages.

## Paper Trails

Open `/paper-trails/` with the Hugo server running. The timeline works without JavaScript. Search, diagrams and the concept map use `assets/trails.js`.

1. Copy a record in `data/trails.json`. Give it a unique lowercase slug in `id`, a short map label, a numeric year, a topic and a primary paper URL. Use the earliest public version for the year. Include the key idea and a limitation. Set `kind` to `Technical report` or `Model release` when appropriate. The default is `Research paper`. Hugo sorts the timeline and creates topic filters automatically.
2. Each string in `diagram` is a row. Use two spaces on each side of a vertical bar to split a row into columns. Keep labels short. The empty array is reserved for the Bag of Words chart.
3. Add the ID to `data/trailmap.yaml`. A path is a sequence of nodes. Optional branches fan out from its last node. Use `follow` to add a successor below a branch. For a converging path, set two `inputs` and a `bridge` label before the branches. Optional architecture labels appear under the method name.
4. Run `hugo --minify` and check both views. The template is `layouts/paper-trails/single.html`. Page-specific styling lives in `assets/css/extended/trails.css`.
