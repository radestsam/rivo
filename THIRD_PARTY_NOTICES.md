# Third-Party Notices

Rivo ships these third-party files inside the extension package.

| Component                                                      | Version              | License                   | Files                             |
| -------------------------------------------------------------- | -------------------- | ------------------------- | --------------------------------- |
| [Estedad](https://github.com/aminabedi68/Estedad)              | 8.5                  | SIL Open Font License 1.1 | `public/fonts/estedad/`           |
| [Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) | 2.015                | SIL Open Font License 1.1 | `public/fonts/noto-sans/`         |
| [Preact](https://preactjs.com)                                 | see `pnpm-lock.yaml` | MIT                       | bundled into `chunks/newtab-*.js` |

Each font folder holds its `OFL.txt`, which is shipped next to the font.

## Font changes

- **Estedad:** the upstream variable web font `Estedad[wght].woff2`, unchanged.
- **Noto Sans:** made from the upstream `NotoSans[wdth,wght].ttf`. The width axis is
  fixed at 100, the weight axis is limited to 300–700, and the glyphs are cut down to
  Latin and Latin Extended, then saved as WOFF2. The commands are in
  [docs/architecture.md](docs/architecture.md#fonts). The Reserved Font Name rules of
  the OFL do not apply: neither font declares one.
