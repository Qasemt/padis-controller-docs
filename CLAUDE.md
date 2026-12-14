# CLAUDE.md — Padis Controller Docs

Installer guide for **Padis Controller** (access-control board). Jekyll site on GitHub Pages
(`remote_theme: jekyll/minima`, RTL layout in `_layouts/base.html`), built by
`.github/workflows/jekyll-gh-pages.yml`. Source of truth for behavior is the app repo
`../PadisController` — read the code before you describe a screen or a rule.

## Audience and language

- Readers are **installers on customer sites**, not developers. They act; they do not need internals.
- Write in **Persian**, ~80% ASD-STE100: short sentences, one instruction per sentence,
  imperative steps, numbered procedures, one term per concept.
- Keep UI labels, file names and technical names (Device, Door, GPIO, Wiegand, Interlock,
  Anti-passback) in English, exactly as the web UI shows them.
- Put a warning **before** the step it applies to.

## Never publish

The site is public. Do not write: default passwords, license generation details, SSH access,
secret keys, internal API details beyond what an installer needs.
Write "رمز را از فروشنده بگیرید" instead of a password.

## Page skeleton

Front matter `title` = the H1. One H1 per page. `---` between top-level sections.
End with the link back to `index.md`. A new page needs a row in the `index.md` table.

Callouts:

```html
<div class="callout warning" markdown="1">
**هشدار:** ...
</div>
```

Classes: `note`, `warning`, `danger`. Remove `<span class="draft-badge">` when a chapter is done.

## Images

| Kind | Folder | Source |
|---|---|---|
| UI screenshots | `assets/screenshots/<chapter>/` | Real app in SIMULATED mode, WebP, width ≤ 1200 px |
| Wiring and flow diagrams | `assets/diagrams/` | Hand-made SVG from the board schematic. Never AI. |
| Concept illustrations | `assets/illustrations/` | AI image from a prompt in `image-prompts.md` |

- One screenshot per **screen**, not per click. Put numbered markers on it; each number = one step.
- Use `<figure><img src="..." alt="..." width="90%"><figcaption>...</figcaption></figure>`.
- AI prompts always say "no text, no labels, no logos".

## Unknowns

Never invent terminal numbers, voltages, currents or part models. Use `<!-- TODO: confirm -->`
and list the open question in the reply.

## Version

`_config.yml` `app_version` = the app version the screenshots match. Update it when you refresh screenshots.
