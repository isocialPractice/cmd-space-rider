// test/docs-site.test.mjs — The documentation site under docs/, checked as the
// text of its own files.
//
// The first coverage test/ has of the site, and it needs no browser: what went
// wrong was over the markup and the stylesheet as text, which is how
// test/browser-shell.test.mjs already reads index.html. The stylesheet is
// resolved through test/page-style.mjs, the same module the overlay rules are
// resolved through, so the reveal rule is read rather than restated - a test
// carrying its own copy of `> button` agrees with itself when the stylesheet
// changes and says nothing about the site.
//
// Nothing here pairs with test/parity.test.mjs. The site is not a build of the
// game and the CLI has no equivalent of it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { REPO_ROOT, loadBrowserEngine, fakeStorage } from './helpers.mjs';
import { styleSheet, specificity, compareSpecificity, foldDeclarations } from './page-style.mjs';

const DOCS = join(REPO_ROOT, 'docs');
const PAGES = readdirSync(DOCS).filter((name) => name.endsWith('.html')).sort();
const pageText = (name) => readFileSync(join(DOCS, name), 'utf8');
const style = styleSheet(readFileSync(join(DOCS, 'assets', 'style.css'), 'utf8'));

/** The `<nav>` element's own markup, which is the whole menu and nothing else. */
function navOf(name) {
  const html = pageText(name);
  const open = html.indexOf('<nav');
  const close = html.indexOf('</nav>');
  assert.ok(open >= 0 && close > open, `${name} carries no nav`);
  return html.slice(open, close + '</nav>'.length);
}

/**
 * The `.has-sub` groups in a nav, each as its own markup.
 *
 * A group ends with its own dropdown list, and no entry inside that list closes
 * a `</ul>` of its own, so `</ul></li>` is where the group closes.
 */
function groupsOf(nav) {
  return [...nav.matchAll(/<li class="has-sub">(.*?)<\/ul><\/li>/gs)].map((m) => `${m[1]}</ul>`);
}

/**
 * A dropdown group's own label and the number of entries its list carries.
 *
 * The entries are the `<li>`s of the group's own `<ul class="sub">`, which is
 * everything after the control that reveals it, so the group's own entry is not
 * one of them.
 *
 * The label is read out of the head alone, which is the part before that list,
 * and off either tag a group's own control can be: the four linked groups open
 * with an `<a>`, and Reference - which has no page of its own - opens with a
 * `<button>`. Read over the whole group instead and the first `<a>` found is
 * the first entry of the list, so Reference reports as `Project Structure`,
 * which is a group the nav does not have.
 */
function subListOf(group) {
  const at = group.indexOf('<ul class="sub">');
  assert.ok(at >= 0, `a nav group carries no dropdown list: ${group.slice(0, 60)}`);
  const label = group.slice(0, at).match(/<(?:a|button)\b[^>]*>([^<]*)</);
  assert.ok(label, `a nav group carries no label: ${group.slice(0, 60)}`);
  return { label: label[1].trim(), entries: [...group.slice(at).matchAll(/<li>/g)].length };
}

/**
 * The menu's own entries, as their opening tags - what `.menu > li` selects.
 *
 * Depth-counted rather than matched flat. A dropdown's own entries are `<li>`s
 * inside the group's `<li>`, so a pattern over every `<li` in the nav ends on
 * Cheatsheet - the last entry of the last group's list, one level below the
 * entry the stylesheet's `:last-child` reaches.
 */
function menuEntriesOf(nav) {
  const out = [];
  let depth = 0;
  for (const [, close, tag, attrs] of nav.matchAll(/<(\/?)(ul|li)(?=[\s>])([^>]*)>/g)) {
    if (tag === 'ul') depth += close ? -1 : 1;
    else if (!close && depth === 1) out.push(`<li${attrs}>`);
  }
  return out;
}

/**
 * Every entry of the menu in the order the row lays them out, each as the
 * control that draws it: the tag the label sits in, the label, whether the entry
 * carries a dropdown, and whether a caret button stands beside its label.
 *
 * Depth-counted for the reason `menuEntriesOf` is, and read off the head of each
 * entry - everything before its own `<ul class="sub">` - so a group reports its
 * own label rather than the first entry of its list.
 */
function menuRowOf(nav) {
  const row = [];
  let depth = 0;
  let open = 0;
  for (const found of nav.matchAll(/<(\/?)(ul|li)(?=[\s>])[^>]*>/g)) {
    const closing = found[1] === '/';
    if (found[2] === 'ul') {
      depth += closing ? -1 : 1;
    } else if (depth === 1 && !closing) {
      open = found.index + found[0].length;
    } else if (depth === 1) {
      const li = nav.slice(open, found.index);
      const at = li.indexOf('<ul class="sub">');
      const head = at >= 0 ? li.slice(0, at) : li;
      const control = head.match(/<(a|button)(?=[\s>])[^>]*>([^<]*)</);
      assert.ok(control, `a menu entry carries no control: ${head.slice(0, 60)}`);
      row.push({
        tag: control[1],
        label: control[2].trim(),
        group: at >= 0,
        caret: head.includes('class="sub-toggle"'),
      });
    }
  }
  return row;
}

/**
 * The element a dropdown list has to be preceded by before the wide layout will
 * reveal it, read off the stylesheet's own rule.
 *
 * This is the invariant that failed: three of the four groups labelled
 * themselves with an `<a>`, the rule matches only a `<button>`, and their lists
 * kept `display: none` with no control anywhere that changed it.
 */
function revealTag() {
  const revealing = style.rules.filter((rule) => !rule.at.length
    && rule.selectors.some((sel) => sel.endsWith('+ .sub'))
    && /display:\s*block/.test(rule.body));
  assert.equal(revealing.length, 1, 'exactly one rule reveals a dropdown on the wide layout');

  const selector = revealing[0].selectors.find((sel) => sel.endsWith('+ .sub'));
  const named = selector.match(/>\s*([a-z]+)[^>]*\+\s*\.sub$/);
  assert.ok(named, `the reveal rule names no element before .sub: ${selector}`);
  return named[1];
}

/**
 * The elements HTML closes for you, which a balance walk must never push.
 *
 * The spec's own list. An element closed by a trailing `/>` is handled by the
 * walk instead, which is how the brand's inline SVG writes its shapes.
 */
const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

test('docs: every element a page opens is closed, in the order it opened them', () => {
  // An inline tag that never closes does not break the page - it swallows the
  // rest of the paragraph into itself. A `<code>` span left open takes the
  // sentence after it with it, and the only thing a reader sees is prose set in
  // the wrong face; nothing here fails, and every text check in this file goes
  // on passing, because the stripper reads what the markup says rather than
  // what the browser draws. So pin the markup instead: the balance is what a
  // browser would have to be opened to notice otherwise.
  //
  // The pages carry no comments and no inline script or style, so a plain walk
  // over the tags is the whole document. Guarded below, since a page that
  // gained either would quietly turn this into a walk over a code sample.
  for (const name of PAGES) {
    const html = pageText(name);
    assert.ok(!html.includes('<!--'), `${name} carries an HTML comment, which this walk does not model`);
    assert.ok(!/<(script|style)(?=[\s>])(?![^>]*\bsrc=)/.test(html),
      `${name} carries inline script or style, whose contents this walk would read as markup`);

    const open = [];
    const faults = [];
    for (const [, closing, raw, selfClosing] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
      const tag = raw.toLowerCase();
      if (VOID_ELEMENTS.has(tag) || selfClosing === '/') continue;
      if (!closing) { open.push(tag); continue; }

      const expected = open.pop();
      if (expected !== tag) faults.push(`</${tag}> closes <${expected ?? 'nothing'}>`);
    }
    for (const tag of open.reverse()) faults.push(`<${tag}> is never closed`);

    assert.deepEqual(faults, [], `${name} is not balanced:\n${faults.map((f) => `  ${f}`).join('\n')}`);
  }
});

/**
 * The elements a `<p>` cannot contain, which HTML closes the paragraph before
 * rather than nesting. Enough of the list to cover what these pages are built
 * from; an element the site never uses would say nothing either way.
 */
const BLOCK_ELEMENTS = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'pre', 'div',
  'table', 'section', 'article', 'nav', 'header', 'footer', 'main',
  'blockquote', 'figure', 'hr',
]);

test('docs: no paragraph has swallowed a heading or a block below it', () => {
  // The balance walk above cannot see this one: a `</p>` moved past the heading
  // that follows it leaves the markup perfectly nested and the section wrong,
  // because the heading is now inside the paragraph rather than after it. A
  // browser closes the paragraph itself at that point and strands the `</p>`,
  // so what a reader gets is a heading in the wrong flow and a stray tag - and
  // every text check here goes on passing, since the words are all still there
  // in the order they were written.
  //
  // Which makes this the pair of the walk above rather than more of it: that
  // one pins what is closed, this one pins where.
  for (const name of PAGES) {
    const faults = [];
    let inParagraph = false;

    for (const [, closing, raw] of pageText(name).matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?\/?>/g)) {
      const tag = raw.toLowerCase();
      if (inParagraph && !closing && BLOCK_ELEMENTS.has(tag)) faults.push(`<${tag}> opens inside a <p>`);
      if (tag === 'p') inParagraph = !closing;
    }

    assert.deepEqual(faults, [], `${name} nests a block inside a paragraph:\n${faults.map((f) => `  ${f}`).join('\n')}`);
  }
});

test('docs: the nav is the same markup on every page', () => {
  // The menu is repeated verbatim in all ten pages, so a fix applied to nine of
  // them leaves the pages disagreeing about their own navigation. Compared as
  // bytes rather than parsed, because any difference at all is the fault.
  const first = navOf(PAGES[0]);
  for (const name of PAGES.slice(1)) {
    assert.equal(navOf(name), first, `${name} carries a different nav from ${PAGES[0]}`);
  }
});

test('docs: every group with in-page anchors carries the control that reveals it', () => {
  const tag = revealTag();
  for (const name of PAGES) {
    const groups = groupsOf(navOf(name));
    assert.ok(groups.length, `${name}: the nav has no dropdown groups`);

    let anchored = 0;
    for (const group of groups) {
      const at = group.indexOf('<ul class="sub">');
      assert.ok(at > 0, `${name}: a .has-sub group with no dropdown list`);

      // Only the groups holding in-page anchors are checked. Reference holds
      // four page links, and those are reachable whether or not the list opens.
      if (!/href="[^"]*#/.test(group.slice(at))) continue;
      anchored++;

      const before = group.slice(0, at);
      const closing = [...before.matchAll(/<\/([a-z]+)>/g)].pop();
      assert.ok(closing, `${name}: nothing closes before the dropdown list`);
      assert.equal(
        closing[1], tag,
        `${name}: a group carrying in-page anchors is labelled <${closing[1]}>, and the `
        + `wide layout reveals its list only after a <${tag}>`
      );
      assert.match(
        before.slice(before.lastIndexOf(`<${tag}`)),
        /aria-expanded="false"/,
        `${name}: the <${tag}> starts closed, which is the attribute docs.js toggles`
      );
    }
    assert.ok(anchored > 0, `${name}: the nav carries no in-page anchors, so this checks nothing`);
  }
});

