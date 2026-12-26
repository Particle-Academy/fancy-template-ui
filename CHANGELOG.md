# Changelog

All notable changes to `@particle-academy/fancy-template-ui` are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Pre-1.0.** Breaking changes land in MINOR releases until 1.0.0. The version
> number is not yet a compatibility promise, so read this file before upgrading
> a minor.

## [Unreleased]

## [0.4.0] - 2026-12-26

### Changed

- **BREAKING: requires react-fancy 6.34.0 or newer.** Upgrade the host's peer
  to use its shared theme-aware neutral Badge styles.

### Removed

- Redundant local neutral badge color overrides. The shared Badge renders the
  same colors in light and dark, including custom theme tokens.

## [0.3.0] - 2026-12-26

### Changed

- **The "Read-only" badge and the notice for a block kept as written read the kit's `--fancy-*` tokens.** They were a fixed grey. The badge reads `--fancy-surface-muted` and `--fancy-text-soft` (dark: `--fancy-p-neutral-900` and `--fancy-text-soft-dark`); the notice reads the neutral scale (`--fancy-p-neutral-50` to `-950`). **What to do:** normally nothing. With no token set every colour is the same, in light and dark. If your app already sets these tokens, look at a template with an unmapped block once after upgrading.
- **Docs:** the README and `AGENTS.md` say this package is on the Fancy MCP catalog server, which it is. No code changed; nothing to do.

## [0.2.0] - 2026-12-21

### Security

- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

### Changed

- **BREAKING: needs `@particle-academy/react-fancy` 6.33.0 or newer** (peer range `>=6.33.0 <7.0.0`, was `>=6.29.0 <8.0`), the release that added the intent colours used below. **To do:** `npm install @particle-academy/react-fancy@^6.33.0` before or with this upgrade. No prop changed.
- **Every colour follows the theme.** The builder passed fixed hues to react-fancy, which a theme cannot restyle. It now passes intents: problems and preview errors are `danger`; refusals, drift and draft warnings are `warning`; notices, "Required" and the suggestion count are `info`; accepting a suggestion is `success`. The colours a person picks for their document are untouched.

  **What looks different by default:** the Accept button on a suggested change moves from green to emerald. Everything else paints the same hue as before until a theme sets `--fancy-p-*`.
- CI: re-pin org third-party allowlist to 2614224

## [0.1.0] - 2026-11-18

The first release. Owner-approved 2026-11-18 (q_52d2323e, q_b83ac35f).

### Security

- **No prototype pollution through a path or a patch** (CodeQL
  js/prototype-pollution-utility and js/prototype-polluting-assignment, found
  before any release). A field token, list token or item token that is not a
  plain dotted name, or that names `__proto__`, `constructor` or `prototype` in
  any segment, is never offered: `compile` reports it as `FIELD_UNKNOWN` and
  declares nothing, and `sampleData` skips it. Style and page patches (an
  agent's JSON, through the bridge) set only their known keys. An imported
  document's keys are copied as own data properties, so a `__proto__` key in a
  template stays data. `tests/pollution.test.ts` holds every path.

### Fixed

- **A cleared field no longer starts with a line break.** contentEditable keeps a
  lone `<br>` as the placeholder of an empty line; it was read as a typed break,
  so a heading cleared and then given a field chip compiled to a line-break run
  before the field. Breaks at a block's edges are dropped; breaks between content
  are kept. Found by the lab benchmark `template-builder-v1`.

### Added

- **`./core`**, React-free: the builder's source model (a fancy-doc-commons
  `DocTree` of blocks and repeat groups, plus page settings), `compile` to a
  fancy-template envelope (`writer: "fine-print"`, the source under `editor`),
  `openTemplate` (imports a template with no `editor`, keeping anything it
  cannot map as a read-only raw block, byte for byte; reports drift between
  `editor` and `document`), the op reducer with `checkOp` / `applyOp` /
  `invertOp`, and the host block-kind contract (`defineKind`, `required: "once"`,
  `allowInRepeat`).
- **`<TemplateBuilder>`** and its parts, each usable alone: `BlockList`
  (react-fancy `ReorderableGrid`, pointer and keyboard reorder; add and remove,
  with required-once kinds never offered twice and never removable),
  `BlockSettings` (heading, rich text, image, table, divider, spacer, page break,
  repeating section, host kinds' own Settings), `PageSettings` (paper, margins,
  accent, header and footer bands with field and page-number chips),
  `FieldPicker` (fields as chips from the host list; nobody types braces),
  `TemplatePreview` (exact pages from the host's `renderPreview`, the default
  when supplied; a draft view through `renderDraft`, labelled "page breaks may
  differ") and `PendingChanges` (staged agent edits, accepted only by a person).
  Drift between `editor` and `document` is shown and never resolved silently.
  Stable `data-ftb-*` handles on every interactive element; `onActivity` for
  every mutation; undo and redo.
- `applyOnAccept={false}` for proposals from agent-integrations
  `registerTemplateBridge`: Accept calls `onAccept`, where the host calls
  `bridge.confirm(p.id)`, and the op lands once, through the bridge.
- The draft view takes a render prop rather than importing last-word-ui, so
  last-word-ui is not a peer: pass `renderDraft={(doc) => <DocViewer document={doc} />}`.
