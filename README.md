# Xavier Barker · xavvfx.com

GitHub Pages serves the generated files from the root of main. Keep CNAME and .nojekyll in place.

Edit the Hugo source in [_hugo](_hugo/README.md). From the repository root, preview with `hugo server --source _hugo`. To publish, run the following with Hugo 0.164.0, review the diff, then commit and push both the source and generated files.

```sh
hugo --source _hugo --panicOnWarning && cp -R _hugo/public/. .
git status --short
```

Remove obsolete generated pages explicitly when retiring URLs.
