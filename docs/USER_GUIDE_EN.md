# mTRANSLATOR: user guide

Version 2.0.2 · macOS 15 or later · Apple Silicon

mTRANSLATOR translates Skyrim, Fallout 4 and Starfield mods on a Mac. It is inspired by xTranslator (McGuffin).

## Install and open a file

1. Unzip the file from the GitHub releases (or Nexus Mods) and move `mTRANSLATOR.app` to Applications.
2. Click **Open a file** (⌘O) or drop an `.esp`, `.esm` or `.esl` plugin on the window. MCM texts (`.txt`) and `.strings`, `.dlstrings` and `.ilstrings` tables open too.
3. To try it without a file, open one of the three demo projects.

![Welcome screen](img/accueil-en.png)

## The window

Pick the translation language top right. The list shows the original on the left and the translation on the right, with game tags highlighted. The editor at the bottom shows the selected line.

**Simple** mode shows the essentials. **Expert** mode adds the FormID, type and EditorID columns and every tool.

![Editor](img/editeur-en.png)

## Translate a line

| Color | Status |
|---|---|
| Green | translated and validated |
| Orange | partial, to review |
| Red | not translated |
| Blue | identical to the original |

- F10 (or **Validate and next**) validates and jumps to the next untranslated line. Up and down arrows move between lines.
- Click a tag under the original to insert it. A warning flags missing or changed tags.
- **Identical** keeps the original, **Clear** empties the translation, **Undo** puts the selected line back to untranslated.
- Every validated line goes into the local memory and is reused on your next mods.

## Machine translation

**Auto-translate** opens the engine and scope choice.

| Engine | Key | Note |
|---|---|---|
| Google | none | free, default engine |
| DeepL | yours | 500,000 characters a month on the free plan; when the quota is gone, Google takes the rest |
| Gemini | yours | key from aistudio.google.com, limited quotas |

Clicking **Start translation** sends the texts to the chosen service. The game's official names come from your SST dictionaries and are applied to French only.

![Machine translation](img/auto-en.png)

## Dictionaries

- On a plugin opened from disk, point the **Suggestions** panel to your xTranslator dictionary folder once, with its folder icon.
- **Known translations** fills the list: exact matches are validated, close ones are left for review.
- **Tools > Dictionaries** creates an SST and shows the local database.
- Do not use **Scan a folder** on xTranslator `.sst` files: they are binary and would fill the database with unreadable entries.

![Dictionaries](img/dictionnaires-en.png)

## Batch translation

1. Add the plugins (or drop several on the window) and pick an output folder other than theirs.
2. Choose the outputs: translated plugin, `_FR.sst` dictionary. **Complete with machine translation** is ticked by default: untick it to send no text.
3. Click **Lancer** (this button stays in French), then **Open** to review a plugin in the editor.

![Batch](img/lots-en.png)

## Review

**Find and replace** (Translation menu) supports case, whole word and regular expressions, and the last replacement can be undone. **Tools > Statistics** shows progress and a TXT report.

## Compare two versions

When the author updates the mod, open the old version with your translations, then **Tools > Compare versions**.

1. **Plugin or SST…** picks the new version of the plugin (or MCM text), or an SST dictionary. **Export file…** reads a JSON, CSV, XML, TXT or XML-format SST file.
2. Lines are matched by identifier (type, field, FormID, or the `$` key of MCM texts). The window counts added, changed, removed and identical lines.
3. **Merge** applies the result.

- With a new plugin version, the project moves to that file and your translations follow. A line whose original changed keeps its translation, marked for review (orange). Translations of removed lines do not follow: export them first.
- With an export, only the translations are taken into the open plugin. No line is removed.
- A validated translation is replaced only if you tick the box.

![Comparison](img/diff-en.png)

## Save and export

- ⌘S writes the translated plugin where you choose. If you overwrite a file, the old version is kept as `.bak`.
- **File > Export**: SST dictionary, MCM text, CSV, JSON or translated plugin.
- In Expert mode, the **Save** menu also exports and imports xTranslator XML.
- Script strings (VMAD) are hidden. The **Script strings** filter in Expert mode shows them: only translate text that appears in game.

## Languages, shortcuts, updates

The interface comes in English, French, Italian and Spanish. It follows the Mac's language; the **Language** menu sets another one.

| Shortcut | Action |
|---|---|
| ⌘O, ⌘S | open, save |
| F10 | validate and next |
| ↑ ↓ | previous, next line |
| ⌘+, ⌘−, ⌘0 | interface zoom |
| ⌃⌘F | full screen |

The app looks for a new version on GitHub once a day. The update window shows the notes and offers to install and relaunch, postpone or skip the version.

## If something goes wrong

- No suggestions: open the plugin from disk, then choose the dictionary folder.
- Key rejected: check the key with the button next to the field, and your connection.
- **Lancer** greyed out: add a plugin, pick an output and a folder other than the plugins' and dictionaries' folders.

## Your data

Plugins and dictionaries stay on the Mac. Only the texts sent to machine translation leave it. DeepL and Gemini keys are kept on this Mac.

## Help and license

[Skyrim Mac Toolkit Discord](https://discord.gg/jRS4rvynx6) · [GitHub](https://github.com/starbudweiser/mTRANSLATOR/issues) · MIT license, no warranty.
