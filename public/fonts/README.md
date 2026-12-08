# Self-hosted fonts

| Family | Weights | Files | Source | Licence |
|---|---|---|---|---|
| Inter | 400, 500, 600, 700 | `inter-latin-*-normal.woff2` | `@fontsource/inter` 5.3.1 (The Inter Project Authors, github.com/rsms/inter) | SIL Open Font License 1.1, see `LICENSE-Inter-OFL.txt` |
| Manrope | 700, 800 | `manrope-latin-*-normal.woff2` | `@fontsource/manrope` 5.3.2 (The Manrope Project Authors, github.com/googlefonts/manrope) | SIL Open Font License 1.1, see `LICENSE-Manrope-OFL.txt` |

Only the Latin subset is included. The `@font-face` rules are in `public/css/tokens.css`.
A browser downloads a file only when a page actually uses that family and weight.

The OFL allows the fonts to be used, embedded and redistributed with this website, as long as the
licence files stay next to the fonts and the fonts are not sold on their own.
Neither licence declares a Reserved Font Name.
