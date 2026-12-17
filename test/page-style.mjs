// test/page-style.mjs — Reading a stylesheet this repository ships, rather than
// restating it.
//
// Two callers resolve the same three overlay rules out of index.html:
// test/browser-shell.test.mjs, which pins where the touch controls sit at a list
// of device shapes, and test/probes/overlay-anchor.mjs, which walks the whole
// viewport space instead. A second copy of a length is a copy that drifts -
// change --ctl in the page and a restated figure goes on reporting about a rule
// the page no longer has, while the CHANGELOG quotes that figure as a fact about
// the page. So the resolving lives here, once, and both read the page through it.
//
// test/docs-site.test.mjs reads the documentation site's own stylesheet through
// the same module, for the rules rather than for the lengths.
//
// This is a model of a browser and not a browser. It covers what the rules it is
// pointed at actually use: custom properties, calc, min, max, px, vw and vh. A
// length it cannot resolve throws instead of resolving to something plausible,
// which is the whole reason it is trustworthy at all. A sheet is refused outright
// on the same terms: `styleSheet` walks every rule it parsed and refuses one
// carrying a functional pseudo-class, because every reader here matches a selector
// whole and so misses such a rule rather than mis-weighing it.
//
// `specificity` at the foot of the file is the other half of reading a rule the
// way a browser does: which of two rules naming the same element wins is decided
// by specificity first and document order only as a tie, and a media query adds
// nothing to either. Folding in document order alone is what let a top-level
// caret rule beat the narrow layout's attempt to blank it.
//
// `foldDeclaration` is the third part of reading a rule that way, and the one
// inside a rule rather than between rules: a shorthand clears the longhands it
// writes over, so a reader that prefers a per-side longhand - which is the right
// preference, and what every geometry reader in this suite does - is not left
// preferring one a browser has already thrown away. Assigning the two side by side
// is what let a `border-top` outlive the `border` that replaced it.

/**
 * Every rule in a stylesheet, in cascade order, each with its own declarations,
 * the at-rule preludes it sits inside, and the `name` a message about it says -
 * which is both of those read back out, per `ruleName` below.
 *
 * Walked brace by brace rather than matched with one regex over `{...}`: the
 * regex finds the rules inside an `@media` block but reads them as though they
 * were top level, so nothing downstream can ask which block a rule belongs to -
 * which is the question test/docs-site.test.mjs puts to the rule that reveals a
 * dropdown, since the narrow layout opens every list unconditionally.
 */
function parseRules(css) {
  const out = [];
  const at = [];
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') {
      const prelude = css.slice(start, i).trim();
      if (prelude.startsWith('@')) {
        at.push(prelude);
      } else {
        // Plain CSS, so a declaration block never opens a brace of its own and
        // the next `}` closes it.
        const close = css.indexOf('}', i);
        const end = close < 0 ? css.length : close;
        const body = css.slice(i + 1, end);
        const name = ruleName(prelude, at);
        out.push({
          selectors: prelude.split(',').map((sel) => sel.trim()).filter(Boolean),
          at: [...at],
          name,
          body,
          declarations: declarations(body, name),
        });
        i = end;
      }
      start = i + 1;
    } else if (css[i] === '}') {
      at.pop();
      start = i + 1;
    }
  }
  return out;
}

/**
 * How a rule is named in a message about it: the selector list as the sheet
 * writes it, inside whatever at-rules it sits in.
 *
 * `foldDeclaration` below refuses one pairing outright, and it runs at two
 * depths. The first of them is inside `declarations`, as `parseRules` walks every
 * rule in the sheet, so one rule anywhere in a 400-line stylesheet refuses the
 * whole sheet before any caller has named a selector - and the message carried
 * the two property names of the pairing and nothing else. An author who added
 * `border-width: 1px` under an existing `border-top` in docs/assets/style.css was
 * told which pairing was refused and not where it was written, while every test
 * reading that sheet failed with it at once: 24 cases in test/docs-site.test.mjs
 * plus the resolver's own. The sheet-wide pseudo-class guard in `styleSheet`
 * names each offending selector for exactly this reason.
 *
 * The at-rules are named with it because the same selector is stated inside a
 * width block as often as at the top level in the sheets this module reads, and
 * a message naming `.nav-bar` alone sends the author to whichever of the two they
 * look at first.
 */
