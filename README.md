# Nirry Labs

[Contributors and attribution policy](CONTRIBUTORS.md) · Before committing, check the lab identity and credit each assistant that materially shaped the change.

Static site at https://nirry.net, served from the root of main by GitHub Pages. No build step.

- The homepage and Experiments share lab.css. The homepage forwards previous portfolio fragments to Projects.
- Research contains dated plans, related work, and public data extracts. Keep drafts distinct from completed papers. Record revisions in the Atom feed and verify the CSV against the original experiment. Never stage raw run data, hidden checks, private research instructions or unpublished control logic, including in scripts and downloads.
- Experiments contains public study summaries and tables. Add a sidebar link and a matching article in the same order for each record. Use the visible data-kind labels for model behavior, instrument calibration and offline replay as appropriate. The filters read these labels directly. Include sample sizes in table and figure captions, flag illustrative previews and retain original precision in the accounting details. Keep original receipts, private materials and unreviewed output outside the site. Distinguish quotes, recorded costs and missing usage. Avoid counting repeat controls twice.
- Test Kit lists what each test looks for and its scope, with small versions people can paste into any AI. Keep project files, hidden checks and their answers off the page.
- Projects includes the Lype embed, Fourfold link, platform showcases and open tools.
- Journey keeps the full journal and interactive evidence cards.

Contact uses direct email links. Keep the confidential-material warning and test links without sending messages.

Preview the repository root locally with `python3 -m http.server -b localhost`. Before publishing, run the publication check and verify the affected pages on desktop and mobile.

```
python3 -I tools/publish-check.py index.html research/* experiments/index.html test-kit/index.html projects/index.html journey/index.html contact/index.html lype/index.html sibling/index.html
```

Pushing to main publishes the site.

## Research releases

Keep plan.txt equal to the newest dated plan snapshot. Give each version a new filename and a permanent entry in the research page and feed. Preserve earlier snapshots and Atom IDs. Check the downloadable BibTeX against the inline citation, including its version-specific URL. Only drafts have draft citations.

Keep the study’s reserved NL-PR and NL-TR anchors stable. On approval of a registration or report, replace the planned fields for that record with the verified version, lock or release time in UTC, and a link to the version DOI on Zenodo. Add a matching citation and link to the reviewed reproduction manifest and immutable GitHub release when available. Only link an ORCID verified for the lab’s public author identity.

For every lock, report, revision or erratum, add an Atom entry with a unique permanent ID, a version-specific destination, a title, a summary and a UTC update time. Advance the feed timestamp. Link each dated correction to the affected version and retain the original. Never announce a planned record as released.
