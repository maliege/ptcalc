# Changelog

All notable changes to PTCalc are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/). Every release is archived on Zenodo; the concept DOI
[10.5281/zenodo.22894811](https://doi.org/10.5281/zenodo.22894811) always resolves to the latest version.

Work in progress lives on the `dev` branch; `main` is what runs on https://ptcalc.net and https://ptcalc.tr.

## [Unreleased]

### Changed

- Alcohol dilution: the "Limitations" section of the short guide on the tool page now states the temperature range
  (−20 to 40 °C) and that below 0 °C the OIML tables cover only mixtures that stay liquid.
- Validation documentation for the alcohol dilution tool (`docs/validation/alcohol-dilution/`, PTC-VAL-ALC-00…07)
  brought up to date with 1.3.0. The gap list in the plan now carries a status column (E-1, E-2, E-6, E-7, E-8 and
  E-9 resolved; E-3, E-4 and E-5 open), read from one place (`tools/validation-docs/gaps.js`). The functional and
  design specifications describe the version line, the printable record, the ambiguous-entry warning and the
  freezing-region warning as implemented; the code review report has a supplementary review of the changes since
  the first review and a checklist for comparing the liquid-region limits with the printed OIML tables; the OQ
  test steps for these functions (IQ-03, OQ-15, OQ-18, OQ-22, OQ-23) are written out with expected texts and values.

## [1.3.0] - 2026-12-03

Zenodo: [10.5281/zenodo.24784881](https://doi.org/10.5281/zenodo.24784881)

### Added

- Alcohol dilution: warning when the strength–temperature combination is outside the liquid region of the
  OIML R 22 tables (a low-strength mixture below 0 °C may be frozen). The limit is the lowest strength printed
  in Tables I and II for each whole degree from −20 to −1 °C (`OimlLiquidRange` in `PTCalc.Core`); between whole
  degrees the colder column applies. The calculation is not blocked (URS-ALC-INP-10).
- Alcohol dilution: the software version and the short commit ID are shown under the inputs, so a result can be
  traced to a release (URS-ALC-OUT-04). `BuildInfo` in `PTCalc.Core` reads both from the assembly.
- Alcohol dilution: printable calculation record. "Print" on a result opens the browser print dialog with a
  one-page record instead of the screen layout: calculation type, date and time in the user's time zone, software
  version and commit, method reference (OIML R 22), inputs as entered and as read, results, warnings, page
  numbers, and name/signature/date fields for the person who calculated and the person who checked
  (URS-ALC-OUT-03). The record belongs to the result on screen and is discarded when an input changes. "Save as
  PDF" in the print dialog gives a file.
- Alcohol dilution: an entry with a single separator followed by exactly three digits ("1,000" or "1.000") is
  still read as a decimal number (1), but the page now states how it was read and how to write a thousand
  (URS-ALC-INP-02). `NumericCellParser.IsAmbiguousGrouping` in `PTCalc.Core`.
- **Work files open with a double-click (`.ptcalc`).** The phase diagram tool now saves its work file with the
  PTCalc-specific extension `.ptcalc` (content is still JSON, with a new `app` field naming the tool). The web app
  manifest registers the extension (`file_handlers`), so an installed PTCalc opens a double-clicked file in the
  right tool with the data loaded, through the new "Open file" page (`/open-file`), which also explains the
  steps. This works in desktop Chromium browsers (Chrome, Edge) with the site installed as an app; in Firefox,
  Safari and on mobile the file pickers remain the way to open a file. ptcalc.net and ptcalc.tr are separate
  installations. Older `.json` work files still open from the file pickers ([#21](https://github.com/maliege/ptcalc/issues/21)).

## [1.2.0] - 2026-11-26

Zenodo: [10.5281/zenodo.24558765](https://doi.org/10.5281/zenodo.24558765)

### Added

- **Phase diagram: adding data by clicking on the diagram.** A drawing mode (pencil button) with "New point",
  "New line" and "New polygon" tools writes the composition at each click to the grid as a new row, in groups
  named "Point 1", "Line 1", "Polygon 1"; additions are shown as a dashed preview, "Undo" removes the last
  point and "Done, calculate" leaves the mode and calculates. Clicks map through the visible region, so points
  can be placed precisely while zoomed.
- **Phase diagram: per-group closing type.** Each group can override the general closing setting (close polygon,
  minimum-value closing, edge closing) from the group panel; drawn polygons are closed as drawn. Stored with the
  group style (`GroupStyle.CloseType`); "Reset to default" in the panel resets the style but keeps the closing.
- **Pseudo-ternary phase diagram: visible region (partial ternary diagram).** A lower limit can be set for each
  component (Oil ≥ o₀, Surfactant ≥ s₀, Water ≥ w₀). The region is an equilateral triangle of side
  100 − (o₀ + s₀ + w₀) facing the same way as the full triangle; the frame stays fixed, the region is enlarged to
  fill it, the axes are relabelled for the new range and the tick interval scales with the side. Phase regions
  are clipped to the frame and points outside the region are hidden. Area and centroid are still computed in
  the full triangle.
  - Lower-limit fields on the Chart tab, with validation (non-negative, side of at least 5 points).
  - "Fit to data" chooses the smallest triangle that contains all points and regions with a 2-point margin;
    "Full triangle" resets the view.
  - Zoom buttons on the diagram zoom about the centre of the visible region.
  - Ctrl/⌘ + mouse wheel (or a touchpad pinch) zooms while keeping the composition under the cursor in place;
    while zoomed, dragging pans the region. The browser previews the change immediately and the server redraws
    the axes once the gesture settles.
  - The visible region is saved in the browser and in the `.json` work file, and "Download SVG" exports the
    diagram as shown, so a partial ternary diagram can be used directly in a publication.
- Composition read-out (Oil / Surfactant / Water, %) under the cursor on the phase diagram.
- **Phase diagram appearance list** on the Diagram tab: font (system, Arial, Times New Roman, Georgia),
  background (page theme, white, transparent), title size / weight / colour, a colour per axis (line, ticks,
  labels, title and grid), axis title and tick label sizes, axis and tick widths, tick length, grid on/off,
  width, opacity and style (solid, dashed, dotted), data point radius and outline, centroid on/off, radius and
  colour. Values are clamped so that texts stay inside the drawing, which grows in height for large fonts;
  the settings are saved with the work and the downloaded SVG uses them (`TernaryAppearance` in `PTCalc.Core`).
- `TernaryRange` in `PTCalc.Core` (mapping, ticks, zoom about a point, fit to data) with unit tests.
- Validation documentation for the alcohol dilution tool, written as if for a health-authority inspection
  (`docs/validation/alcohol-dilution/`, Word): validation plan, user requirements, GxP/Annex 11/Part 11
  assessment, FMEA, functional and design specifications, code review report and IQ/OQ/PQ protocols, with
  role-based signature blocks. The documents are generated by `tools/validation-docs/`, which also contains an
  independent reference calculation and a comparison of the compiled library against it.

### Changed

- Phase diagram: the default closing is now "Close Polygon" (the outline is closed directly between the last and
  the first point); minimum-value and edge closing remain available on the Chart tab and per group. Work saved
  earlier keeps the closing it was saved with.
- Phase diagram: the chart grows with the column width and fits the window height instead of a fixed 450 px;
  tick labels and axis titles are larger; the gradient fill is computed for the visible region.
- Phase diagram: line widths are screen pixels and no longer grow with the chart (on a full-HD screen the axes
  were about 5 px wide). Axes are 2 px and ticks 1.2 px, close to the earlier desktop program; the default
  region outline stays 2 px. The downloaded SVG keeps the widths in SVG units.
- Calibration curve: in the residual plot each residual is drawn as a vertical line from zero, so the sign and
  size of the deviation can be read at each concentration level.
- Changes under `paper/` no longer trigger a redeployment of the web site.
- Alcohol dilution: if the iterative conversion from strength by volume to strength by mass ever reaches its step
  limit it now raises an error instead of returning an unconverged value (across 0–100 % v/v it converges within
  24 steps; a test checks the theoretical bound of 31).
- Alcohol dilution tests: the comparison with the printed OIML R 22 tables now requires an exact match to two
  decimals; the 0.01 allowance applies only to cells at the rounding boundary (5 of 6 889 cells), and the test
  reports how many cells used it.

### Fixed

- Alcohol dilution: changing any input or selection now clears that tab's result immediately, so a result for
  earlier inputs is never left on screen next to new inputs.

### Security

- `System.Security.Cryptography.Pkcs`, pulled in by MailKit/MimeKit for the contact form, is pinned to 10.0.13
  (GHSA-846f-f764-76mx, GHSA-2fmv-rv2c-59x7; denial of service when parsing attacker-supplied CMS data, which
  PTCalc does not do).

## [1.1.0] - 2026-09-25

Zenodo: [10.5281/zenodo.22957458](https://doi.org/10.5281/zenodo.22957458)

### Added

- **Alcohol dilution** tool: recipe for diluting stock ethanol to a target strength and amount, by volume or by
  weight, accounting for volume contraction; density from strength and strength from density; OIML R 22
  formula between −20 and 40 °C. Bilingual guide on volume contraction, the tables and the iterative inverse.
- Reference comparison with the printed OIML R 22 tables: 6 889 cells of Tables I–Vb read from the scans by
  `tools/make_oiml_reference.py` (`AlcoholometryTests`, `oiml_r22_reference.json`).
- English `README.md` (Turkish moved to `README.tr.md`), `CODE_OF_CONDUCT.md`, issue templates (bug report, feature request) and a pull-request template,
  an English summary in `CONTRIBUTING.md`, and `docs/core-library-usage.md` (library API walk-through).
- Continuous integration (`.github/workflows/test.yml`): build with warnings as errors and the full test suite
  on Ubuntu and Windows for every branch and pull request.
- Draft software paper (`paper/paper.md`, `paper/paper.bib`).
- Author ORCID and the Zenodo DOI badge in the citation metadata (`CITATION.cff`, `.zenodo.json`, README).

## [1.0.0] - 2026-09-22

Zenodo: [10.5281/zenodo.22894812](https://doi.org/10.5281/zenodo.22894812)

First public release as a stand-alone repository. The tools grew out of software used at the Department of
Pharmaceutical Technology, Faculty of Pharmacy, Ege University since 1995 (see the History section of the
[README](README.md#history)); the earlier code history was not carried over.

### Added

- **Dissolution kinetics**: 16 release models, model subset selection, Tlag / F0 / Fmax variants, nonlinear
  least squares in the F(%) domain, AIC / AICc / MSC ranking with Akaike weights, the Korsmeyer–Peppas F ≤ 60 %
  rule and Hopfenberg geometries.
- **Pseudo-ternary phase diagram**: polygon area and centroid of phase regions, closing options, smoothed
  (Bezier) boundary, per-group styles, a row-total check, saving to the browser and to a `.json` file, and SVG
  export.
- **f1 / f2 similarity factors** with model-independent profile metrics (AUC, DE, MDT).
- **Dose–response**: LD50 / LD90 by probit, logit and 4PL with confidence intervals.
- **t-test** (independent and paired, Levene, Welch, Cohen's d), **one-way ANOVA** (Levene, Tukey HSD /
  Tukey–Kramer, η² / ω²), **multiple linear regression** (coefficient tests, model ANOVA, VIF, Durbin–Watson,
  prediction and confidence intervals) and **calibration curve** (LOD / LOQ per ICH Q2(R2), back-calculated
  accuracy, replicate RSD, step-by-step inverse prediction for unknowns).
- Reference comparisons in the test suite: dissolution kinetics against DDSolver 1.0 output on 32 worksheets
  (`DdsolverReferenceTests`), statistics against SciPy / statsmodels (`StatisticsReferenceTests`,
  generated by `tools/make_stats_reference.py`).
- Bilingual interface (English at ptcalc.net, Turkish at ptcalc.tr, switchable), a bilingual guide for each
  tool with DOI-referenced sources, and an offline page for the installable web app.
- MIT licence, `CITATION.cff`, `.zenodo.json` and `THIRD-PARTY-NOTICES.md`.

[Unreleased]: https://github.com/maliege/ptcalc/compare/v1.3.0...dev
[1.3.0]: https://github.com/maliege/ptcalc/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/maliege/ptcalc/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/maliege/ptcalc/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/maliege/ptcalc/releases/tag/v1.0.0
