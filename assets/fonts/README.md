# Fonts

All three are self-hosted subsets under the SIL Open Font License 1.1 (full text in `OFL-Archivo.txt` and `OFL-Literata.txt`; the license is identical for Noto Sans CJK).

| File | Source | Kept |
| --- | --- | --- |
| `archivo.woff2` | Archivo, © 2020 The Archivo Project Authors | weight 400–750, width 75–118% |
| `literata.woff2` | Literata, © 2017 The Literata Project Authors | weight 400–600, optical size 12–36 |
| `name-zh.woff2` | Noto Sans CJK SC Bold, © 2014–2021 Adobe | only 史天尧 |

The Latin files keep Basic Latin, common accented letters (é, ü, ñ, ç and similar), dashes, quotes, ×, and super/subscript digits. Characters outside that set fall back to the system font. If you add a name with other letters, regenerate the subsets with `fonttools` (`pip install fonttools brotli`) from the variable fonts on Google Fonts.
