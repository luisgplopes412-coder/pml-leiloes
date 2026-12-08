# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working with the owner

The owner does not program. Reply in Portuguese (pt-BR), in plain language, and explain what changed and why without jargon. `PLANEJAMENTO.md` is the living spec: it records every validated decision (✅), open question (🟡) and deferred item (⚪). Read the relevant section before changing behavior, and update it when a decision is made or a feature ships.

## Running / testing

There is no build, package manager, linter or test suite. Everything is plain HTML/JS with no dependencies.

- **App:** open `PML-Leiloes.html` directly in the browser (file://). Reload after edits.
- **Published site:** GitHub Pages serves `main` at https://luisgplopes412-coder.github.io/pml-leiloes/. The repo is public. `index.html` only redirects to `PML-Leiloes.html`, so keep that filename. Pushing to `main` updates the live site.
- **Extension:** load `rfb-extension/` as an unpacked extension in Edge (`edge://extensions` → Developer mode → "Load unpacked"), then reload it there after edits.
- To sanity-check JS syntax without a browser, extract the `<script>` block and run `node --check` on it.

## Architecture

Two parts joined by a JSON file, not by any server:

1. **`rfb-extension/`** (Manifest V3, popup only). `popup.js` calls the public RFB auction API (`https://www25.receita.fazenda.gov.br/sle-sociedade/api/`: `editais-disponiveis`, `edital/{edle}`, `lote/{edle}/{nr}`) with `credentials: "omit"` and limited concurrency (`pool`). It flattens the lots and downloads `rfb-lotes-<edle>.json` or `rfb-lotes-multi.json`. The API map and quirks are documented in PLANEJAMENTO.md §10. For example, `possuiImagens` is unreliable, so photos come from the lot detail call. Image URLs on `storagegw.estaleiro.serpro.gov.br` are public.
2. **`PML-Leiloes.html`**: a single file (CSS + markup + one inline `<script>`) with two tabs that share nothing except helpers:
   - **Apartamentos** (`#view-apto`): a pipeline of judicial-auction apartments. The state is an array `records`, kept in `localStorage["pml_leiloes_v1"]`. `calc(r)` holds the financial formulas (PLANEJAMENTO §4). The table is driven by the `COLS` definitions: sorting, filters and footer totals (`SUM_KEYS`) all come from it. Also includes comments per record and Export/Import as JSON.
   - **Leilões RFB** (`#view-rfb`): screening of Receita Federal lots. The state is `rfbRecords`, kept in **IndexedDB** (`pml_leiloes_db`), because localStorage ran out of quota. `rfbInit` migrates the old `localStorage["pml_rfb_v1"]` data once. It has two views: a table (`RFB_COLS`/`rfbRender`) and a photo gallery (`gal*`), plus a lightbox (`lb*`), a deadline radar and `.ics` calendar export. `rfbImportLotes` consumes the extension's JSON. The record id is `rfb_<edle with / → _>_<nrAtribuido>`, so re-importing updates lots in place and keeps the user's `decisao`/`atratividade`.
   - UI state (active tab, RFB view) is saved in `localStorage["pml_ui_v1"]`. Last-backup timestamps are in `localStorage["pml_backup_v1"]`.
   - Shared UI helpers: `showToast(msg, undoFn)` shows a bottom notice with an optional "Desfazer". Prefer it over `confirm()` for reversible actions. `wireMenuEl(btn, menu)` and `closeMenus()` handle dropdown menus.
   - The lot sheet (lightbox) autosaves through `lbAutoSave`. Its ←/→ navigation uses `lbState.list`, a snapshot taken when the sheet opens.
   - RFB functions use the `rfb`/`gal`/`lb` prefixes. Unprefixed functions belong to the apartments tab.

Constraints to preserve:
- The DOM is built with `createElement`/`textContent`, never `innerHTML`. This was reviewed for XSS, so keep it that way, since imported data is untrusted. Links go through `safeHref`.
- Changing a record's shape must stay compatible with data already saved in users' browsers and with older export files. There is no schema version.
- The RFB attractiveness score is 1 = most attractive. Margin is computed over the amount invested.

`rfb-extension-recon/` was a one-time tool used to discover the API structure. Per PLANEJAMENTO §10 it is obsolete and can be removed.
