<div align="center">

<img src="icons/icon-192.png" width="96" height="96" alt="">

# خێرانووس · Kheranus

**Learn to type Kurdish (Sorani) fast, one poem at a time.**

یاری خێرانووس: مەشقی نووسینی کوردی لەسەر تەختەکلیل لەگەڵ زیاتر لە ٨٧٠٠ شیعری کوردی

### [▶ Play now at kheranus.web.app](https://kheranus.web.app)

<img src="img/readme/preview.webp" alt="Kheranus on a computer and on a phone: a Kurdish poem being typed, with speed and accuracy shown below it" width="900">

</div>

## How to play

Type the poem on the screen. Each letter you type turns dark when it is right and red when it is wrong. The letter to type next is marked in amber, and on a computer the key for it lights up on the on-screen keyboard.

The clock starts with your first key. When the time is up, or when you reach the end of the poem, you see your results: words per minute, characters per minute, accuracy, mistakes and your best score.

### چۆنیەتی یاری کردن

شیعرەکەی سەر شاشەکە بنووسە. هەر پیتێک بە ڕاستی بینووسیت ڕەش دەبێت و ئەگەر هەڵە بێت سوور دەبێت. پیتی داهاتوو بە ڕەنگی زەرد دیاری کراوە. کاتژمێرەکە بە یەکەم پیت دەست پێدەکات و لە کۆتاییدا خێرایی و وردیی نووسینەکەت دەبینیت.

## Features

- **More than 8,700 poems** by 116 Kurdish poets, from the classics to modern poetry. Play a random poem, or choose a poet, a book and a poem from the collection.
- **Timed or free rounds.** Play for 15 seconds, 30 seconds, 1 minute or 2 minutes, or pick *free* mode and type the whole poem at your own pace. Each mode keeps its own best score.
- **Live stats.** Words per minute, characters per minute, accuracy, mistakes and the time, updated as you type.
- **Any keyboard works.** Type with a Kurdish keyboard layout, or with an English one: the game turns each key into the Kurdish letter on the same key. On a phone, play with your phone's own keyboard.
- **On-screen keyboard** that shows the next key to press, and the Shift key when it is needed.
- **Light and dark themes.** Follows your device by default, or choose one yourself.
- **Install as an app.** Add it to your home screen on Android, iPhone or a computer. Poems you have played work offline.
- **Forgiving about spelling.** Letters that look the same but have different codes (ھ and ه; ي, ى and ی; ك and ک) count as the same letter, as do Arabic-Indic and Western digits.

<div align="center">
<img src="img/readme/phones.webp" alt="Kheranus on phones: typing a poem in dark mode, the results after a 15-second round, and the install-as-app prompt" width="900">
<br><br>
<img src="img/readme/themes.webp" alt="Kheranus in light mode and in dark mode" width="900">
</div>

## Run it locally

The game is plain HTML, CSS and JavaScript, with no build step and no dependencies. It loads its poems over HTTP, so opening `index.html` straight from disk won't work. Serve the folder instead:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>. The VS Code *Live Server* extension works too.

The offline cache (service worker) only turns on over HTTPS, so it stays out of your way while you develop locally.

## Deploy

| Where | Address | How it updates |
| --- | --- | --- |
| Firebase Hosting (main) | <https://kheranus.web.app> | Run `firebase deploy --only hosting` |
| GitHub Pages (mirror) | <https://mkanabi.github.io/kheranus/> | Automatically on every push to `main` |

When you change any file the game caches, raise `CACHE_VERSION` in [sw.js](sw.js) so returning players get the new version.

## Poems

The poems the game plays are in [data/](data/):

| File | Contents |
| --- | --- |
| `data/index.json` | Every poet, with their data file and number of poems |
| `data/poets/pNNN.json` | One poet: their books, and each book's poems (title and text) |

The game loads `index.json` first, and a poet's file only when it needs one of their poems.

To fix or add a poem, edit the poet's file in `data/poets/`, then run the clean-up script:

```sh
node tools/build-data.mjs
```

It works on the files in `data/` in place and makes the text typable on a Central Kurdish keyboard: it replaces look-alike Arabic and Persian letters with the Kurdish ones, removes diacritics and invisible marks, fixes the old spelling of ە, drops poems that are too short to play, and lists any characters left that the keyboard cannot type. It is safe to run again on data it has already cleaned.

The original collection, one text file per poem, is kept in [شیعرەکان/](شیعرەکان/) for reference. The game does not read it.

## Project structure

```text
index.html         The page and all of its dialogs
style.css          All styles, with the light and dark themes
js/app.js          Game logic: typing, timing, stats, poem menu, modes, install prompt
sw.js              Service worker for offline play
manifest.json      Install-as-app settings
data/              The poems the game plays (built by tools/build-data.mjs)
شیعرەکان/          The original poem collection (for reference)
tools/             The poem clean-up script
icons/, fonts/     App icons and the IRAN Bold font
firebase.json      Firebase Hosting settings
```

## License and credits

- **Code and poems:** [MIT License](LICENSE).
- **Poems:** from the [Allekok (ئاڵەکۆک)](https://github.com/allekok/allekok-poems) collection, cleaned up and corrected for this game. Allekok's own license lets everyone use, copy, modify and publish its texts without any condition. If you find a mistake in a poem, please [get in touch](mailto:mkanabi@protonmail.com).
- **Font:** *IRAN Bold* is © fontiran.com and is not covered by this repository's license.

Made by Mohammed Kanabi.