function ruleName(prelude, at) {
  return at.length ? `${prelude} inside ${at.join(' inside ')}` : prelude;
}

/** The four sides of a box, in CSS's own one-to-four value order. */
const SIDES = ['top', 'right', 'bottom', 'left'];

/** The three things a border declaration carries for one side. */
const BORDER_PARTS = ['width', 'style', 'color'];

/**
 * What a shorthand does to the keys already standing beside it: `resets` names
 * the ones it writes over outright, `straddles` the ones it writes over only
 * part of.
 *
 * A declaration object here is the property names as the sheet writes them, so
 * `border-top: 8px solid red` is one key and not three. Folding with a plain
 * `Object.assign` therefore keeps a longhand and the shorthand that replaced it
 * side by side, and a reader that prefers the longhand - which is every per-side
 * reader in this suite, because that is the order the cascade resolves them in -
 * answers for a declaration a browser has already thrown away. A sheet stating
 * `border-top: 8px solid red` in one rule and `border: 1px solid` in a later one
 * answers 8px here and 1px in a browser.
 *
 * So a shorthand clears what it writes, which makes the preference order correct
 * in both directions: a shorthand after a longhand leaves no longhand to prefer,
 * and a longhand after a shorthand is exactly the per-side override a reader
 * should prefer.
 *
 * `straddles` is the one case that cannot be folded at all. `border-width: 1px`
 * replaces the width inside an earlier `border-top: 8px solid red` and leaves its
 * style and colour standing, and this model has no key to hold that mixture -
 * neither property name can be made to answer for it. That throws, on the same
 * bargain the length resolver strikes below: refuse, rather than answer with
 * something plausible. The reverse order is representable and is left alone -
 * `border-width: 1px` then `border-top: 8px solid red` keeps both keys, and a
 * per-side reader correctly prefers the side.
 *
 * The map covers the box shorthands, which are the ones a reader here resolves a
 * per-side length out of. `font` is deliberately not among them: it is read for
 * one component, by a reader that asserts rather than defaults, and both rules
 * that carry it in `docs/assets/style.css` state the line box after it on purpose.
 * A reader that starts preferring a longhand of some other shorthand is what
 * extends this map.
 */
const SHORTHANDS = {
  margin: { resets: SIDES.map((side) => `margin-${side}`), straddles: [] },
  padding: { resets: SIDES.map((side) => `padding-${side}`), straddles: [] },
  border: {
    resets: [
      ...BORDER_PARTS.map((part) => `border-${part}`),
      ...SIDES.map((side) => `border-${side}`),
      ...SIDES.flatMap((side) => BORDER_PARTS.map((part) => `border-${side}-${part}`)),
    ],
    straddles: [],
  },
  ...Object.fromEntries(BORDER_PARTS.map((part) => [`border-${part}`, {
    resets: SIDES.map((side) => `border-${side}-${part}`),
    straddles: SIDES.map((side) => `border-${side}`),
  }])),
  ...Object.fromEntries(SIDES.map((side) => [`border-${side}`, {
    resets: BORDER_PARTS.map((part) => `border-${side}-${part}`),
    straddles: [],
  }])),
};

/**
 * Fold one declaration into a set, as the cascade folds it: a shorthand clears
 * the keys it writes over, per `SHORTHANDS` above.
 *
 * `what` names the rule being folded, the way `lengthPx` below takes one, and is
 * carried into the one message this function throws - see `ruleName` above for
 * why that matters more here than anywhere else in the module. A direct caller
 * that names nothing still gets the refusal, without a prefix.
 */
