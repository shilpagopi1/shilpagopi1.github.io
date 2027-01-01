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

Open `/paper-trails/` with the Hugo server running. To open a filtered timeline, use `/paper-trails/?domain=Decision+Making&theme=Calibration`. The timeline works without JavaScript. Filters, diagrams and the concept map use `assets/trails.js`.

1. Add a concept to `data/concepts.json` under a unique lowercase slug. Include a unique label, domains, themes, idea, limitation and diagram. Each diagram string is a row. Separate columns with two spaces on either side of a vertical bar. Use `["edge-filter"]` for the interactive CNN example and `["clip-matrix"]` for the CLIP retrieval example. Reserve the empty array for Bag of Words.
2. Add each publication once to `data/trails.json`. Use a unique ID, earliest public year, title, citation, primary URL and a nonempty list of concept slugs. The first concept supplies the timeline explanation, domains and themes. Domains describe the field (e.g. Language) and themes describe the method or question (e.g. Fine-tuning). All linked concepts list the publication. The optional kind supports `Technical report`, `Report record`, `Textbook`, `Doctoral thesis` and `Model release`. The default is `Research paper`.
3. Connect concepts in `data/trailmap.yaml`. Use a path for a sequence of concepts, branches for alternatives and follow for lists of successors. Two inputs can meet at a bridge label. Reuse a concept in several paths without copying its data.
4. Run `hugo --minify` and check both views. For example, select Language and Fine-tuning, then switch to the concept map. Matching nodes should be highlighted. The template is `layouts/paper-trails/single.html` and page styling lives in `assets/css/extended/trails.css`.
