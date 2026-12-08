# Requirements (Lean)

## Intent Check
- **User request**: Build a simple Hello World page that shows the Take Ownership brand colors from `docs/BRAND.md`.
- **Request type**: New Feature (standalone page).
- **Scope estimate**: Single component (one page).
- **Complexity estimate**: Trivial.
- **Detail level**: Lean (explicitly requested by the user).

## Requirements
1. A page titled with a Hello World heading for Take Ownership.
2. Shows the brand colors from `docs/BRAND.md`: Sea Green `#06D6A0`, Marigold `#FFC145`, Coral `#F78C6B`, Cerulean `#118AB2`, Raspberry `#EF476F`, Midnight `#073B4C`, Sea Mist `#CDD8DB`, plus light/dark surfaces (`#F0F4F5`, `#04232E`).
3. Uses the brand fonts from Google Fonts: Instrument Sans (headings/body), Instrument Serif (accent), JetBrains Mono (numbers/identifiers).
4. Follows brand surfaces: light-mode background `#F0F4F5`, white rounded panels, no borders on panel edges, Midnight ink.
5. Static, self-contained page — no backend, no data, no build tooling needed for this request.

## Non-Functional Requirements
- Opens directly in a browser with no server.
- Money/labels not applicable; no console errors.

## Summary
One static HTML page (inline CSS) at the repo root, showing a Hello World heading and the brand palette as swatches with names and hex codes, styled per the brand.
