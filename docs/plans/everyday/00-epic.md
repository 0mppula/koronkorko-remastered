# Epic: Everyday, a small new area

Plans: `docs/plans/everyday/` · [Roadmap](../00-roadmap.md) ·
[Shared design](../platform/00-epic.md)

## Goal

Test cheaply whether a fourth area brings new visitors: three calculators that many people need and
that work the same in every country.

## Why it is small on purpose

- Percentages and dates are searched for a lot in the Nordic countries: about 59,000 searches a
  month for "prosenttilaskuri" and 13,000 for "päivälaskuri" in Finland, 11,000 for "räkna ut
  procent" in Sweden (Ahrefs estimates for
  [laskurini.fi](https://ahrefstop.com/websites/laskurini.fi) and
  [raknare.net](https://ahrefstop.com/websites/raknare.net), December 2026). No number was found for
  VAT; it is here because it is small.
- They are also the kind of tool that Google can now build inside its own answers, first in English
  ([Search Engine Journal, 2026-08-21](https://www.searchenginejournal.com/googles-generated-interfaces-could-compete-with-tool-pages/586589/)).
  So the best chance is in the other languages, after they have their own addresses
  ([i18n/11](../i18n/11-language-urls.md)).
- 01 is also the first calculator built with the new recipe (shared collection, one registry line,
  no own database model or API route). It comes right after the foundation to prove that the recipe
  works.

**Stop rule:** if these three bring no noticeable visits within half a year after the language
addresses are live, add nothing more to this area.

## Rules for this area

- No rates, holidays or other facts that change by country or year. The user types them.
- Unit converters and school maths stay out: there is nothing to save and no reason to come back.

## Plans and status

- [x] **[01 The area and the percentage calculator](01-category-and-percentage-calculator.md)** (M)
- [ ] **[02 Date calculator](02-date-calculator.md)** (M)
- [ ] **[03 VAT calculator](03-vat-calculator.md)** (S)