export function foldDeclaration(into, name, value, what) {
  const shorthand = SHORTHANDS[name];
  if (shorthand) {
    const straddled = shorthand.straddles.filter((key) => key in into);
    if (straddled.length) {
      throw new Error(
        `${what ? `${what}: ` : ''}${name} replaces part of ${straddled.join(', ')} and leaves `
        + 'the rest standing, which a declaration set keyed on property names as written '
        + 'cannot hold: neither name can be made to answer for the mixture'
      );
    }
    for (const key of shorthand.resets) delete into[key];
  }
  into[name] = value;
  return into;
}

/** Fold a whole rule's declarations into a set, in the order the rule states them. */
export function foldDeclarations(into, source, what) {
  for (const [name, value] of Object.entries(source)) foldDeclaration(into, name, value, what);
  return into;
}

/**
 * The `name: value` pairs in one rule's body, folded as the cascade folds them -
 * so `.card { border: 1px solid; border-top: 2px solid }` keeps both keys and
 * the same pair written the other way round keeps only the shorthand.
 */
function declarations(body, what) {
  const out = {};
  for (const decl of body.split(';')) {
    const at = decl.indexOf(':');
    if (at < 0) continue;
    foldDeclaration(out, decl.slice(0, at).trim(), decl.slice(at + 1).trim(), what);
  }
  return out;
}

/**
 * The four pseudo-classes that take a selector list as an argument.
 *
 * Matched with the colon, which is the whole reason it can be trusted: this
 * module is pointed at sheets full of `.has-sub`, and a pattern keyed on the bare
 * word would refuse the one class the caret work was built around.
 */