test('docs: every in-page anchor in the nav names an id that exists', () => {
  // The navs are identical, so one of them is every one of them. A heading
  // renamed on a page takes its anchor with it and nothing else would say so.
  const links = [...navOf(PAGES[0]).matchAll(/href="([^"]*#[^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length, 'the nav carries in-page anchors');

  for (const href of links) {
    const [file, id] = href.split('#');
    const target = file || PAGES[0];
    assert.ok(PAGES.includes(target), `the nav links to ${target}, which is not a page`);
    assert.ok(
      pageText(target).includes(`id="${id}"`),
      `${target} has no id="${id}", which the nav links to`
    );
  }
});

/** Whether a rule's body reads a given custom property. */
const reads = (body, name) => new RegExp(`var\\(\\s*${name}\\s*[,)]`).test(body);

/**
 * Whether a selector names anything the pages hold.
 *
 * Approximate on purpose. It takes the tags, classes and ids out of a selector
 * and asks whether one page carries all of them; attribute selectors,
 * pseudo-classes and pseudo-elements are dropped, because they narrow a match
 * rather than create one. That is enough to tell a rule about an element the
 * site has from a rule about one no page holds, which is the only question here.
 */
function namesSomething(selector, markup) {
  const parts = selector
    .replace(/\[[^\]]*\]/g, '')
    .replace(/::?[a-z-]+(\([^)]*\))?/g, '')
    .split(/[\s>+~]+/)
    .filter((part) => part && part !== '*');

  return parts.every((part) => {
    const named = part.match(/^([a-z][a-z0-9]*)?((?:[.#][\w-]+)*)$/);
    if (!named) return false;
    if (named[1] && !markup.includes(`<${named[1]}`)) return false;
    for (const token of named[2].match(/[.#][\w-]+/g) ?? []) {
      const value = token.slice(1);
      const found = token[0] === '#'
        ? markup.includes(`id="${value}"`)
        : new RegExp(`class="(?:[^"]*\\s)?${value}(?:\\s[^"]*)?"`).test(markup);
      if (!found) return false;
    }
    return true;
  });
}

test('docs: every custom property the stylesheet declares reaches a reader', () => {
  // The stylesheet opens by saying every value in it comes from
  // DESIGN_LANGUAGE.md, and that file is the site's record of why each value is
  // what it is - so a property declared there, measured in one of its tables,
  // and read only by a rule that matches nothing on any page is a row measuring
  // something no reader ever sees. `--good`, `--bad` and `--warp` were dropped
  // for the first half of that and `--warn` for the second, and both halves are
  // invisible without this: the value resolves correctly either way.
  const markup = PAGES.map(pageText).join('\n');

  const declared = new Set();
  for (const rule of style.rules) {
    if (!rule.selectors.includes(':root')) continue;
    for (const name of Object.keys(rule.declarations)) {
      if (name.startsWith('--')) declared.add(name);
    }
  }
  assert.ok(declared.size, 'the stylesheet declares custom properties on :root');

  for (const name of declared) {
    // A page may read a property inline, which is how the brand ship's three
    // colours reach it: the svg in the nav carries them as fill attributes.
    if (reads(markup, name)) continue;

    const readers = style.rules.filter((rule) => reads(rule.body, name));
    assert.ok(readers.length, `${name} is declared and nothing reads it`);
    assert.ok(
      readers.some((rule) => rule.selectors.some((sel) => namesSomething(sel, markup))),
      `${name} is read only by rules that match nothing on any page: `
      + readers.flatMap((rule) => rule.selectors).join(', ')
    );
  }
});

/* ===== A page against the file it is published from ===== */

/**
 * The named entities and numeric references these pages actually carry.
 *
 * The four the site uses today are `lt`, `gt`, `mdash` and `middot`; the rest are
 * here because a page that gains one should not fail this as though a paragraph
 * had gone missing. The non-ASCII values are written as escapes rather than as
 * the characters themselves, so the repository's own rule against an em dash in
 * its text holds for this file too - these are what an entity decodes to, not
 * punctuation anybody wrote.
 */
const ENTITY = {
  lt: '<', gt: '>', amp: '&', quot: '"', apos: "'",
  nbsp: '\u00a0', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', hellip: '\u2026',
};
const unescapeEntities = (text) => text.replace(
  /&(#x?[0-9a-f]+|[a-z]+);/gi,
  (whole, name) => {
    if (name[0] !== '#') return ENTITY[name.toLowerCase()] ?? whole;
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
  }
);

/**
 * One string to compare both sides as: whitespace collapsed and the inline code
 * markers dropped, so a hard wrap in one and not the other is not a difference
 * and `` `x` `` in the file matches `<code>x</code>` on the page.
 */
const flatten = (text) => text.replace(/`/g, '').replace(/\s+/g, ' ').trim();

/**
 * A page's `<main>` as the text a reader sees.
 *
 * Tags are removed rather than replaced with a space: the pages put each block
 * element on its own line, so the newlines already separate them, while an
 * inserted space would put one either side of every `<code>` and stop
 * `<code>P</code>,` matching the file's `` `P`, ``.
 */
function mainText(name) {
  const html = pageText(name);
  const open = html.indexOf('<main');
  const close = html.indexOf('</main>');
  assert.ok(open >= 0 && close > open, `${name} carries no <main>`);
  return flatten(unescapeEntities(html.slice(open, close).replace(/<[^>]*>/g, '')));
}

/**
 * The emphasis markers taken off, leaving the words. `**x**` becomes
 * `<strong>x</strong>` on the page and the tags are already gone from that side,
 * so the file has to shed its own markers or the first paragraph to gain one is
 * reported as missing from a page that carries it.
 *
 * The guards either side of the single-marker forms are what keep `THEME_BG` and
 * `snake_case` whole: a marker only opens emphasis where a word character does
 * not run into it.
 */
const stripEmphasis = (text) => text
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/__([^_]+)__/g, '$1')
  .replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?!\w)/g, '$1$2')
  .replace(/(^|[^\w_])_(?!\s)([^_]+?)_(?!\w)/g, '$1$2');

/**
 * A code span, and the stand-in that one held out of the stripping leaves behind.
 *
 * `\u0000` has no meaning in markdown and no word character about it, so it
 * neither opens an emphasis run nor closes one and the guards above read it
 * exactly as they read the span it stands for. Written as an escape rather than
 * as the character, the way the entity table's values are, so no control
 * character sits in this file's own text.
 */
const CODE_SPAN = /`+[^`]*`+/g;
const HELD = '\u0000';

/**
 * The same, with the code spans held out of it.
 *
 * Markdown holds an emphasis marker literal inside a code span, and so does the
 * page: `` `__init__` `` reaches `<code>__init__</code>` and `mainText` strips
 * the tags back to `__init__`, while the file side resolved to `init`. The block
 * was then reported as missing from a page that carries it verbatim, which is a
 * false failure in the one check written to catch real drift. The stripping runs
 * before `flatten` drops the backticks, so it cannot tell a span from prose
 * unless the spans are taken aside first.
 *
 * Stood in for rather than split on. Markdown resolves a code span before it
 * looks for emphasis, so a span is one opaque character as far as the markers
 * are concerned, and a stand-in is that character. Splitting the text at the
 * spans and stripping each run of prose separately models it only halfway: it
 * does keep a marker inside a span, but it puts the two markers of a pair that
 * wraps one into different runs, so `` **`--debug`** `` is `**`, a span and
 * `**`, no pass sees a pair, and both markers survive onto a side the page has
 * none on. `DESIGN_LANGUAGE.md` writes five of its list items that way, so that
 * is the shape the next file published as a page is likely to arrive in.
 *
 * A lone backtick opens no span and matches nothing, which leaves it in the
 * prose where it belongs. The count is asserted rather than assumed: every
 * stand-in has to still be there to put its span back into, and a block
 * carrying the character itself would leave one over.
 */
const emphasis = (text) => {
  const spans = [];
  const held = text.replace(CODE_SPAN, (span) => { spans.push(span); return HELD; });
  const prose = stripEmphasis(held).split(HELD);
  assert.equal(
    prose.length - 1, spans.length,
    `the emphasis stripping lost a held-out code span: ${text}`
  );
  return prose.map((part, at) => (at ? spans[at - 1] + part : part)).join('');
};

/**
 * The blocks of a markdown file worth comparing against its page: paragraphs and
 * list items, with the fenced blocks, headings, tables and blockquotes left out.
 *
 * A fenced block or a table is reformatted on its way to the page - the tables
 * gain a scroll wrapper, the blocks become `<pre><code>` - so comparing those
 * would report the publishing rather than a difference. A bullet list is not:
 * `- text` becomes `<li>text</li>`, and the tag stripping on the page side
 * leaves exactly the words the file holds. Leaving list items out anyway skipped
 * 9 of QUICKSTART.md's 15 blocks and 4 of CHEATSHEET.md's 13, which is the same
 * silent drift this check was written to end: the whole gameplay list could be
 * deleted from quickstart.html with every test here green.
 *
 * An item's indented continuation lines join the item, because the page joins
 * them - they are one `<li>`.
 */
function blocks(markdown) {
  const found = [];
  let lines = [];
  let fenced = false;
  let listing = false;
  const flush = () => { if (lines.length) found.push(lines.join(' ')); lines = []; };

  for (const raw of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(raw)) { fenced = !fenced; flush(); listing = false; continue; }
    if (fenced) continue;

    const text = raw.trim();
    if (!text) { flush(); continue; }

    // A list item opens a block of its own, without its marker. The marker is
    // the page's `<li>`, not part of what the item says.
    const item = text.match(/^(?:[-*+]|\d+\.)\s+(.*)$/);
    if (item) { flush(); lines.push(item[1]); listing = true; continue; }
    // An indented line under one continues it rather than starting a paragraph.
    if (listing && /^\s{2,}/.test(raw)) { lines.push(text); continue; }
    listing = false;

    if (/^#{1,6}\s/.test(text) || text.startsWith('|') || text.startsWith('>')) { flush(); continue; }
    lines.push(text);
  }
  flush();

  // A link reads as its own text on the page, where the target is an attribute.
  return found.map((text) => flatten(emphasis(text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1'))));
}

test('docs: the emphasis stripper leaves a code span exactly as the page carries it', () => {
  // The helper the check below leans on, pinned on its own because nothing in
  // either published file exercises it: neither QUICKSTART.md nor CHEATSHEET.md
  // holds a single `*` or `_`, so the first one to gain either is also the first
  // thing to run this function at all.
  //
  // A marker inside a code span is literal in the markdown and literal on the
  // page, so taking it off one side and not the other reports a block as missing
  // from a page that carries it word for word.
  for (const said of [
    '`__init__` in code',
    '`**not bold**` in code',
    '`THEME_BG` and `snake_case`',
    'a lone ` backtick opens no span',
  ]) {
    assert.equal(emphasis(said), said, `a code span is left alone: ${said}`);
  }

  // The claims the doc comment above makes about the single-marker guards, which
  // were untested too: a marker only opens emphasis where no word character runs
  // into it, so an identifier keeps its underscores outside a span as well.
  for (const said of ['THEME_BG', 'snake_case', 'out/index.js', 'a_b_c']) {
    assert.equal(emphasis(said), said, `an identifier keeps its markers: ${said}`);
  }

  // And prose does shed them, which is the reason the function exists.
  for (const [said, left] of [
    ['**bold** prose', 'bold prose'],
    ['__bold__ prose', 'bold prose'],
    ['_italic_ prose', 'italic prose'],
    ['a *starred* word', 'a starred word'],
    ['**bold** and `__init__` and _italic_', 'bold and `__init__` and italic'],
  ]) {
    assert.equal(emphasis(said), left, `prose sheds its markers: ${said}`);
  }

  // Emphasis wrapped around a span, which is the other half of the same fault
  // and the half that outlived the first fix. The pair's two markers sit either
  // side of the span, so stripping each run of prose between the spans
  // separately leaves both of them standing - and the page, which writes the
  // pair as `<strong><code>`, carries neither. `DESIGN_LANGUAGE.md` already
  // writes five list items this way.
  for (const [said, left] of [
    ['**`--debug`** turns it on', '`--debug` turns it on'],
    ['the **`out/` folder** is built', 'the `out/` folder is built'],
    ['pass *`--probe`* instead', 'pass `--probe` instead'],
    ['a __`THEME_BG`__ value', 'a `THEME_BG` value'],
  ]) {
    assert.equal(emphasis(said), left, `emphasis around a span sheds its markers: ${said}`);
  }

  // End to end, as the check below compares the two sides: the file through
  // blocks()'s own normalizing against the page through mainText()'s. The page
  // half is spelled out here rather than read off a page, because no page
  // carries either marker yet - which is the whole gap.
  const asPage = (html) => flatten(unescapeEntities(html.replace(/<[^>]*>/g, '')));
  assert.deepEqual(
    blocks('A `__init__` and a **bold** word.'),
    [asPage('<p>A <code>__init__</code> and a <strong>bold</strong> word.</p>')],
    'a code span and a bold word resolve to the same string on both sides'
  );
  assert.deepEqual(
    blocks('Run **`--debug`** to see it.'),
    [asPage('<p>Run <strong><code>--debug</code></strong> to see it.</p>')],
    'and so does a code span the emphasis is wrapped around'
  );
});

test('docs: a page published from a repository file carries all of that file', () => {
  // docs/project-structure.html calls two of its pages "X.md as a page", and
  // until now nothing compared either pair - so an edit to the file that missed
  // the page was silent, and it was missed on two consecutive runs in the same
  // paragraph of CHEATSHEET.md: 0.7.3 added ", and which flags each probe takes"
  // and 0.7.4 added the paragraph naming test/probes/probes.mjs, neither
  // reaching the page.
  //
  // The pairing is read off that page's own listing rather than named here, so a
  // third file published as a page is covered without a second edit.
  //
  // One direction only. The pages carry a nav and a pager the files have no
  // equivalent of, and their headings gain ids, so a page holding more than its
  // file is the publishing working rather than a fault.
  const pairs = [...pageText('project-structure.html')
    .matchAll(/([\w.-]+\.html)\s+#\s+([\w.-]+\.md) as a page/g)]
    .map((found) => ({ page: found[1], file: found[2] }));
  assert.ok(pairs.length, 'project-structure.html names no page as a published file');

  for (const { page, file } of pairs) {
    assert.ok(PAGES.includes(page), `project-structure.html names ${page}, which is not a page`);

    const said = blocks(readFileSync(join(REPO_ROOT, file), 'utf8'));
    assert.ok(said.length, `${file} has nothing to compare against ${page}`);

    // Every missing block rather than the first: both times this was missed it
    // was one paragraph of a pair, and a report that stops at the first turns
    // one edit into two runs.
    const published = mainText(page);
    const missing = said.filter((block) => !published.includes(block));
    assert.deepEqual(
      missing, [],
      `${file} says ${missing.length} thing(s) ${page} does not carry:\n`
      + missing.map((block) => `  ${block}`).join('\n')
    );
  }
});

/**
 * The `test/probes/` listing out of the tree in `docs/project-structure.html`,
 * as the file names it publishes.
 *
 * Read off the indent rather than off a line count, so the tree can gain a
 * sibling above or below the folder without this going looking in the wrong
 * place: the folder's own line ends in `probes/`, every file under it is
 * indented past that, and the first line back at the folder's own depth closes
 * it.
 */
function publishedProbeTree() {
  const lines = pageText('project-structure.html').split(/\r?\n/);
  const at = lines.findIndex((line) => /^\s*probes\/\s+#/.test(line));
  assert.ok(at >= 0, 'project-structure.html publishes no test/probes/ folder');

  const depth = lines[at].search(/\S/);
  const named = [];
  for (const line of lines.slice(at + 1)) {
    if (!line.trim()) break;
    if (line.search(/\S/) <= depth) break;
    const file = line.trim().match(/^([\w.-]+\.mjs)\b/);
    if (file) named.push(file[1]);
  }
  return named;
}

test('docs: the published probe tree names every probe the repository has', () => {
  // The tree lists every file in test/probes/ with a line of its own, and until
  // now nothing compared that list against the folder - so a probe added to the
  // rig and left out of the tree published a directory the repository no longer
  // had, in silence. That is how `drop-clip` shipped: test/probes/probes.mjs
  // declared it and test/probes.test.mjs discovered it off its own source, so
  // the suite ran it with no line added anywhere, and the one place a reader
  // goes to find out what is in the folder was the half that did not move.
  //
  // Both directions, for the same reason HARNESS_EXCLUSIONS is compared both
  // ways: a name published for a file that has been deleted sends a reader to a
  // probe that is not there, which is the same fault read from the other end.
  const onDisk = readdirSync(join(REPO_ROOT, 'test', 'probes'))
    .filter((name) => name.endsWith('.mjs'))
    .sort();
  const published = publishedProbeTree();
  assert.ok(published.length, 'project-structure.html names no probe files');

  const missing = onDisk.filter((name) => !published.includes(name));
  const stale = published.filter((name) => !onDisk.includes(name));
  assert.deepEqual(
    missing, [],
    `test/probes/ holds ${missing.length} file(s) project-structure.html does not`
    + ` name: ${missing.join(', ')}`
  );
  assert.deepEqual(
    stale, [],
    `project-structure.html names ${stale.length} probe file(s) test/probes/ does`
    + ` not hold: ${stale.join(', ')}`
  );
});

/**
 * The `test/` listing out of the tree in `docs/project-structure.html`, as the
 * file names it publishes.
 *
 * Read off the indent for the reason `publishedProbeTree` is, with one
 * difference that the folder forces: `test/` holds `probes/`, whose own files
 * are published a level deeper and censused by the test above. So this takes
 * the immediate children alone - the depth of the first line under `test/` -
 * which drops the probe files out of this reading and the wrapped second line
 * of a long comment with them, since a continuation carries no filename at
 * that depth. The folder's own line is matched bare rather than by a trailing
 * comment, because unlike `probes/` it has none.
 */
function publishedTestTree() {
  const lines = pageText('project-structure.html').split(/\r?\n/);
  const at = lines.findIndex((line) => /^\s*test\/\s*$/.test(line));
  assert.ok(at >= 0, 'project-structure.html publishes no test/ folder');

  const depth = lines[at].search(/\S/);
  const named = [];
  let childDepth = null;
  for (const line of lines.slice(at + 1)) {
    if (!line.trim()) break;
    const indent = line.search(/\S/);
    if (indent <= depth) break;
    if (childDepth === null) childDepth = indent;
    if (indent !== childDepth) continue;
    const file = line.trim().match(/^([\w.-]+\.mjs)\b/);
    if (file) named.push(file[1]);
  }
  return named;
}

test('docs: the published test tree names every test file the repository has', () => {
  // The page's own description is "Every file in the CMD Space Rider repository
  // and what it holds", and its test/ listing was the one census in the file
  // that nothing held against the folder - so 0.15.1 added
  // test/repo-files.test.mjs, edited this page's root listing in the same turn
  // to name .gitignore, and left the suite a file short on the page the site
  // publishes as the file census. The probe tree above had already been caught
  // the same way and fixed; this is the sibling reading, and the two now cover
  // both levels of the folder.
  //
  // Walked over every .mjs rather than the .test.mjs files alone, since the
  // listing publishes the three shared rigs beside the cases and a reader
  // counting the folder counts all of them. Both directions, as the probe tree
  // is compared: a name published for a file since deleted sends a reader to a
  // test that is not there, which is the same fault from the other end.
  const onDisk = readdirSync(join(REPO_ROOT, 'test'))
    .filter((name) => name.endsWith('.mjs'))
    .sort();
  const published = publishedTestTree();
  assert.ok(published.length, 'project-structure.html names no test files');

  const missing = onDisk.filter((name) => !published.includes(name));
  const stale = published.filter((name) => !onDisk.includes(name));
  assert.deepEqual(
    missing, [],
    `test/ holds ${missing.length} file(s) project-structure.html does not`
    + ` name: ${missing.join(', ')}`
  );
  assert.deepEqual(
    stale, [],
    `project-structure.html names ${stale.length} test file(s) test/ does`
    + ` not hold: ${stale.join(', ')}`
  );
});

/* ===== The nav's own geometry =====
   Everything below is decided by the stylesheet as text, so it runs without a
   browser - which is the point. A browser was the only thing that had ever
   checked the bar's height or the caret's box, and neither was right. */

const VIEWPORT = { w: 1280, h: 900 };
const px = (value, what) => style.lengthPx(value, VIEWPORT, what);

/** One side of a box shorthand, by CSS's own one-to-four value order. */
function side(shorthand, which) {
  const parts = String(shorthand).trim().split(/\s+/);
  const [top, right = top, bottom = top, left = right] = parts;
  return { top, right, bottom, left }[which];
}

/**
 * The leading token of a border shorthand, read as its width - the all-sides
 * `border` and a per-side `border-top` alike, since both are the same three
 * components in the same order.
 *
 * No component of the three is reliably first, so this is a bargain rather than
 * a claim about position: `border: solid 1px red` states a width of 1px and
 * hands the style back here, and `border: red 1px solid` hands back the colour.
 * What makes taking the leading token safe is that neither of those is a length:
 * `px` refuses a token it cannot resolve rather than answering something
 * plausible, so the inputs this reader is wrong about throw instead of returning
 * a figure. A shorthand stating no width at all - `border: solid red`, whose
 * width is the 3px `medium` initial - leaves a style or a colour here and is
 * refused by that same route. Neither sheet writes a border in either form, and
 * the refusal cases after `BORDER_FORMS` pin the path all three take: the two
 * out-of-order shorthands named above beside the width-less
 * `{ 'border-top': 'solid red' }`, so the bargain is held to the inputs this
 * paragraph cites and not only to the ones that state no width.
 */
const borderWidth = (shorthand) => String(shorthand).trim().split(/\s+/)[0];

/**
 * The ten keywords `<line-style>` takes, which is the whole of what decides
 * whether a border is drawn at all.
 */
const LINE_STYLES = [
  'none', 'hidden', 'dotted', 'dashed', 'solid', 'double', 'groove', 'ridge', 'inset', 'outset',
];

/**
 * The style out of a border shorthand, the all-sides `border` and a per-side
 * `border-top` alike, or undefined for one that states none.
 *
 * Matched against the keywords rather than taken by position, which is the one
 * place this differs from `borderWidth` above: a shorthand may write its three
 * components in any order, so `border: solid 1px red` and `border: red 1px solid`
 * say the same thing as `border: 1px solid red`, and no component of the three is
 * reliably first. The width reader takes the leading token anyway, on the bargain
 * recorded there rather than on position - an out-of-order shorthand hands it a
 * style or a colour, which is not a length, so `framing({ border: 'solid 1px
 * red' })` throws out of `px` rather than answering 2px for a 1px border. A
 * keyword match has no such edge to trade away, which is why this half does not
 * make the same bargain.
 *
 * Undefined is the shorthand's own reset rather than an absence: `border: 1px`
 * sets every style it writes to the `none` initial, so a side read through a
 * shorthand that names no style draws nothing. `framing` below reads it that way.
 */
const borderStyle = (shorthand) => String(shorthand).trim().split(/\s+/)
  .find((token) => LINE_STYLES.includes(token));

/**
 * Which layout a width query selects, or null for a prelude that is not one.
 *
 * `max-width` is the narrow layout's half of the boundary and `min-width` is the
 * wide layout's, so the bound decides which side a block belongs to and the
 * property alone does not. Reading `width:` and stopping there put every width
 * block in the narrow layout, which is backwards in both directions at once for
 * a `min-width` one: folded into the layout it is switched off in, and left out
 * of the layout it is switched on in. Nothing showed it while the sheet carried
 * exactly one query.
 */
function widthBound(prelude) {
  if (/\bmax-width\s*:/.test(prelude)) return 'narrow';
  if (/\bmin-width\s*:/.test(prelude)) return 'wide';
  return null;
}

/**
 * Whether a rule applies in one of the site's two layouts.
 *
 * The two layouts are the top-level cascade, and that cascade plus whichever
 * width blocks that side of the boundary turns on. Blocks keyed on anything
 * other than width - the colour re-inking, the reduced-motion rule - are in
 * neither: they carry no geometry, and folding them in would answer for a
 * condition nothing here asked about. That is the same reason page-style.mjs
 * leaves every at-rule out of its own `declarationsFor`, which is the wide
 * answer.
 *
 * The breakpoint test below asserts the sheet names no width query this cannot
 * place, so a query written in some third form fails there rather than being
 * sorted into a layout by default.
 */
function appliesIn(rule, layout) {
  if (!rule.at.length) return true;
  return rule.at.every((prelude) => widthBound(prelude) === layout);
}

/**
 * The declarations that apply to a selector in one layout, folded as the
 * cascade folds them: specificity first, document order breaking a tie. Several
 * selectors fold together, so the caret button is read as the button rule plus
 * the `.sub-toggle` rule that narrows it, the way a browser reads it.
 *
 * Document order alone is not enough, and the caret is why. A media query
 * contributes no specificity, so the narrow block's `.has-sub > button::after`
 * at (0,1,2) loses to the top-level `[aria-expanded="true"]` rule at (0,2,2)
 * however the file is ordered - a rule the narrow layout appears to override and
 * does not.
 */
function declIn(layout, ...selectors) {
  const matched = [];
  style.rules.forEach((rule, order) => {
    if (!appliesIn(rule, layout)) return;
    const named = rule.selectors.filter((sel) => selectors.includes(sel));
    if (!named.length) return;
    // A rule's selector list is several rules as far as the cascade is
    // concerned, so the most specific of the ones the caller named is the one
    // that weighs.
    const [spec] = named.map(specificity).sort(compareSpecificity).reverse();
    matched.push({ rule, spec, order });
  });
  matched.sort((a, b) => compareSpecificity(a.spec, b.spec) || a.order - b.order);

  // Folded through `foldDeclarations` rather than assigned, so a shorthand clears
  // the longhands it writes over the way the cascade clears them. Without that a
  // sheet stating `border-top: 8px solid red` in one rule and `border: 1px solid`
  // in a later one leaves both keys standing, and `framing` below - which prefers
  // the side, because that is the order the cascade resolves the two in - answers
  // for a declaration a browser has already thrown away.
  //
  // Each rule is named as it is folded, so the one pairing `foldDeclaration`
  // refuses says which rule of the sheet carried it - the layout fold being the
  // second of the two depths that refusal is reached at.
  const decl = {};
  for (const { rule } of matched) foldDeclarations(decl, rule.declarations, rule.name);
  // Recorded while `boxesRead` below is holding the door open, so the boxes a
  // bar child's height is read from are known from the reading itself.
  const asked = selectors.join(' + ');
  readingBoxes?.set(asked, { named: asked, decl });
  return decl;
}

/**
 * The boxes read while one bar child's height was computed, keyed by the
 * selectors each was asked for.
 *
 * `BAR_CHILDREN` names the bar's children; the functions in it reach past those
 * children to the boxes that decide each one - `.brand svg` for the mark,
 * `.menu a` and the two caret shapes for the tallest entry - and a block margin
 * stated on one of those is drawn bar height that no sum here counts. Those
 * selectors are not listed a second time beside the table, because the table is
 * already the one statement of them and a list written beside it is the thing
 * that drifts. `declIn` is the single door every one of those boxes is read
 * through, so the reading is what names them.
 *
 * Keyed by the selectors the caller named, which folds the two `declIn` calls
 * behind a `controlHeight` - its line box and its framing - back into the one
 * box they are, and keeps the pair `('.has-sub > button', '.has-sub >
 * .sub-toggle')` apart from the button read on its own: the cascade answers
 * differently for the two, and the sum reads both.
 */
let readingBoxes = null;

function boxesRead(read) {
  const outer = readingBoxes;
  readingBoxes = new Map();
  try {
    return { height: read(), boxes: [...readingBoxes.values()] };
  } finally {
    readingBoxes = outer;
  }
}

/**
 * The padding and border a box adds around its own content, on one axis.
 *
 * `block` is the pair a height is built out of and is what every caller wanted
 * until 0.16.18, so it is the default; `inline` is the same sum across the row,
 * which is what the dropdown's own width is spent on.
 *
 * Both halves read the same set of forms, which they did not until 0.16.25: the
 * padding half has always read the per-side longhand where one is stated and the
 * shorthand otherwise, and the border half read `border` and nothing else, twice.
 * So a `border-top`, a `border-bottom` or a `border-width` was drawn height no box
 * read through here counted - which is every box in the bar's height sum, its own
 * and each of the three children and each control and the menu's list item. The
 * walk already knew it for one box and worked around it by hand, reading `.nav`'s
 * own `border-bottom` through `borderWidth` beside the call, and nothing covered
 * the rest. Verified on an otherwise unchanged sheet, each alone, every one of
 * which left the wide walk reporting 60px against the 60px --bar declares and all
 * 23 cases here green, and every one of which this walk now reports:
 * `.nav-bar { border-top: 8px solid red }` draws 68px, exactly the 68px --clear
 * resolves to, so the --s2 gap picked to sit under the bar is gone and an anchored
 * heading lands flush against it; `.menu a { border-top: 8px solid red }` takes the
 * entry from a 42px box to 49px and the bar to 67px; `.brand { border-bottom: 20px
 * solid red }` makes the brand the tallest child at 44px against the menu's 42px
 * and draws 62px; `.menu > li { border-top: 2px solid red }` draws the same 62px
 * and was the one form of the list item's box 0.16.24 did not close; and
 * `border-width: 8px 0` with `border-style: solid` on the bar draws 76px through a
 * second route again, since it sets no `border` key for the `?? '0'` to miss.
 *
 * A side is read the way its padding is: the per-side longhand, then
 * `border-width` by the same one-to-four order, then the `border` shorthand the
 * whole box shares. That preference order is the cascade's, and it is correct in
 * both directions only because `foldDeclarations` clears what a shorthand writes
 * over - so a sheet stating a longhand and then a shorthand leaves no longhand
 * here to prefer, and the one pairing that cannot be folded at all is refused
 * there rather than answered for here. `framing` therefore takes a decl carrying
 * both forms without complaint: by the time it has one, the pair is the per-side
 * override a browser resolves it as.
 *
 * A side shorthand stating no width of its own - `border-top: solid red`, whose
 * width is `medium` - throws out of `px`, as `border: solid red` always has. The
 * resolver refuses a length it cannot resolve rather than answering 3px, and
 * nothing in either sheet writes a border that way.
 *
 * A side's width is only half of what it draws, and 0.16.26 closed the other
 * half: `border-style`'s initial is `none`, and a side whose style is absent,
 * `none` or `hidden` is drawn at nothing however wide a width it states. So the
 * style is read beside the width, off the same four routes in the same
 * preference order, and the figure this helper answers with is the width a
 * browser draws rather than the width the sheet states. Until 0.16.26 the width
 * was counted on its own, and `.nav-bar { border-width: 8px 0 }` with no style
 * beside it reported 76px of bar against the 60px --bar declares - a border
 * nobody can see read as a taller bar and sent a reader to the wrong term.
 * `.nav-bar { border-top-width: 8px }` was the same reading by the per-side
 * route, at 68px. Both arrived with 0.16.25: until it, the border half read
 * `borderWidth(decl.border ?? '0')` and nothing else, so a `border-width` with no
 * `border` key answered 0, which is what a browser draws.
 *
 * `border-style` and `border-top-style` are the other direction of that same
 * gate, and the quiet one: a style stated with no width of any kind draws at the
 * 3px `medium` initial, by a route that reaches no width key for `px` to refuse.
 * So it is refused here instead, on the same bargain. It left all 24 cases here
 * green while the wide walk went on reporting 60px against the 60px --bar
 * declares and `.nav` drew 66px, which is 6px of the --s2 gap --clear was picked
 * to leave under the bar. A style that draws nothing is still nothing, so `none`
 * and `hidden` answer 0 rather than throwing.
 *
 * A side shorthand naming no style of its own resets that side's style to the
 * `none` initial, exactly as a browser does, rather than falling through to the
 * `border-style` beside it: `border-style: solid; border-top: 8px` draws nothing
 * on the top and the 3px medium on the other three. The width half stops at a
 * present side shorthand the same way, and the two `?? 'none'` below are the only
 * reason the style half needs a clause of its own to do it: `borderWidth` hands
 * back a token for any value a key holds, so a width route that reaches a
 * `border-top` can never fall through to the `border-width` beside it either.
 * The one place the two halves genuinely read a shorthand differently is how each
 * picks its token out of it, which `borderStyle` records.
 */
function framing(decl, named, axis = 'block') {
  const [from, to] = axis === 'block' ? ['top', 'bottom'] : ['left', 'right'];
  const pad = (which) => px(decl[`padding-${which}`] ?? side(decl.padding ?? '0', which), `${named} padding-${which}`);
  const edge = (which) => {
    const width = decl[`border-${which}-width`]
      ?? (`border-${which}` in decl ? borderWidth(decl[`border-${which}`]) : undefined)
      ?? ('border-width' in decl ? side(decl['border-width'], which) : undefined)
      ?? ('border' in decl ? borderWidth(decl.border) : undefined);

    // The same four routes, in the same order. A shorthand that states no style
    // answers `none` rather than passing the question on, because that is what it
    // writes: the two `?? 'none'` are the shorthand's own reset and not a default
    // for a route that said nothing.
    const stated = decl[`border-${which}-style`]
      ?? (`border-${which}` in decl ? borderStyle(decl[`border-${which}`]) ?? 'none' : undefined)
      ?? ('border-style' in decl ? side(decl['border-style'], which) : undefined)
      ?? ('border' in decl ? borderStyle(decl.border) ?? 'none' : undefined);

    // A side with no style that draws is drawn at nothing, whatever width any
    // route states for it.
    if (stated === undefined || ['none', 'hidden'].includes(stated)) return 0;

    // It draws, so the stated width is the drawn one - and a style stated with no
    // width at all is the `medium` initial, which this resolver refuses rather
    // than answering 3px for. `border-top: solid red` and `border: solid red` are
    // refused in `px` instead, since both set a key whose leading token is read as
    // the width.
    if (width === undefined) {
      throw new Error(
        `${named} states border-${which}-style: ${stated} and no width of any kind, so that `
        + 'border is drawn at the 3px `medium` initial, which this resolver does not resolve'
      );
    }
    return px(width, `${named} border-${which} width`);
  };
  return pad(from) + pad(to) + edge(from) + edge(to);
}

/**
 * The font size a declaration states, out of `font-size` or out of the `font`
 * shorthand that carries it.
 *
 * Both forms are in this stylesheet on purpose - `.menu a` states the size on a
 * line of its own and `.has-sub > button` carries it in a shorthand - so a
 * reader of one and not the other answers for half the row.
 */
function fontSize(decl, named) {
  const declared = decl['font-size']
    ?? String(decl.font ?? '').match(/(?:^|\s)(\d*\.?\d+(?:px|r?em))(?=[/\s]|$)/)?.[1];
  assert.ok(declared, `${named} states no font size of its own`);
  return px(declared, `${named} font-size`);
}

/**
 * The line box a control states for itself.
 *
 * A control with no line box of its own inherits one from the body, in a unit
 * this resolver has no font size to turn into pixels. That is not a gap in the
 * resolver - it is the fault itself, and it is why the caret button drew a
 * 34.50px box beside a 41.09px link. It is also why `.brand` and `.nav-toggle`
 * now state theirs: both are children of the bar, so both decide its height.
 */
function lineBox(layout, ...selectors) {
  const decl = declIn(layout, ...selectors);
  const named = selectors.join(' + ');
  assert.ok(decl['line-height'], `${named} states no line box of its own`);
  return px(decl['line-height'], `${named} line-height`);
}

/**
 * The border-box height one of the menu's controls draws, from the three things
 * that decide it for a single line: the line box, the padding above and below
 * it, and the border.
 */
function controlHeight(layout, ...selectors) {
  return lineBox(layout, ...selectors) + framing(declIn(layout, ...selectors), selectors.join(' + '));
}

/**
 * The direct children of an element, each as its own opening tag.
 *
 * Depth-tracked rather than matched, so the svg's seven shapes inside the brand
 * are not read as children of the bar. A self-closing tag opens nothing.
 */
function childTags(markup, openTag) {
  const at = markup.indexOf(openTag);
  assert.ok(at >= 0, `the markup carries no ${openTag}`);

  const tags = [];
  let depth = 0;
  for (const found of markup.slice(at + openTag.length).matchAll(/<(\/?)[a-z][\w-]*\b([^>]*)>/gi)) {
    if (found[1] === '/') {
      if (depth === 0) break;  // the container's own closing tag
      depth--;
      continue;
    }
    if (depth === 0) tags.push(found[0]);
    if (!found[2].trimEnd().endsWith('/')) depth++;
  }
  return tags;
}

/** The single class on a tag, which is the selector the stylesheet reaches it by. */
function classOf(tag) {
  const named = tag.match(/class="([^"]*)"/);
  assert.ok(named, `a child of the bar carries no class, so no rule here names it: ${tag}`);
  const classes = named[1].trim().split(/\s+/);
  assert.equal(classes.length, 1, `a child of the bar carries ${classes.length} classes: ${tag}`);
  return `.${classes[0]}`;
}

/**
 * How each direct child of `.nav-bar` decides its own content height, before its
 * own padding and border are added around it.
 *
 * A stylesheet read as text cannot work this out: it would have to know that the
 * brand holds a sized mark beside its text and that the menu is a row of list
 * items each holding a control. So it is stated here - and the walk below
 * asserts this table names exactly the children the markup holds, so a fourth
 * child added to the bar fails rather than being quietly left out of the
 * maximum.
 */
const BAR_CHILDREN = {
  // The mark and the text beside it, whichever is taller. Both are --s5 today,
  // which is the point of stating the brand's line box at all.
  '.brand': (layout) => Math.max(
    lineBox(layout, '.brand'),
    px(declIn(layout, '.brand svg').height, '.brand svg height'),
  ),
  '.nav-toggle': (layout) => lineBox(layout, '.nav-toggle'),
  // The menu's own box adds nothing - its margin and padding are both asserted
  // at zero below - so its height is the tallest entry in it. The three shapes
  // an entry can take are folded rather than assumed equal; the caret test above
  // asserts two of them match, and this does not rest on that holding.
  //
  // Plus the `li` each of those controls sits in, which is the box `.menu`
  // actually lays out: `.menu` is the flex container and `.menu > li` is the flex
  // item, so the line's cross size is the `li`'s margin box and the control
  // inside it is one element further in. The control's own margin is read in the
  // walk below, off the boxes this function was seen to read; the `li`'s box was
  // read by nothing at all. Verified: with `.menu > li { padding-top: 8px }` and
  // nothing else touched, all 23 cases here passed and the wide walk went on
  // reporting 60px against the 60px --bar declares, while the entry's box is 50px
  // and `.nav` draws 68px - exactly the 68px --clear resolves to, so the --s2 gap
  // picked to sit under the bar was gone and an anchored heading landed flush
  // against it; at 16px the bar is 76px and the heading is under it.
  // `border-top: 2px solid` took it the same way, and `margin-top: 8px` took it
  // through the margin half with the same 23 cases green.
  //
  // Both selector strings, because the sheet names this one box two ways - the
  // child combinator at the nav block and the descendant form in the one rule
  // that stops the prose rhythm - and `declIn` folds the rules whose selector
  // list holds the caller's selector whole, so a reader naming one of them misses
  // everything stated through the other. Naming both also puts the box in
  // `readingBoxes`, so the margin half comes from the same reading as every other
  // box here rather than from a second list.
  '.menu': (layout) => Math.max(
    controlHeight(layout, '.menu a'),
    controlHeight(layout, '.has-sub > button'),
    controlHeight(layout, '.has-sub > button', '.has-sub > .sub-toggle'),
  ) + framing(
    declIn(layout, '.menu > li', '.menu li'),
    `${layout} .menu > li + .menu li`,
  ),
};

/** Whether a child of the bar is drawn, and drawn in the bar's own flow. */
function inFlow(decl) {
  return (decl.display ?? 'inline') !== 'none'
    && !['absolute', 'fixed'].includes(decl.position ?? 'static');
}

/**
 * Every form a border states a width in, against the block pair and the inline
 * pair `framing` should take out of each.
 *
 * `decl` is a declaration set as `declIn` hands one over, so these are the forms
 * after the fold rather than as a sheet writes them - which is why a shorthand
 * sitting beside the longhand that overrode it is here, and a longhand sitting
 * beside the shorthand it overrode is not: `foldDeclarations` has already cleared
 * the second of those pairs.
 *
 * The pair is the width a browser draws and not the width the sheet states, which
 * is what moved three of these figures in 0.16.26: a side whose style is absent,
 * `none` or `hidden` draws nothing however wide it is stated, so `border-width`
 * with no style beside it answers 0 on both axes, and a `border-width` under a
 * `border-top: 8px solid red` answers for the one side that names a style. Each of
 * the three has a set beside it where a style does draw, which is the form the
 * shipped sheet writes and the only form the figures the site rests on come out
 * of.
 *
 * The forms that state only a style - whose width is the `medium` initial - sit in
 * the assertions after the table instead, since what they have to answer is a
 * refusal rather than a figure.
 */
const BORDER_FORMS = [
  { what: 'no border at all', decl: {}, block: 0, inline: 0 },
  { what: 'the all-sides shorthand', decl: { border: '1px solid red' }, block: 2, inline: 2 },
  { what: 'the all-sides shorthand at zero', decl: { border: '0' }, block: 0, inline: 0 },
  {
    what: 'a block longhand, which was height nothing counted',
    decl: { 'border-top': '8px solid red' },
    block: 8,
    inline: 0,
  },
  {
    what: 'the other block longhand',
    decl: { 'border-bottom': '20px solid red' },
    block: 20,
    inline: 0,
  },
  {
    what: 'an inline longhand, which the row did not count either',
    decl: { 'border-left': '4px solid red' },
    block: 0,
    inline: 4,
  },
  {
    what: 'a longhand over the shorthand, as .card and the narrow .sub write it',
    decl: { border: '1px solid red', 'border-top': '8px solid red' },
    block: 9,
    inline: 2,
  },
  {
    what: 'border-width with no style, which is a width a browser draws at nothing',
    decl: { 'border-width': '8px 0' },
    block: 0,
    inline: 0,
  },
  {
    what: 'the same widths with a style on one of the two sides, where only that side draws',
    decl: { 'border-width': '8px 0', 'border-top-style': 'solid' },
    block: 8,
    inline: 0,
  },
  {
    what: 'border-width in all four values, none of which is drawn without a style',
    decl: { 'border-width': '1px 2px 3px 4px' },
    block: 0,
    inline: 0,
  },
  {
    what: 'the same four values with a style beside them, which draws all four',
    decl: { 'border-width': '1px 2px 3px 4px', 'border-style': 'solid' },
    block: 4,
    inline: 6,
  },
  {
    what: 'a side shorthand over border-width, where only the side names a style',
    decl: { 'border-width': '1px', 'border-top': '8px solid red' },
    block: 8,
    inline: 0,
  },
  {
    what: 'a per-side width longhand, which outranks the side shorthand carrying it',
    decl: { 'border-top': '8px solid red', 'border-top-width': '2px' },
    block: 2,
    inline: 0,
  },
  {
    what: 'a per-side width with no style, the second route a stated width is drawn at nothing by',
    decl: { 'border-top-width': '8px' },
    block: 0,
    inline: 0,
  },
  {
    what: 'the same width with its own style longhand beside it, which draws it',
    decl: { 'border-top-width': '8px', 'border-top-style': 'solid' },
    block: 8,
    inline: 0,
  },
  {
    what: 'a side shorthand naming no style, which resets that side and leaves the rest drawn',
    decl: { 'border-style': 'solid', 'border-width': '0 0 4px', 'border-top': '8px' },
    block: 4,
    inline: 0,
  },
  {
    what: 'a token rather than a figure, resolved the way every other length here is',
    decl: { border: 'var(--s2) solid red' },
    block: 16,
    inline: 16,
  },
];

test('docs: framing reads a border in every form the sheet may state one', () => {
  // The padding half of `framing` has always read the per-side longhand where one
  // is stated and the shorthand otherwise. The border half read the `border`
  // shorthand and nothing else, doubled, until 0.16.25 - so a `border-top`, a
  // `border-bottom` or a `border-width` was drawn height that no box read through
  // here counted, which is every box the bar's height is summed out of. The walk
  // below knew it for one box and read `.nav`'s own `border-bottom` beside the
  // call by hand; nothing covered the rest, and nothing in the shipped sheet
  // exercises it, since no box the bar reads states a border longhand on either
  // axis today.
  //
  // So the forms are stated here rather than waited for. A case that read the
  // sheet would go on passing for as long as the sheet stays in the one form the
  // old reader could take, which is exactly how this went unseen through four
  // rounds of closing the bar's other height terms.
  //
  // 0.16.25 then counted every width it had learned to read whether or not a style
  // beside it drew one, which is the whole of what 0.16.26 closed: the pairs below
  // are the width a browser draws, so `border-width: 8px 0` alone is 0 and the
  // same declaration under a `border-style: solid` is 16. The shipped sheet states
  // a style wherever it states a width, which is what kept this a latent reading
  // rather than a wrong figure on the site - and the reason every form here is
  // stated rather than read off the sheet.
  for (const { what, decl, block, inline } of BORDER_FORMS) {
    assert.equal(
      framing(decl, what), block,
      `${what}: the block pair of that border is ${block}px`
    );
    assert.equal(
      framing(decl, what, 'inline'), inline,
      `${what}: the inline pair of that border is ${inline}px`
    );
  }

  // The padding half is read the same way, and the two now answer for one set of
  // forms rather than two. A box stating both reads each from its own side.
  assert.equal(
    framing({ padding: '4px', 'padding-top': '10px', border: '1px solid red' }, 'both halves'),
    10 + 4 + 1 + 1,
    'the padding longhand wins its own side, the shorthand answers for the other, and the border is read beside them'
  );

  // And a border stating no width of its own is refused rather than answered for
  // with the 3px `medium` resolves to. That is the bargain the length resolver
  // strikes, and the reason a figure out of this helper can be trusted at all.
  //
  // The two out-of-order shorthands are that same bargain paid on an input that
  // does state a width, and they are the cases both border readers' comments
  // rest on: `borderWidth` takes the leading token, so `border: solid 1px red`
  // hands it a style and `border: red 1px solid` hands it a colour, and neither
  // of those is a length. What they pin is the inputs those two paragraphs cite.
  //
  // The rewrite this bargain exists to stop is a `borderWidth` that found the
  // first length-looking token rather than the first token, and it does two
  // different things to the three entries below. On the two out-of-order ones it
  // answers 2 for a 1px border in silence, which is the whole of what they are
  // here for. On the width-less one it leaves the side no width at all - and
  // that is the rewrite's reading rather than this reader's: `border-top: solid
  // red` holds no length, so under that rewrite no route reaches a width key for
  // it and `framing` throws its own `does not resolve` where this loop matches
  // `/cannot resolve/`, failing on the message rather than on a missing
  // exception. As the reader stands, that entry does reach a width key, by the
  // second route - `borderWidth` hands `px` the token `solid`, which is refused
  // there with `cannot resolve` - and that is why it passes as written. Taken at
  // its most literal the rewrite never reaches this block at all, since
  // `BORDER_FORMS`' `border: var(--s2) solid red` is 16px through a token no
  // length pattern matches; so the form worth holding the bargain against takes
  // a `var()` and `thin`/`medium`/`thick` too, and with that much
  // `BORDER_FORMS` passes whole.
  //
  // Hence the order below. The runner stops a test at its first failed
  // assertion, so whichever of the three runs first is the one a run sees fail.
  // Before 0.16.28 that was the width-less entry, reporting a `border-top-style`
  // stated with no width - the right rewrite under the wrong name, saying
  // nothing about a shorthand that has started answering 2px for a 1px border -
  // while the two out-of-order entries sat behind it holding the claim rather
  // than reporting it. With them ahead of it the run reports a missing exception
  // against `border: solid 1px red`, the input the bargain is actually about.
  // Verified both ways. No figure moves either way: all three throw today, and
  // the suite is 1005 green before the reorder and after it.
  for (const [what, decl] of [
    ['a shorthand leading with its style over a 1px width', { border: 'solid 1px red' }],
    ['a shorthand leading with its colour over the same width', { border: 'red 1px solid' }],
    ['a border stating only a style and a colour', { 'border-top': 'solid red' }],
  ]) {
    assert.throws(
      () => framing(decl, what),
      /cannot resolve/,
      `${what}: the leading token this reader takes as the width is not a length this resolver knows`
    );
  }

  // `border-style` and `border-top-style` are that same value by a route that
  // sets no width key at all, so nothing was there for `px` to refuse and the
  // side read 0 - which is the whole defect this case was written for, by a
  // fourth route. `.nav-bar { border-style: solid }` is 3px above the bar and 3px
  // below it, and left all 24 cases here green while the wide walk went on
  // reporting 60px against the 60px --bar declares and `.nav` drew 66px. A style
  // that draws nothing is still nothing, so `none` and `hidden` answer 0 rather
  // than throwing, and the one axis is refused without the other being disturbed.
  for (const [what, decl] of [
    ['the all-sides style', { 'border-style': 'solid' }],
    ['a per-side style longhand', { 'border-top-style': 'dashed' }],
    ['a style beside a width on the other axis', { 'border-style': 'solid', 'border-left-width': '4px' }],
  ]) {
    assert.throws(
      () => framing(decl, what),
      /does not resolve/,
      `${what} draws at the medium initial, which is not a length this resolver answers for`
    );
  }
  for (const [what, decl, block] of [
    ['a style that draws nothing', { 'border-style': 'none' }, 0],
    ['a hidden style', { 'border-top-style': 'hidden' }, 0],
    ['a style the width beside it answers for', { 'border-style': 'solid', 'border-width': '8px 0' }, 16],
  ]) {
    assert.equal(framing(decl, what), block, `${what}: the block pair of that border is ${block}px`);
  }
});

test('docs: the caret button draws the same box as the link beside it', () => {
  // Three of the four groups are a link and a caret button side by side, and
  // both take the same hover border, so a box that does not match is a box that
  // shrinks and re-centres as the pointer crosses between them. On usage.html
  // it showed without any interaction at all: the current page's underline and
  // the caret's bottom border were painted 3.29px apart.
  // The wide layout, which is the one that draws the caret at all: the narrow
  // block hides the three caret-only buttons and blanks the glyph on the fourth.
  const link = controlHeight('wide', '.menu a');

  assert.equal(
    controlHeight('wide', '.has-sub > button', '.has-sub > .sub-toggle'), link,
    'the caret-only button and the link beside it draw the same border box'
  );
  // Reference is the one group whose button carries its own text, so it is
  // read without the .sub-toggle rule and still has to match its neighbours.
  assert.equal(
    controlHeight('wide', '.has-sub > button'), link,
    'the Reference button and the menu links draw the same border box'
  );
});

/** A `content` value as the glyph it draws, with the quotes CSS writes it in off. */
const glyph = (value) => String(value ?? '').replace(/^(["'])(.*)\1$/, '$2');

test('docs: the caret glyph follows the layout and the state it describes', () => {
  // The caret says what the button does, so a layout where the button does
  // nothing has to draw no caret - and the narrow layout is exactly that: it
  // opens every group, hides the three caret-only buttons and turns Reference's
  // into a label with `cursor: default`.
  //
  // Blanking it took two rules rather than one. A media query contributes no
  // specificity, so the narrow block's `.has-sub > button::after` at (0,1,2)
  // could not reach the top-level `[aria-expanded="true"]` rule at (0,2,2), and
  // a group opened on the wide layout carried its `^` across the breakpoint onto
  // a label - `Reference ^`, advertising a control that no longer toggles
  // anything. Nothing in the suite could see it: the resolver folded rules in
  // document order and modelled no specificity at all.
  //
  // Both states are reachable on both layouts, because the attribute survives a
  // resize on its own; docs.js now clears it as well, which the test below pins.
  const caret = (layout, expanded) => glyph(declIn(
    layout,
    '.has-sub > button::after',
    ...(expanded ? ['.has-sub > button[aria-expanded="true"]::after'] : []),
  ).content);

  assert.equal(caret('wide', false), 'v', 'a closed group points down on the wide layout');
  assert.equal(caret('wide', true), '^', 'an open group points up on the wide layout');
  assert.equal(caret('narrow', false), '', 'the narrow layout draws no caret on a closed group');
  assert.equal(
    caret('narrow', true), '',
    'the narrow layout draws no caret on a group left open across the breakpoint'
  );
});

test('docs: a group left open on the wide layout does not stay open across the breakpoint', () => {
  // The stylesheet takes the glyph away, but the attribute underneath it is the
  // DOM's and only the script can clear it: `aria-expanded="true"` on a button
  // the narrow layout has made a static label announces a state the page cannot
  // change. docs.js sets the attribute only while `wide.matches`, so without a
  // listener on that same MediaQueryList nothing ever put it back.
  const script = readFileSync(join(DOCS, 'assets', 'docs.js'), 'utf8');
  assert.match(
    script, /wide\.add(EventListener\(\s*'change'|Listener\()/,
    'docs.js listens for the layout changing under it'
  );
  assert.match(
    script, /if\s*\(!wide\.matches\)\s*closeSubs\(null\)/,
    'crossing into the narrow layout closes every group, so no button is left announcing one'
  );
});

test('docs: the narrow layout shows every dropdown list, whatever state it was left in', () => {
  // Below the breakpoint there are no dropdowns to open: the stylesheet shows
  // every group, hides the three caret-only buttons and turns Reference's into a
  // label. The narrow block's `display: block` on `.sub` is the only thing
  // drawing the four pages under Reference there - Project Structure, Terminal
  // Requirements, How It Works and Cheatsheet - and the script change that
  // cleared the stale caret made it load-bearing: docs.js now sets
  // `aria-expanded="false"` on every group when the layout narrows, so the
  // top-level reveal rule does not apply on the narrow layout either.
  //
  // Verified by mutation before this was written: take `display: block` out of
  // the narrow block and the whole suite was green with four of the site's ten
  // pages unreachable at every narrow width, which is the 0.7.5 defect back.
  //
  // Both states, for the same reason the caret is read in both. The attribute is
  // the DOM's, so a page loaded straight into a narrow window has never had one
  // set at all, while one narrowed from the wide layout has.
  const display = (layout, expanded) => declIn(
    layout,
    '.sub',
    ...(expanded ? ['.has-sub > button[aria-expanded="true"] + .sub'] : []),
  ).display;

  assert.equal(display('narrow', false), 'block', 'the narrow layout shows a group nothing has opened');
  assert.equal(display('narrow', true), 'block', 'and one left open above the breakpoint');

  // The wide layout is the other half of the same rule, and the half that would
  // not have caught the mutation on its own: there a closed group is hidden and
  // the reveal rule is what opens it.
  assert.equal(display('wide', false), 'none', 'the wide layout hides a closed group');
  assert.equal(display('wide', true), 'block', 'and the reveal rule opens an expanded one');
});

test('docs: the last menu group anchors its dropdown to its own right edge', () => {
  // The breakpoint guarantees the *collapsed* row fits, and nothing more. `.menu`
  // is left-packed, so every panel hangs rightward from the left edge of its own
  // group, and the last group's left edge is far enough along that its panel
  // needed 1050px of viewport: measured in chromium, the opened Reference panel
  // ran 841.47px to 1049.73px at every wide width up to 1049px, which is 98.73px
  // past the edge of a 951px viewport with four entries clipped mid-word and
  // nothing able to scroll to them, `.nav` being fixed. Anchoring the last
  // group's panel to its own right edge hangs it inward instead, into room the
  // row has by definition.
  //
  // What is pinned here is the agreement between the two declarations, not the
  // drawn width: the project has no browser runner and must not gain one. So this
  // is the same shape as the caret checks above - which of two rules naming the
  // same element wins, per layout - and 1049.73px stays a figure in a comment
  // beside the rule it explains.
  const LAST = '.menu > li:last-child .sub';
  const wide = declIn('wide', '.sub', LAST);

  assert.equal(wide.left, 'auto', 'the last group gives up the left anchor the base rule sets');
  assert.equal(wide.right, '0', 'and takes the right edge of its own group instead');

  // The override has to outweigh `.sub` rather than merely follow it, which is
  // the lesson the caret cost: `.sub` is (0,1,0) and this is (0,3,1), so document
  // order is not what is deciding it and a rule moved up the file still wins.
  assert.ok(
    compareSpecificity(specificity('.sub'), specificity(LAST)) < 0,
    'the last-group rule outweighs the base .sub rule, so its anchor does not rest on file order'
  );

  // Harmless on the narrow layout rather than absent from it. The rule is top
  // level, so it applies there too, but the narrow block takes `.sub` out of
  // positioned flow and neither offset reaches a static box.
  assert.equal(
    declIn('narrow', '.sub', LAST).position, 'static',
    'the narrow layout stacks the lists in flow, where left and right do nothing'
  );

  // The selector is positional, so the markup has to keep a group last. A plain
  // link in that place and the rule matches nothing, silently, and the panel goes
  // back over the edge - which `docs: the nav is the same markup on every page`
  // would not catch, since it only asks that all ten pages agree.
  for (const name of PAGES) {
    const entries = menuEntriesOf(navOf(name));
    assert.ok(entries.length, `${name} carries no menu entries`);
    assert.match(
      entries[entries.length - 1], /class="has-sub"/,
      `${name} ends its menu with a plain entry, so the positional rule anchors no panel`
    );
  }
});

test('docs: the wide dropdown caps itself to the window, and the narrow one leaves that to the menu', () => {
  // The other axis of the test above. `.nav` is fixed, so a panel taller than the
  // window hangs its last entries below the bottom of it with nothing able to
  // scroll to them, which is what the Reference panel did off the right edge. The
  // Development panel is what reached that height: it carried three entries until
  // 0.16.17 and carries eleven now, one for each subsection anchor the development
  // page gained.
  //
  // Pinned the way the anchor test above is - the agreement between the rules, and
  // the one figure they settle between them - rather than by drawing anything. The
  // window the panel needs is counted out of the sheet's own tokens and the nav's
  // own entry count, so a twelfth entry moves the figure here and fails this test
  // rather than leaving the figure quoted beside the rule describing a panel the
  // site no longer draws.
  const wide = declIn('wide', '.sub');
  const narrow = declIn('narrow', '.sub');

  assert.ok(wide['max-height'], 'the wide panel caps its own height');
  assert.equal(wide['overflow-y'], 'auto', 'and scrolls whatever the cap takes off it');

  // The narrow layout releases both, because the list is in flow inside `.menu`
  // and `.menu` caps and scrolls itself there. A cap kept here would nest one
  // scroller inside another on a short window.
  assert.equal(narrow['max-height'], 'none', 'the narrow layout releases the cap');
  assert.equal(narrow['overflow-y'], 'visible', 'and the scrolling with it');
  const narrowMenu = declIn('narrow', '.menu');
  assert.ok(narrowMenu['max-height'], 'the narrow menu is the one that caps itself');
  assert.equal(narrowMenu['overflow-y'], 'auto', 'and the one scroller the narrow layout has');

  // The cap is the window less the bar the panel hangs under, less one --s3 so
  // that the foot of the panel reads as an edge of its own rather than as the
  // bottom of the window.
  const bar = px('var(--bar)', 'wide --bar');
  const s3 = px('var(--s3)', '--s3');
  const cap = (height) => style.lengthPx(wide['max-height'], { ...VIEWPORT, h: height }, '.sub max-height');
  assert.equal(cap(900), 900 - bar - s3, 'the cap is the window less the bar and one --s3');

  // The panel's own height, off the group the markup gives the most entries:
  // each entry a `.menu a` box with --s2 between them, inside the panel's own
  // padding and border.
  const deepest = PAGES.flatMap((name) => groupsOf(navOf(name)).map(subListOf))
    .sort((a, b) => b.entries - a.entries)[0];
  assert.equal(deepest.label, 'Development', 'the deepest dropdown is the Development group');
  assert.equal(deepest.entries, 11, 'which carries eleven entries');

  const entry = controlHeight('wide', '.menu a');
  const between = px(declIn('wide', '.sub > li + li')['margin-top'], '.sub entry margin-top');
  const panel = deepest.entries * entry + (deepest.entries - 1) * between + framing(wide, '.sub');
  assert.equal(entry, 42, 'an entry draws a 42px box');
  assert.equal(panel, 552, 'so eleven of them draw a 552px panel');

  // The window that panel needs, which is the figure worth having checked: the
  // cap is counted off the window, so the panel clears it only once the window
  // holds the panel, the bar and the --s3 the cap keeps back. Read in chromium at
  // 951px wide, the panel draws 552px and is unclipped from 624px of window up,
  // scrolling at 622px and below.
  const needs = panel + bar + s3;
  assert.equal(needs, 624, 'the panel is unclipped from 624px of window up');
  assert.ok(
    cap(needs) >= panel,
    `the cap gives ${cap(needs)}px at ${needs}px of window, which does not clear a ${panel}px panel`
  );
  assert.ok(
    cap(needs - 2) < panel,
    `the cap still gives ${cap(needs - 2)}px two pixels below that, so ${needs}px is not where it starts`
  );
});

test('docs: no dropdown entry is written past the room its panel has', () => {
  // The horizontal half of the cap above, and the half no rule holds. `.sub` caps
  // its own height and scrolls off whatever the cap takes, but overflow across the
  // row is left to the entries: a panel wide enough to pass the right edge of a
  // `position: fixed` bar has nowhere to scroll to either, and no rule can hang
  // one inward except the last group's. So the text of the entries is the only
  // thing holding a panel inside the window, and until 0.16.18 nothing said so
  // twice - the budget was a figure in a comment, and an entry written past it
  // would have failed nothing.
  //
  // The budget rests on five terms, and 0.16.18 restated three of them as browser
  // readings. The largest was the one nothing counted: `ROOM = 249.63`, which is
  // a property of neither the font nor the window. It is the 951px the breakpoint
  // guarantees the row, less the 701.37px the Development panel starts at - and
  // where that panel starts is the sum of the entries drawn before it. Rename a
  // top-level entry longer, `Quickstart` to `Quick Start Guide` say, and the
  // panel moves right, the room shrinks by the difference, and a restated room
  // goes on passing against a row the site no longer draws. That is the same
  // drift on the same line of the same comment this case was written to stop.
  //
  // So the row is counted: the bar's own padding and its --s4 gap, the brand's
  // --s5 mark and the text beside it, the --s1 between the menu's entries, and
  // each preceding entry's own box - a `.menu a`, with the caret button beside it
  // where the entry is a group. Two readings stay restated, because neither can
  // be counted from the repository: the 8.203px per character this font draws
  // 14px at, and the 15px the scrollbar takes once the cap makes the panel
  // scroll - read headed, headless drawing an overlay scrollbar that takes no
  // width at all, which is why no reading before 0.16.18 charged for one.
  const ADVANCE = 8.203;
  const SCROLLBAR = 15;

  const entry = framing(declIn('wide', '.menu a'), '.menu a', 'inline');
  const panel = framing(declIn('wide', '.sub'), '.sub', 'inline');
  assert.equal(entry, 26, "an entry's own padding and border take 26px across the row");
  assert.equal(panel, 10, "and the panel's own take 10px more");

  // The advance as a share of its own em, because the row is not all set at one
  // size: the menu's entries carry the 14px `.menu a` states and the brand
  // states nothing, so its text is drawn at the body's own size.
  const perEm = ADVANCE / fontSize(declIn('wide', '.menu a'), '.menu a');
  const textPx = (text, size) => text.length * size * perEm;
  const nav = navOf(PAGES[0]);

  // What the bar's gaps are spent between. `.nav-toggle` is display:none on this
  // layout, so it draws no box and takes no gap with it - a fourth child of the
  // bar, or that one coming back, moves the whole row and fails here.
  const inBar = childTags(nav, '<div class="nav-bar">').map(classOf)
    .filter((selector) => inFlow(declIn('wide', selector)));
  assert.deepEqual(
    inBar, ['.brand', '.menu'],
    'the wide bar draws the brand and the menu, in that order, with one gap between them'
  );

  // The brand: its mark, its own gap, and the text beside it. The row is under
  // the 1100px `.nav-bar` caps itself to, so `margin: 0 auto` adds nothing and
  // the content starts at the bar's own padding.
  const brand = declIn('wide', '.brand');
  const named = nav.match(/<a class="brand"[\s\S]*?<span>([^<]*)<\/span>/);
  assert.ok(named, 'the brand carries no text beside its mark');
  const brandPx = px(declIn('wide', '.brand svg').width, '.brand svg width')
    + px(brand.gap, '.brand gap')
    + textPx(named[1].trim(), fontSize(declIn('wide', 'body'), 'body'));

  // The two shapes an entry of the row takes. A plain entry is a `.menu a` box,
  // and so is a group that is a page as well - with a caret button beside it
  // inside `.has-sub`'s own gap. A group that is only a group is one button
  // carrying both its label and the caret glyph, with the button's gap between
  // them; Reference is the nav's one of those, and it is last on the row.
  const caretAfter = declIn('wide', '.has-sub > button::after');
  const glyphPx = textPx(
    String(caretAfter.content).replace(/^"|"$/g, ''),
    fontSize(caretAfter, '.has-sub > button::after')
  );
  const groupButton = declIn('wide', '.has-sub > button');
  const caretPx = glyphPx
    + framing(declIn('wide', '.has-sub > button', '.has-sub > .sub-toggle'), '.sub-toggle', 'inline');
  const hasSubGap = px(declIn('wide', '.has-sub').gap ?? '0', '.has-sub gap');
  const entryPx = (item) => {
    const own = item.tag === 'a'
      ? entry + textPx(item.label, fontSize(declIn('wide', '.menu a'), '.menu a'))
      : framing(groupButton, '.has-sub > button', 'inline')
        + px(groupButton.gap, '.has-sub > button gap')
        + textPx(item.label, fontSize(groupButton, '.has-sub > button'))
        + glyphPx;
    return item.caret ? own + hasSubGap + caretPx : own;
  };

  // The tightest left-anchored panel, which is the room every entry is held to.
  // A panel hangs rightward from its own group's left edge, so the last group to
  // do so has the least room - and the last entry of the row is never it, that
  // panel being hung from its own right edge by the rule above.
  const row = menuRowOf(nav);
  const anchored = row.slice(0, -1)
    .map((item, index) => ({ ...item, index }))
    .filter((item) => item.group);
  assert.ok(anchored.length, 'the nav carries no left-anchored dropdown to measure');
  const tightest = anchored[anchored.length - 1];
  assert.equal(
    tightest.label, 'Development',
    'the tightest left-anchored panel is the Development group'
  );
  assert.equal(
    px(declIn('wide', '.sub').left, '.sub left'), 0,
    'a panel starts at its own entry\'s left edge, which is what the walk below counts to'
  );

  const menuGap = px(declIn('wide', '.menu').gap, '.menu gap');
  const bar = declIn('wide', '.nav-bar');
  const start = px(side(bar.padding, 'left'), '.nav-bar padding-left')
    + brandPx + px(bar.gap, '.nav-bar gap')
    + row.slice(0, tightest.index).reduce((sum, item) => sum + entryPx(item) + menuGap, 0);
  assert.equal(
    Number(start.toFixed(2)), 701.37,
    `the ${tightest.label} panel starts ${start.toFixed(2)}px along the row, not the 701.37px `
    + 'the comment beside .sub records'
  );

  // The row the breakpoint guarantees, which is one pixel above the narrow
  // layout's own bound. The breakpoint test below holds the two halves of that
  // boundary together, so this reads the bound the sheet names rather than
  // naming a width of its own.
  const bounds = [...new Set(style.rules.flatMap((rule) => rule.at.flatMap((prelude) =>
    [...prelude.matchAll(/\(\s*max-width:\s*(\d+)px\s*\)/g)].map((found) => Number(found[1])))))];
  assert.equal(bounds.length, 1, `the sheet names ${bounds.length} narrow bounds, not one`);

  // The two terms of the room that are premises rather than readings, and the
  // only ones the walk above cannot catch. The start is counted outward from
  // `.nav-bar`'s own padding-left and the room back from the row's right edge,
  // so the two share an origin only while the bar's content box spans the row.
  // The brand's comment above states that in the sheet's own terms - the row is
  // under the 1100px the bar caps itself to, so `margin: 0 auto` adds nothing -
  // and that one line declares both halves of it: the cap, and the margin
  // written beside it. Stating them is not asserting them. Widening the
  // breakpoint is caught already, because `ROOM` is asserted below and moves
  // with `bounds[0]`; neither of these two moves a term of it at all, which is
  // what they have in common and why both are read here.
  //
  // The cap first. Narrowing it under the row leaves the browser centring the
  // bar, starting the panel half the difference further along with half the
  // difference less room. So read it the same way the padding and the gap are
  // read, and fail here rather than leaving the budget describing a row the
  // site stopped drawing. A bar that declares no cap of its own is as wide as
  // the row, which is this premise holding rather than failing.
  const declaredCap = bar['max-width'];
  const capped = !declaredCap || declaredCap === 'none'
    ? Infinity
    : px(declaredCap, '.nav-bar max-width');
  assert.ok(
    bounds[0] + 1 <= capped,
    `.nav-bar caps itself to ${capped}px inside the ${bounds[0] + 1}px row this bound guarantees, `
    + `so margin: 0 auto centres it and the ${tightest.label} panel starts `
    + `${((bounds[0] + 1 - capped) / 2).toFixed(2)}px further along the row than the walk counts, `
    + 'with that much less room than the budget below is drawn against'
  );

  // Then the margin, which is the half the assertion above rests on. `margin: 0
  // auto` adds nothing only because the row is no wider than the cap, which is
  // what has just been settled; a stated horizontal length is a different sheet
  // and the arithmetic of this case does not notice it. It moves the bar's
  // content-box origin off the row's own while leaving both terms of `ROOM`
  // exactly where they are - a left margin starts the bar inward of the edge the
  // walk counts from, a right margin pulls in the edge the room is counted back
  // to - and either takes its own length off the room while every figure below
  // goes on reporting the old one. So `auto` and a zero length are the two
  // values the premise allows, on both sides.
  const inlineMargin = (which) => {
    const declared = String(bar[`margin-${which}`] ?? side(bar.margin ?? '0', which)).trim();
    return { declared, inset: declared === 'auto' ? 0 : px(declared, `.nav-bar margin-${which}`) };
  };
  for (const which of ['left', 'right']) {
    const { declared, inset } = inlineMargin(which);
    assert.equal(
      inset, 0,
      `.nav-bar states margin-${which}: ${declared}, so the bar sits ${inset}px inside the `
      + `${bounds[0] + 1}px row this bound guarantees and the ${tightest.label} panel has `
      + `${inset}px less room than the budget below is drawn against, with neither term of `
      + 'the walk moving'
    );
  }

  const ROOM = bounds[0] + 1 - start;
  assert.equal(
    Number(ROOM.toFixed(2)), 249.63,
    `the panel has ${ROOM.toFixed(2)}px of room, not the 249.63px the comment records`
  );

  const budget = Math.floor((ROOM - entry - panel - SCROLLBAR) / ADVANCE);
  assert.equal(budget, 24, 'so an entry is written to 24 characters while the panel scrolls');

  // Every group's entries rather than the deepest group's, because the cap is
  // what introduces the scrollbar and any panel tall enough to meet it takes
  // one. They are all held to the room counted above, which is the tightest a
  // left-anchored panel has - the groups before it start less far along the row
  // and the last one hangs inward from the right edge - so holding each of them
  // to it is stricter than each needs and is what an entry moved between groups
  // wants.
  const written = PAGES.flatMap((name) => groupsOf(navOf(name)).flatMap((group) => {
    const { label } = subListOf(group);
    return [...group.slice(group.indexOf('<ul class="sub">')).matchAll(/<li><a [^>]*>([^<]*)</g)]
      .map((found) => ({ group: label, text: found[1].trim() }));
  }));
  assert.ok(written.length, 'the nav carries no dropdown entries to measure');

  const longest = written.reduce((a, b) => (b.text.length > a.text.length ? b : a));
  const over = longest.text.length * ADVANCE + entry + panel + SCROLLBAR - ROOM;
  assert.ok(
    longest.text.length <= budget,
    `the ${longest.group} group's "${longest.text}" is ${longest.text.length} characters against `
    + `a budget of ${budget}, so while that panel scrolls it draws ${over.toFixed(2)}px past the `
    + 'right edge of a fixed bar nothing can scroll to'
  );
  assert.equal(longest.text.length, 22, 'and the longest one written is 22');
});

test('docs: the bar draws the height --bar declares, and the offsets clear it', () => {
  // The nav's lists are lists, so `ul { margin-bottom }` and `li { margin-bottom }`
  // reach them unless something stops it. Inside a fixed bar those land in its
  // height: the bar drew 83.09px against the 50px --bar declared, and the
  // scroll offset picked to clear 50px parked seven of the nav's eight in-page
  // anchors underneath it.
  //
  // The three selectors below are that reach and only that - the prose rhythm
  // arriving at `.menu`, `.sub` and `.menu li`, which state a margin of their own
  // to stop it. It asserts a margin is declared at all, which is that premise and
  // not the height one. The margins that are drawn bar height - the bar's own,
  // each child's, and each box a child's own height is read from - are a different
  // question, and none of the three is in this walk: all of them are read inside
  // `barIn` below, in the layout being walked, where the bar's own padding is.
  for (const selector of ['.menu', '.sub', '.menu li']) {
    const decl = style.declarationsFor(selector);
    assert.ok(
      'margin' in decl,
      `${selector} declares no margin of its own, so it takes the prose rhythm meant for body text`
    );
    assert.equal(px(decl.margin, `${selector} margin`), 0, `${selector} carries a margin into the bar`);
  }

  // The bar is a flex row, so its height is the tallest of its children, and
  // every child is one of them. Reading the menu column alone answered the
  // question the test's own name asks for one child out of three: `.brand` and
  // `.nav-toggle` are children too, and `.brand` states no line box, so adding
  // `padding: var(--s3) 0` to it took its 26.40px box to 50.40px, past the
  // link's 42px, and drew a 68.40px bar against the 60px --bar declared with the
  // whole suite green. So the children are walked and the maximum taken, and the
  // walk is checked against the markup rather than listed here.
  const barChildren = childTags(navOf(PAGES[0]), '<div class="nav-bar">').map(classOf);
  assert.deepEqual(
    [...barChildren].sort(), Object.keys(BAR_CHILDREN).sort(),
    'every child the bar holds has a stated content height, and none is stated that the bar does not hold'
  );

  /**
   * One side of a box's block margin, as a length a drawn height can add.
   *
   * `auto` is zero on this axis for a box that is not absolutely positioned, so
   * it and a zero length are the two values a drawn height allows; any other
   * stated length is height nothing counts. Read as the inline pair in `docs: no
   * dropdown entry is written past the room its panel has` is read - the longhand
   * where one is stated, otherwise the side out of the `margin` shorthand by
   * CSS's own one-to-four order. That preference is the cascade's, and it is safe
   * in both directions for the same reason `framing`'s is: `foldDeclarations`
   * clears what a shorthand writes over, so a `margin-top` a later `margin: 0`
   * replaced is not standing here to be preferred.
   */
  const blockMargin = (decl, named, which) => {
    const declared = String(decl[`margin-${which}`] ?? side(decl.margin ?? '0', which)).trim();
    return { declared, inset: declared === 'auto' ? 0 : px(declared, `${named} margin-${which}`) };
  };

  /**
   * What the bar draws in a layout, and which child decided it.
   *
   * Everything the sum is built out of is read inside here, with `declIn(layout,
   * ...)`, which folds the width block that side of the breakpoint in. The bar's
   * own padding, the nav's border and the bar's block margin were read above
   * instead, once, out of `style.declarationsFor` - which answers out of the
   * top-level cascade with every at-rule left out - so one cascade's figures were
   * spent on both layouts while every child beside them already followed the
   * layout. The narrow bar was measured with the wide bar's padding, the wide
   * nav's border and the wide margin. Verified: with
   * `@media (max-width: 950px) { .nav-bar { margin-top: 16px } }` added to the
   * sheet and nothing else touched, all 23 cases here passed and the narrow walk
   * went on reporting 50px against the 50px that layout's --bar declares, while
   * `.nav` drew 66px - past the 58px --clear resolves to there, so every in-page
   * anchor and the top of the page frame landed under the narrow bar with this
   * case green. Narrow `.nav-bar { padding-top: 24px }` took it the same way, and
   * two of the narrow --bar's four --s2 are that padding, so it is the half of
   * that figure the sheet is most likely to restate.
   *
   * `.nav-bar` and `.nav` are stated only at the top level today, so both layouts
   * resolve to the figures this case has always reported.
   */
  function barIn(layout) {
    // The bar's own box and the nav's around it, both through `framing`. The
    // nav's `border-bottom` was read beside this call by hand until 0.16.25,
    // because a longhand was a form `framing` could not take; it takes the same
    // set of forms on both halves now, so the hand reading has collapsed back
    // into it. The figure is the one this case has always reported - `.nav`
    // states no padding and no top border, so its half is that 2px bottom border
    // and nothing else - and the nav's own padding is now counted too, which is a
    // term that was drawn bar height and read nowhere.
    const navBar = declIn(layout, '.nav-bar');
    const around = framing(navBar, `${layout} .nav-bar`)
      + framing(declIn(layout, '.nav'), `${layout} .nav`);

    // The bar's own block margin, which lands in the drawn height exactly as the
    // padding beside it in the same shorthand does, and which `around` does not
    // read. `.nav` is `position: fixed`, so it is a block formatting context and
    // a child's block margin cannot collapse out of it - a stated top or bottom
    // length here is drawn height. Nothing else in the suite reads it: the
    // zero-margin walk at the top of this case lists `.menu`, `.sub` and
    // `.menu li` and not the bar, `around` takes padding and the nav's border and
    // no margin at all, and `framing` takes padding and border too. The only
    // other reading of this one line of the sheet is the inline half, in `docs:
    // no dropdown entry is written past the room its panel has`, which answers
    // for the row and not for the height.
    //
    // So neither axis of `margin: 0 auto` reached the figure this walk compares
    // with --bar. With the bar at `margin: 8px auto` and nothing else touched,
    // the walk went on reporting 60px against the 60px --bar declares while a
    // browser drew `.nav` 76px tall; --clear is `calc(var(--bar) + var(--s2))`,
    // so `clear > drawn` compared 68 against 60 and passed while the real bar was
    // 8px taller than the offset meant to clear it, and `scroll-padding-top` and
    // `.wrap`'s own padding-top both read --clear, so every in-page anchor and
    // the top of the page frame landed under the bar with this case green. That
    // is TODO-archive.md:1235's "the fixed bar is 83px on a desktop, not the 50px
    // --bar declares" again, at 8px rather than 33px and with the suite passing.
    // The narrow layout's 50px --bar and 58px --clear take it the same way.
    for (const which of ['top', 'bottom']) {
      const { declared, inset } = blockMargin(navBar, `${layout} .nav-bar`, which);
      assert.equal(
        inset, 0,
        `the ${layout} .nav-bar states margin-${which}: ${declared}, so that bar draws ${inset}px `
        + 'taller than this walk counts and --bar and --clear both describe a bar the site stopped '
        + 'drawing'
      );
    }

    let tallest = { selector: null, height: 0 };
    for (const selector of barChildren) {
      const decl = declIn(layout, selector);
      if (!inFlow(decl)) continue;

      // And each child's own, which nothing takes either: `framing` is padding
      // and border, and the two other cases that read it - the caret button's box
      // against the link's, and the dropdown room walk - are comparing boxes a
      // margin is no part of, so the check belongs beside the bar's own pair and
      // not inside the shared helper. `.nav-bar` is `display: flex` with
      // `align-items: center`, so a flex item's cross-axis margin is part of its
      // outer hypothetical size and the line's cross size is the largest of
      // those: a block margin on any child is drawn bar height. The zero-margin
      // walk at the top of this case stops the prose rhythm reaching `.menu`,
      // `.sub` and `.menu li`, and says nothing about `.brand` or `.nav-toggle`,
      // the bar's other two children. Verified: with `.brand { margin-top: 24px }`
      // and nothing else touched, all 23 cases here passed and the wide walk went
      // on reporting 60px against the 60px --bar declares, while the brand's
      // outer box is 48px against the menu entry's 42px and `.nav` draws 66px -
      // inside the 68px --clear by 2px of the --s2 gap it was picked for, and
      // past it outright at 32px of margin. Narrow
      // `.nav-toggle { margin-top: 16px }` is the same reading on the layout whose
      // bar that button decides.
      //
      // Walked over `barChildren` rather than listed, so a fourth child added to
      // the bar is covered the way the comparison above already covers it, and
      // read per layout because `.nav-toggle` is `display: none` in the wide
      // layout and in flow in the narrow one.
      for (const which of ['top', 'bottom']) {
        const { declared, inset } = blockMargin(decl, `${layout} ${selector}`, which);
        assert.equal(
          inset, 0,
          `the ${layout} layout's ${selector} states margin-${which}: ${declared}, so the bar's `
          + `line is ${inset}px taller than this walk counts and --bar and --clear both describe a `
          + 'bar the site stopped drawing'
        );
      }

      // And the block margin of every box that child's own height is read from,
      // which is a depth further down than the pair above reaches. The box each
      // child is measured as is not its own: `BAR_CHILDREN` reads `.brand svg`
      // for the mark, and `controlHeight` for `.menu a`, `.has-sub > button` and
      // the caret pair - and `controlHeight` is the line box plus `framing`,
      // which is padding and border and no margin at all. So a margin stated on
      // a control inside a bar child was drawn bar height that nothing read:
      // `.menu > li` is a flex item of `.menu` and its height is the entry's
      // margin box, and the mark and the text in `.brand` are flex items of the
      // brand. Verified: with `.menu a { margin-top: 8px }` and nothing else
      // touched, all 23 cases here passed and the wide walk went on reporting
      // 60px against the 60px --bar declares, while the entry's margin box is
      // 50px and `.nav` draws 68px - exactly the 68px --clear resolves to, so the
      // --s2 gap picked to sit under the bar was gone and an anchored heading
      // landed flush against it; at 16px the bar is 76px and the heading is under
      // it. `.has-sub > button { margin-top: 8px }` took it the same way on the
      // caret, and `.brand svg { margin-top: 24px }` took the brand to a 48px
      // line and the bar to 66px with the same 23 cases green.
      //
      // The boxes are the ones the reading itself named, per `boxesRead`, rather
      // than a list beside `BAR_CHILDREN`: the table already states the children
      // and the comparison above already asserts it names exactly the ones the
      // markup holds. `auto` is allowed here on the same reading as the
      // children's - it adds nothing to a flex line's cross size - and `framing`
      // gains no margin term, for the reason the pair above records.
      const { height: content, boxes } = boxesRead(() => BAR_CHILDREN[selector](layout));
      for (const box of boxes) {
        for (const which of ['top', 'bottom']) {
          const { declared, inset } = blockMargin(box.decl, `${layout} ${box.named}`, which);
          assert.equal(
            inset, 0,
            `the ${layout} layout's ${box.named} states margin-${which}: ${declared}, and `
            + `${selector}'s height is read from it, so the bar's line is ${inset}px taller than `
            + 'this walk counts and --bar and --clear both describe a bar the site stopped drawing'
          );
        }
      }

      const height = content + framing(decl, selector);
      if (height > tallest.height) tallest = { selector, height };
    }
    assert.ok(tallest.selector, `the ${layout} bar shows none of its children`);
    return { ...tallest, drawn: tallest.height + around };
  }

  // Both layouts, against the --bar each declares. The wide bar is the menu; the
  // narrow one is the MENU button, with the menu hanging off the bottom of the
  // bar out of flow, so the same walk covers a figure a browser was the only
  // thing that had ever seen.
  const bar = {};
  for (const layout of ['wide', 'narrow']) {
    bar[layout] = barIn(layout);
    assert.equal(
      bar[layout].drawn, px(declIn(layout, ':root')['--bar'], `${layout} --bar`),
      `the ${layout} bar draws the height --bar declares, `
      + `and its tallest child is ${bar[layout].selector} at ${bar[layout].height}px`
    );
  }
  assert.equal(bar.wide.selector, '.menu', 'the wide bar is decided by the menu');
  assert.equal(bar.narrow.selector, '.nav-toggle', 'the narrow bar is decided by the MENU button');

  // And the two things that land underneath a fixed bar read that height rather
  // than a figure of their own. --s8 was that figure, and it was 19px short.
  // Both read --clear, which reads --bar, so both follow it down to the narrow
  // layout's shorter bar without either naming a second figure.
  assert.match(style.properties['--clear'], /var\(\s*--bar\s*[,)]/, '--clear is derived from --bar');
  const drawn = bar.wide.drawn;
  const clear = px(style.properties['--clear'], '--clear');
  assert.ok(clear > drawn, `--clear is ${clear}px against a ${drawn}px bar, so it does not clear it`);

  assert.equal(
    px(style.declarationsFor('html')['scroll-padding-top'], 'scroll-padding-top'), clear,
    'an in-page anchor scrolls its heading clear of the bar'
  );
  assert.equal(
    px(side(style.declarationsFor('.wrap').padding, 'top'), '.wrap padding-top'), clear,
    'the page frame starts clear of the bar'
  );
});

test('docs: the two halves of the layout breakpoint name adjacent widths', () => {
  // The switch between the two layouts is one boundary written twice, in two
  // files in two syntaxes: `@media (max-width: ...)` in the stylesheet, and the
  // `matchMedia('(min-width: ...)')` docs.js reads to decide whether to collapse
  // a dropdown at all. Out of step in one direction the script collapses lists
  // the stylesheet has already opened and turned into labels; out of step in the
  // other there is a band where the menu is behind the MENU button and the
  // script still will not open a group inside it. Neither shows up in any single
  // file, which is why it is checked across the pair.
  //
  // The pair moved this turn - 860/861 to 950/951 - because the wide row of
  // eight entries does not wrap and is 951px wide, so the old breakpoint painted
  // the last group off the right edge of a bar that, being fixed, could not
  // scroll to it.
  //
  // It also holds the boundary to being one boundary. `appliesIn` above sorts a
  // rule into a layout by the bound its query names, and the whole geometry walk
  // rests on there being two layouts to sort into, so this is where a query that
  // fits neither half is caught - while it is still a stylesheet edit rather
  // than a figure reported for a layout the site does not have.
  //
  // What this does not catch: the row outgrowing the breakpoint again. That
  // needs the drawn width of eight entries of text, so it needs font metrics,
  // and the suite has no browser and must not gain one. A browser is still the
  // only thing that measures the row itself; this only holds the two halves of
  // the boundary together once a measurement has set them.
  // Every width query the sheet carries, sorted by the bound it names rather
  // than filtered down to max-width. `appliesIn` above places a rule in a layout
  // by that bound, so a query it cannot place is a block of rules silently in
  // neither layout - and a second bound at some other width is a third layout
  // the two-layout model does not have. Both are faults here, where the figure
  // is being read, rather than surprises in whatever reads the resolver next.
  const widths = { narrow: new Set(), wide: new Set() };
  const unplaceable = new Set();
  for (const rule of style.rules) {
    for (const prelude of rule.at) {
      const rest = prelude.replace(
        /\(\s*(min|max)-width:\s*(\d+)px\s*\)/g,
        (whole, bound, value) => {
          widths[bound === 'max' ? 'narrow' : 'wide'].add(Number(value));
          return '';
        }
      );
      // Any mention of a width left over, not just a `width:` one. Range syntax
      // writes the bound as a comparison - `(width <= 950px)` - so a guard
      // keyed on the colon reads it as naming no width at all, and the block
      // goes into neither layout with nothing said. `prefers-color-scheme` and
      // `prefers-reduced-motion`, the sheet's other two preludes, carry no
      // `width` to trip on.
      if (/\bwidth\b/.test(rest)) unplaceable.add(prelude);
    }
  }
  assert.deepEqual(
    [...unplaceable], [],
    'every width query in the stylesheet names a min-width or a max-width in px, '
    + 'which is what sorts the rules inside it into one of the two layouts'
  );

  assert.equal(
    widths.narrow.size, 1,
    `the stylesheet names one narrow breakpoint, not ${[...widths.narrow].join(', ')}`
  );
  const narrow = [...widths.narrow][0];
  assert.deepEqual(
    [...widths.wide].filter((width) => width !== narrow + 1), [],
    `the stylesheet goes narrow at ${narrow}px, so its only wide side is ${narrow + 1}px; `
    + 'a min-width query at any other width is a third layout, and there are two'
  );

  const script = readFileSync(join(DOCS, 'assets', 'docs.js'), 'utf8');
  const queried = [...script.matchAll(/matchMedia\(\s*'\(\s*min-width:\s*(\d+)px\s*\)'\s*\)/g)];
  assert.equal(queried.length, 1, `docs.js names one wide breakpoint, not ${queried.length}`);
  const wide = Number(queried[0][1]);

  assert.equal(
    wide, narrow + 1,
    `the stylesheet goes narrow at ${narrow}px and docs.js goes wide at ${wide}px, `
    + 'so the two layouts do not meet'
  );
});

test('docs: every dropdown control is named by an aria-label and nothing else', () => {
  // The caret glyph comes from CSS `content`, which is not in the DOM but is in
  // the accessible name: generated content takes part in the name computation.
  // The three caret-only buttons have an aria-label that outranks it. Reference
  // had none, so its name was computed from contents and came out "Reference v"
  // closed and "Reference ^" open - the decoration read aloud, and the state
  // re-read on every toggle, which aria-expanded already carries.
  for (const name of PAGES) {
    for (const group of groupsOf(navOf(name))) {
      const button = group.match(/<button\b[^>]*>(.*?)<\/button>/s);
      assert.ok(button, `${name}: a .has-sub group with no button to label`);

      const labelled = button[0].match(/aria-label="([^"]*)"/);
      assert.ok(labelled, `${name}: ${button[0]} carries no aria-label, so its name is its contents and the caret`);
      assert.ok(labelled[1].trim(), `${name}: ${button[0]} carries an empty aria-label`);

      // A visible label has to be contained in the accessible name, so a button
      // that shows text is labelled with that text rather than around it.
      const visible = button[1].replace(/<[^>]*>/g, '').trim();
      if (visible) {
        assert.ok(
          labelled[1].includes(visible),
          `${name}: the button reads "${visible}" and is named "${labelled[1]}"`
        );
      }
    }
  }
});

test('docs: the sheet resolves to the scheme it is written in', () => {
  // This stylesheet is the repository's only one that declares :root twice - the
  // dark block it is written in, and the light re-inking inside
  // @media (prefers-color-scheme: light) - so it is the only thing that can
  // catch a resolver folding a conditional block into the top-level cascade.
  // Folded, `styleSheet(css).properties` came back as the light scheme for a
  // sheet whose base scheme is dark, and said so nowhere.
  const light = style.rules.find((rule) => rule.selectors.includes(':root')
    && rule.at.some((prelude) => prelude.includes('prefers-color-scheme: light')));
  assert.ok(light, 'the sheet re-inks :root for a light scheme');
  assert.ok(light.declarations['--page'], 'the light block re-inks --page');

  assert.equal(style.properties['--page'], '#000000', 'the resolved --page is the base scheme, which is dark');
  assert.notEqual(
    style.properties['--page'], light.declarations['--page'],
    'the resolved --page is not the light block value, which is the answer a folded resolver gives'
  );

  // The bar is the other property this sheet declares twice, and the same rule
  // decides it: --bar is the wide layout's, and the narrow block's own figure
  // belongs to a caller that asks the narrow block for it.
  const narrow = style.rules.find((rule) => rule.selectors.includes(':root')
    && rule.at.some((prelude) => prelude.includes('max-width')));
  assert.ok(narrow, 'the narrow block redeclares --bar, because the bar is a different height there');
  assert.notEqual(
    px(style.properties['--bar'], '--bar'), px(narrow.declarations['--bar'], 'narrow --bar'),
    'the two blocks declare two different bars, which is the whole reason they are two blocks'
  );
});


/* ===== The site's colours against the game's own palette ===== */

// The game's engine, for its palette alone. The site is not a build of the game
// and nothing else in this file reaches for it - but the stylesheet opens by
// saying every value in it comes from DESIGN_LANGUAGE.md, and that file says
// every colour in it comes from the game. So the provenance is checkable, and
// until now it was only written down.
const browser = loadBrowserEngine(fakeStorage());

/**
 * Where each colour the site declares comes from, per scheme.
 *
 * A name is a named colour in the game's own palette, and the property has to
 * equal whatever that scheme resolves the name to. `null` is a value the site
 * chose for itself, and the property has to equal no named colour at all.
 *
 * Both halves are the point, and the second half is why this exists.
 * 1.0.0-alpha.0.9.2 decided two things that pull against each other: --link and
 * --rule stop tracking the game, because the index they quoted went to 12.10:1
 * and would rule ten pages of prose in near-black, while --ship-hull and
 * --ship-wing keep tracking it, because that drawing is a picture of the game's
 * ship. Neither half was asserted anywhere. A later reader meeting
 * DESIGN_LANGUAGE.md's opening claim - "Nothing here was invented for the site"
 * - can re-sync the two properties in one edit and the suite would pass.
 */
const PROVENANCE = {
  dark: {
    '--page': 'BLACK',
    '--text': 'WHITE',
    '--text-strong': 'BRIGHT_WHITE',
    '--heading': 'BRIGHT_CYAN',
    '--link': 'BRIGHT_CYAN',
    '--rule': 'CYAN',
    '--edge': 'BRIGHT_BLUE',
    '--ship-hull': 'BRIGHT_CYAN',
    '--ship-wing': 'BRIGHT_BLUE',
    '--ship-engine': 'CYAN',
    // One step off the page, which the game has no equivalent for, and the grey
    // ramp's 245 - a numbered index rather than a colour the renderer draws in.
    '--surface': null,
    '--muted': null,
  },
  light: {
    '--page': 'BLACK',
    '--text': 'WHITE',
    '--text-strong': 'BRIGHT_WHITE',
    // Light heads at CYAN rather than BRIGHT_CYAN: the re-inking took every
    // bright index below its base one, so the heading row of the design table
    // is 7.52:1 where dark's is 17.13:1.
    '--heading': 'CYAN',
    // The divergence, asserted below as well as here.
    '--link': null,
    '--rule': null,
    '--edge': 'GRAY',
    '--ship-hull': 'BRIGHT_CYAN',
    '--ship-wing': 'BRIGHT_BLUE',
    '--ship-engine': 'CYAN',
    '--surface': null,
    // LIGHT_INK[8] reaches only 3.06:1 and cannot carry text, so muted text is
    // the same hue taken down until it passes.
    '--muted': null,
  },
};

/**
 * Every `:root` block a scheme resolves, in cascade order.
 *
 * All of them rather than the first, which is the difference between reading the
 * sheet and reading the top of it. More than one is not hypothetical - the sheet
 * already carries three `:root` blocks, and a fourth is one appended line away -
 * and with `find` here the walk below read the block at the top of the file and
 * called the whole stylesheet accounted for. Appending
 * `:root { --edge: #ff0000; }` left the entire suite green: the dark branch
 * matches on a block having no at-rule, `find` had already returned the first
 * such block, and so a colour that wins the cascade reached neither the
 * provenance table nor the completeness check under it.
 */
function rootBlocks(scheme) {
  const found = style.rules.filter((rule) => rule.selectors.includes(':root')
    && (scheme === 'light'
      ? rule.at.some((prelude) => prelude.includes('prefers-color-scheme: light'))
      : !rule.at.length));
  assert.ok(found.length, `the sheet declares :root for ${scheme}`);
  return found;
}

/**
 * A scheme's `:root` declarations as the cascade resolves them, later blocks
 * winning.
 *
 * Merged rather than returned as a list, so a scheme split across two blocks
 * reads here exactly as it reads in a browser - and so a caller asking for one
 * property gets the value that is actually painted rather than the first one
 * declared.
 */
function rootBlock(scheme) {
  return Object.assign({}, ...rootBlocks(scheme).map((rule) => rule.declarations));
}

/**
 * The hex-valued custom properties of a declaration block.
 *
 * Both hex forms, because a form the sheet does not use today is still one a
 * later edit can write. Six digits is this sheet's convention and the provenance
 * walk below asserts it for every property in the table, so widening here costs
 * that nothing - but the walk at the foot of the test reads blocks no scheme
 * collects, where nothing asserts the convention at all, and `--edge: #f00`
 * dropped into the width query read as a length rather than as a colour.
 */
function blockColours(declarations) {
  return Object.keys(declarations).filter((name) => name.startsWith('--')
    && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test((declarations[name] || '').trim()));
}

test("docs: every site colour says whether it is the game's or the site's own", () => {
  for (const scheme of ['dark', 'light']) {
    const declared = rootBlock(scheme);
    const palette = scheme === 'light' ? browser.themePalette('light') : browser.ANSI256;
    const named = Object.fromEntries(
      Object.entries(browser.C).map(([name, index]) => [name, palette[index].toLowerCase()])
    );

    for (const [property, source] of Object.entries(PROVENANCE[scheme])) {
      const value = (declared[property] || '').trim().toLowerCase();
      assert.match(value, /^#[0-9a-f]{6}$/, `${scheme} ${property} is a hex colour`);

      if (source === null) {
        const matched = Object.keys(named).filter((name) => named[name] === value);
        assert.deepEqual(matched, [],
          `${scheme} ${property} is ${value}, which is ${matched.join('/')} - the site is `
          + 'listed as choosing this one for itself');
        continue;
      }

      assert.ok(source in named, `C.${source} is a named colour`);
      assert.equal(value, named[source],
        `${scheme} ${property} is ${value} and C.${source} resolves to ${named[source]}`);
    }

    // Nothing in any of the scheme's blocks escapes the table, so a colour added
    // to the stylesheet cannot carry an unrecorded provenance. Taken from the
    // merged declarations, so this is the union over every block the scheme
    // resolves rather than one of them.
    assert.deepEqual(blockColours(declared).sort(), Object.keys(PROVENANCE[scheme]).sort(),
      `${scheme}: every colour the scheme's :root blocks declare is accounted for`);
  }

  // And the blocks neither scheme collects declare no colour at all, which is
  // what makes the two walks above a statement about the stylesheet rather than
  // about the parts of it they happen to match.
  //
  // One block is in that position today: the `:root` inside the width media
  // query, which states the narrow layout's --bar and nothing else. It is left
  // out of both schemes deliberately - a width is orthogonal to a colour scheme,
  // so its declarations belong to neither palette - and the exclusion is only
  // honest while it carries no colour. Put a hex colour there, in either form,
  // and this fails naming the property, rather than the colour slipping past a
  // predicate that was never about it.
  const collected = new Set([...rootBlocks('dark'), ...rootBlocks('light')]);
  for (const rule of style.rules) {
    if (!rule.selectors.includes(':root') || collected.has(rule)) continue;
    assert.deepEqual(blockColours(rule.declarations), [],
      `a :root under ${JSON.stringify(rule.at)} declares a colour, and no scheme collects that `
      + 'block - give it a provenance entry, or move the colour to the scheme it belongs to');
  }
});

test('docs: the light link and rule no longer track the index the ship does', () => {
  // The pair of facts the release decided, stated against the game's palette
  // rather than against a hex value, so a re-inking of the game cannot make this
  // pass by moving the number both sides are compared to.
  //
  // LIGHT_INK[14] is BRIGHT_CYAN, the tunnel mouth. It is #00343a at 12.10:1 on
  // the site's paper, where the rule it replaced was 4.88:1 - two and a half
  // times the weight the prose was ruled at, and heavier than the 7.85:1 the
  // body text is set in.
  const light = rootBlock('light');
  const palette = browser.themePalette('light');
  const index = palette[browser.C.BRIGHT_CYAN];

  for (const property of ['--link', '--rule']) {
    assert.notEqual(light[property].trim().toLowerCase(), index.toLowerCase(),
      `light ${property} is back on LIGHT_INK[14], which rules ten pages of prose `
      + 'in near-black');
  }

  // And the exception to the exception: the brand ship is a picture of the
  // game's ship, so those three do track it, and dropping them would be the
  // same edit read the other way round.
  assert.equal(light['--ship-hull'].trim().toLowerCase(), index.toLowerCase());
  assert.equal(light['--ship-wing'].trim().toLowerCase(),
    palette[browser.C.BRIGHT_BLUE].toLowerCase());
  assert.equal(light['--ship-engine'].trim().toLowerCase(),
    palette[browser.C.CYAN].toLowerCase());
});
