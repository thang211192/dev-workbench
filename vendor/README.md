# Bundled libraries

`workbench-data.js` is a browser ES module produced with esbuild 0.28.2. Its entry point re-exports `parse5@8.1.1` parse, `css-tree@3.2.1` parse and generate, `js-beautify@2.0.3` css_beautify from `js/lib/beautify-css.js`, `qrcode-generator@2.0.4` default, and `diff@9.0.0` diffLines. The build uses `--bundle --format=esm --minify --legal-comments=inline`. License materials for the libraries and bundled dependencies are included here.

`axe.min.js` is copied from `axe-core@4.14.1`. The extension executes the packaged copy on demand in the isolated world.