const FUNCTIONAL_PSEUDO = /:(?:not|is|where|has)\(/i;

/**
 * A resolver bound to one stylesheet's text.
 *
 * `rules` is every rule in cascade order, `declarationsFor` folds the ones that
 * name a given selector, `properties` is the custom properties declared on
 * `:root`, and `lengthPx` resolves one of their values against a viewport.
 */
export function styleSheet(css) {
  // Comments are stripped first: they sit between rules, so an uncommented
  // parser reads one into the following rule's selector list and the rule then
  // matches nothing.
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = parseRules(text);

  // The whole sheet, once, before a caller resolves anything out of it.
  //
  // A functional pseudo-class is not only a count `specificity` cannot work out.
  // It is a rule every reader here misses: `declarationsFor` below folds the rules
  // whose selector list holds the caller's selector *whole*, and the layout fold
  // in test/docs-site.test.mjs weighs only the selectors its caller named, so a
  // rule that really applies is left out of both and the value that comes back is
  // a real value from the sheet. Add `:root:not(.x) { --bar: 80px }` and every
  // length read off `--bar` answers with the base block's figure; add
  // `.has-sub:not([aria-expanded]) > .sub { display: none }` and the dropdown fold
  // returns exactly what it returns today. Neither is a selector any caller names,
  // so neither reaches the guard inside `specificity` at all.
  //
  // So the sheet is refused here rather than at whichever selector happens to be
  // weighed. That is what makes a sheet that gains one fail wherever it is read,
  // and it is the same bargain the length resolver strikes below: throw, rather
  // than answer with something plausible.
  const unweighable = rules
    .flatMap((rule) => rule.selectors)
    .filter((selector) => FUNCTIONAL_PSEUDO.test(selector));
  if (unweighable.length) {
    throw new Error(
      'this stylesheet carries a functional pseudo-class, whose argument neither '
      + 'specificity nor whole-selector matching models, so no rule in the sheet '
      + `can be trusted to fold in the order a browser folds it: ${unweighable.join(', ')}`
    );
  }

  /**
   * The declarations that apply to a bare selector in the top-level cascade,
   * later rules winning as the cascade has them.
   *
   * A rule inside an at-rule is left out rather than folded in. This module has
   * no viewport and no colour scheme to test a prelude against, so folding a
   * conditional block would answer for a layout the caller never asked about -
   * and silently, since the value that comes back is a real value from the
   * sheet. `docs/assets/style.css` declares `:root` twice, the base block and
   * again inside `@media (prefers-color-scheme: light)`, so the folded answer
   * for `--page` was the light scheme's `#f2f2f4` for a sheet whose base
   * scheme is dark. A caller that wants a conditional block walks `rules` and
   * reads `at` itself, which is what test/docs-site.test.mjs already does for
   * the rule that reveals a dropdown.
   *
   * Selectors are matched whole, so `#fire.on` and `body.light #fire` - which
   * carry only colours - are correctly left out.
   */
  function declarationsFor(selector) {
    const out = {};
    for (const rule of rules) {
      if (rule.at.length) continue;
      if (!rule.selectors.includes(selector)) continue;
      foldDeclarations(out, rule.declarations, rule.name);
    }
    return out;
  }

  /**
   * The custom properties the sheet declares on `:root` at the top level, read
   * here rather than restated by a caller. Top level because `declarationsFor`
   * is: a property redeclared under a media query - the docs sheet re-inks the
   * palette for a light scheme, and gives the bar a second height for the
   * narrow layout - answers with the base block's value, which is the one the
   * page carries until a condition takes it away.
   *
   * `--ctl` is the size the touch controls are drawn at
   * and the height BOOST's offset stands on, and a caller carrying its own copy
   * of that figure would agree with itself rather than with the page.
   *
   * `--footerpx` and `--playpx` are deliberately not among them: the page
   * publishes both at runtime from handleResize, so they vary per viewport and
   * the caller supplies them through `vp.vars`.
   */
  const properties = Object.fromEntries(
    Object.entries(declarationsFor(':root')).filter(([name]) => name.startsWith('--'))
  );

  /**
   * Resolve a CSS length against a viewport, in device pixels.
   *
   * `vp` is `{ w, h, vars }`: the viewport in device pixels, and whatever custom
   * properties the caller is publishing at runtime. Those win over the sheet's
   * own `:root` block exactly as an inline style on the root element does in a
   * browser, which is how handleResize's two properties arrive.
   */
  function lengthPx(value, vp, what) {
    const vars = { ...properties, ...(vp.vars ?? {}) };
    let expr = String(value).trim();
    // A property may be written in terms of another - --ctl is solved out of
    // --playpx - so substitute until the text stops carrying one. The pass limit
    // is what makes a property that refers to itself throw below rather than
    // spin here.
    for (let pass = 0; pass < 8 && expr.includes('var('); pass++) {
      const before = expr;
      expr = expr.replace(
        /var\(\s*(--[\w-]+)\s*(?:,[^()]*)?\)/g,
        (whole, name) => (name in vars ? `(${vars[name]})` : whole)
      );
      if (expr === before) break;
    }
    expr = expr
      .replace(/\bcalc\(/g, '(')
      .replace(/\bmin\(/g, 'Math.min(')
      .replace(/\bmax\(/g, 'Math.max(')
      .replace(/(-?[\d.]+)vw/g, (_, n) => `(${n} * ${vp.w} / 100)`)
      .replace(/(-?[\d.]+)vh/g, (_, n) => `(${n} * ${vp.h} / 100)`)
      .replace(/(-?[\d.]+)px/g, '$1');
    // Nothing but arithmetic is ever evaluated: an unresolved unit, or a var()
    // this resolver does not know about, leaves a name behind and throws here
    // rather than quietly resolving to something plausible. This is the one
    // place in the suite that builds code out of file text, and that guard is
    // what makes it safe - the input is the repository's own stylesheet, and the
    // transformed expression is proved to hold nothing else first.
    if (!/^[-+*/(),.\s\d]+$/.test(expr.replace(/Math\.(min|max)/g, ''))) {
      throw new Error(`${what} carries a length this resolver cannot resolve: ${value}`);
    }
    return Function(`"use strict";return (${expr});`)();
  }

  return { text, rules, declarationsFor, properties, lengthPx };
}

/** The resolver for a page carrying its stylesheet inline, as index.html does. */
export function pageStyle(html) {
  const open = html.indexOf('<style>');
  const close = html.indexOf('</style>');
  if (open < 0 || close < 0) throw new Error('the page has no <style> block');
  return styleSheet(html.slice(open + '<style>'.length, close));
}

/**
 * The four pseudo-elements CSS2 spelled with one colon. A browser still accepts
 * that spelling, and it counts as an element either way, so `:after` and
 * `::after` have to weigh the same here or a sheet written in the older form
 * resolves to the wrong rule.
 */
const PSEUDO_ELEMENTS = /^(before|after|first-line|first-letter)$/;

/**
 * A selector's specificity, as the three counts CSS orders by: ids, then
 * classes, attributes and pseudo-classes, then types and pseudo-elements.
 *
 * Needed because a media query contributes no specificity of its own. The
 * narrow block's `.has-sub > button::after` is (0,1,2) and the top-level
 * `.has-sub > button[aria-expanded="true"]::after` is (0,2,2), so the top-level
 * rule wins inside the narrow layout however the file is ordered - which is how
 * an expanded group kept its caret on a layout that has no dropdowns to open.
 * A resolver that folds in document order alone cannot see that at all.
 *
 * What it does not model: the specificity of a `:not()`, `:is()`, `:where()` or
 * `:has()` argument. CSS takes the first three from the most specific selector
 * inside the parentheses and `:where()` from nothing at all, while the
 * pseudo-class pass below would count any of the four as one plain class. So
 * the four throw rather than answer. A wrong count here is silent in the worst
 * way - it is a plausible count, so the rule it decides folds in the wrong
 * order with nothing failing - and neither stylesheet this module is pointed at
 * carries one today, which makes the first to gain one also the first to
 * exercise the gap. Teaching this function the argument rule is what lifts the
 * guard.
 *
 * This guard answers for a selector a caller hands in, and nothing wider: it is
 * only ever reached for a selector somebody already named, and a rule naming
 * something else is skipped before it gets here. A *sheet* that gains one is
 * refused by `styleSheet` instead, which walks every rule it parsed - that is
 * where the silent case lives, since the rule that folds in the wrong order is
 * usually one no caller ever names.
 */
export function specificity(selector) {
  // The sheet-wide guard above has already refused a stylesheet carrying one, so
  // this is the direct caller's path: a selector handed to this function on its
  // own, by a test or a probe, with no sheet behind it to have been checked.
  if (FUNCTIONAL_PSEUDO.test(selector)) {
    throw new Error(
      'specificity does not model the argument of a functional pseudo-class, '
      + `so this selector has no count to trust: ${selector}`
    );
  }

  let ids = 0;
  let classes = 0;
  let types = 0;
  let rest = String(selector);

  // Attribute selectors first. Their values carry `.`, `#` and `:` freely -
  // `[href="#play"]` holds what reads as an id - so taking them out ahead of
  // everything else is what stops the value being counted as a selector.
  rest = rest.replace(/\[[^\]]*\]/g, () => { classes++; return ' '; });

  rest = rest.replace(/::?[\w-]+(\([^)]*\))?/g, (whole) => {
    const name = whole.replace(/^::?/, '').replace(/\(.*$/, '');
    if (whole.startsWith('::') || PSEUDO_ELEMENTS.test(name)) types++;
    else classes++;
    return ' ';
  });

  rest = rest.replace(/#[\w-]+/g, () => { ids++; return ' '; });
  rest = rest.replace(/\.[\w-]+/g, () => { classes++; return ' '; });

  // Whatever is left is element names and combinators. `*` counts for nothing.
  for (const part of rest.split(/[\s>+~,]+/)) {
    if (part && part !== '*') types++;
  }
  return [ids, classes, types];
}

/** Orders two specificities weakest first, for a sort whose ties document order breaks. */
export const compareSpecificity = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
