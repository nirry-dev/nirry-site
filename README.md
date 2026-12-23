# Nirry Labs

Static site at https://nirry.net, served from the root of main by GitHub Pages. No build step.

- The homepage and Experiments share lab.css. The homepage forwards previous portfolio fragments to Projects.
- Research contains dated plans, related work, and public data extracts. Keep drafts distinct from completed papers. Record revisions in the Atom feed and verify the CSV against the original experiment. Never stage raw run data, hidden checks, private research instructions or unpublished control logic, including in scripts and downloads.
- Experiments contains public study summaries and tables. Add a sidebar link and a matching article for each new study. Keep original receipts, private materials and unreviewed output outside the site. Distinguish quotes, recorded costs and missing usage. Avoid counting repeat controls twice.
- Test Kit lists what each test looks for and its scope, with small versions people can paste into any AI. Keep project files, hidden checks and their answers off the page.
- Projects includes the Lype embed, Fourfold link, platform showcases and open tools.
- Journey keeps the full journal and interactive evidence cards.

Serve the repository root locally with `python3 -m http.server --bind 127.0.0.1`. Before publishing, run the publication check and verify the affected pages on desktop and mobile.

```
python3 -I tools/publish-check.py index.html research/* experiments/index.html test-kit/index.html projects/index.html journey/index.html contact/index.html lype/index.html sibling/index.html
```

Pushing to main publishes the site.
