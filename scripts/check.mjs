// Checks the data files and pages. Run from anywhere: node scripts/check.mjs
// Exits with code 1 if anything fails. Warnings do not fail the check.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8');
let failures = 0;

function check(label, problems) {
    const list = [problems].flat().filter(Boolean);
    console.log((list.length ? 'FAIL  ' : 'ok    ') + label);
    list.forEach(p => console.log('        ' + p));
    if (list.length) failures++;
}
const warn = message => console.log('warn  ' + message);
const expect = (ok, problem) => ok ? null : problem;

// Load the browser scripts in a sandbox and hand back their top-level constants.
function load(paths, names) {
    const context = vm.createContext({ crypto: webcrypto });
    paths.forEach(path => vm.runInContext(read(path), context, { filename: path }));
    return JSON.parse(vm.runInContext(`JSON.stringify({ ${names.join(', ')} })`, context));
}

const isDigits = list => Array.isArray(list) && list.length === 10 &&
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(d => list.includes(d));
const isBlank = list => Array.isArray(list) && list.length === 10 && list.every(n => n === null);

function nameProblems(squares, file) {
    const problems = [];
    new Set(squares.filter(s => s !== null)).forEach(name => {
        if (typeof name !== 'string' || !name.trim()) {
            problems.push(`${JSON.stringify(name)} is not a name; use null for an open square`);
            return;
        }
        const words = name.trim().split(/\s+/);
        if (words.length < 2 || !/^\p{L}\.?$/u.test(words[words.length - 1])) {
            problems.push(`"${name}" should be first name + last initial`);
        } else if (words.length > 2) {
            warn(`${file}: "${name}" has more than two words; make sure no last name is showing`);
        }
    });
    return problems;
}

function scoreProblems(scores) {
    const problems = [];
    const previous = { team1: 0, team2: 0 };
    for (const quarter of ['q1', 'half', 'q3', 'final']) {
        const score = scores?.[quarter];
        if (!score) { problems.push(`${quarter} is missing`); continue; }
        if ((score.team1 === null) !== (score.team2 === null)) problems.push(`${quarter} has only one team's score`);
        for (const team of ['team1', 'team2']) {
            const value = score[team];
            if (value === null) continue;
            if (!Number.isInteger(value) || value < 0) problems.push(`${quarter} ${team} is not a whole number`);
            else if (value < previous[team]) problems.push(`${quarter} ${team} is lower than the quarter before`);
            else previous[team] = value;
        }
    }
    return problems;
}

// --- This year's data ---
const dataFile = 'data/superbowl_squares.js';
let data;
try {
    data = load([dataFile], ['SUPERBOWL_CONFIG', 'SUPERBOWL_SQUARES', 'SUPERBOWL_NUMBERS', 'SUPERBOWL_SCORES']);
    check(`${dataFile} loads`, []);
} catch (e) {
    check(`${dataFile} loads`, e.message);
}
if (data) {
    const { SUPERBOWL_CONFIG: config, SUPERBOWL_SQUARES: squares, SUPERBOWL_NUMBERS: numbers, SUPERBOWL_SCORES: scores } = data;

    check('exactly 100 squares', expect(squares.length === 100, `found ${squares.length}`));
    check('owner names are first name + last initial', nameProblems(squares, dataFile));
    check('numbers are all null or 0-9 once each', [
        ...['team1', 'team2'].map(t => expect(isDigits(numbers[t]) || isBlank(numbers[t]), `${t}: ${JSON.stringify(numbers[t])}`)),
        expect(isDigits(numbers.team1) === isDigits(numbers.team2), 'only one team has been drawn')
    ]);
    check('scores are valid', scoreProblems(scores));

    const prizes = 100 * config.pricePerSquare * (1 - config.teamShare);
    const paid = ['q1', 'half', 'q3', 'final'].reduce((sum, q) => sum + config.payouts[q], 0);
    check('payouts add up to half the pot', [
        expect(config.teamShare === 0.5, `team share is ${config.teamShare}, expected 0.5`),
        expect(paid === prizes, `payouts are $${paid}, prize pool is $${prizes}`)
    ]);

    const kickoff = new Date(config.kickoff);
    const eastern = options => new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...options }).format(kickoff);
    const valid = !Number.isNaN(kickoff.getTime());
    check('config is set for Super Bowl LXI', [
        expect(config.event === 'Super Bowl LXI', `event is "${config.event}"`),
        expect(config.date === 'Sunday, February 14, 2027', `date is "${config.date}"`),
        expect(config.kickoffTime === '6:30 PM ET', `kickoffTime is "${config.kickoffTime}"`),
        expect(config.venue === 'SoFi Stadium', `venue is "${config.venue}"`),
        expect(config.city === 'Inglewood, CA', `city is "${config.city}"`),
        expect(config.team1 && config.team2, 'a team name is missing'),
        expect(valid && eastern({ dateStyle: 'full' }) === config.date, 'kickoff does not match date'),
        expect(valid && eastern({ timeStyle: 'short' }).replace(/\s/g, ' ') + ' ET' === config.kickoffTime, 'kickoff does not match kickoffTime')
    ]);
}

// --- Archive ---
const archiveFile = 'data/archive/2026_lx.js';
try {
    const { ARCHIVE_2026_LX: archive } = load([archiveFile], ['ARCHIVE_2026_LX']);
    check('archive has 100 sold squares and drawn numbers', [
        expect(archive.squares.length === 100 && archive.squares.every(Boolean), 'not all 100 squares are filled'),
        expect(isDigits(archive.numbers.team1) && isDigits(archive.numbers.team2), 'numbers are not 0-9 once each'),
        ...nameProblems(archive.squares, archiveFile),
        ...scoreProblems(archive.scores)
    ]);
} catch (e) {
    check('archive has 100 sold squares and drawn numbers', e.message);
}

// --- Shared code: names, draw, winners ---
try {
    const context = vm.createContext({ crypto: webcrypto });
    vm.runInContext(read('assets/squares.js'), context);
    const run = code => vm.runInContext(code, context);
    const names = {
        'John Smith': 'John S', 'Mary Ann Smith': 'Mary Ann S', 'John S': 'John S', 'John S.': 'John S.',
        '  john   smith ': 'john S', 'Smith, John': 'John S', 'John Smith Jr.': 'John S',
        'John Smith 555-1234': 'John S', "Pat O'Brien": 'Pat O', 'Madonna': 'Madonna', '': ''
    };
    check('names are shortened correctly', Object.entries(names).map(([full, short]) => {
        const got = run(`Squares.shortenName(${JSON.stringify(full)})`);
        return expect(got === short, `"${full}" became "${got}", expected "${short}"`);
    }));
    check('the draw always gives 0-9 once each',
        expect(Array.from({ length: 500 }, () => [...run('Squares.shuffleDigits()')]).every(isDigits), 'bad shuffle'));

    const results = run(`JSON.stringify(Squares.quarterResults(
        { team1: [5,0,3,1,4,9,7,2,8,6], team2: [6,0,4,7,9,5,1,8,2,3] },
        { q1: { team1: 7, team2: 3 }, half: { team1: 10, team2: 16 }, q3: { team1: 10, team2: null }, final: { team1: null, team2: null } }
    ).map(r => r.index))`);
    const undrawn = run(`JSON.stringify(Squares.quarterResults(
        { team1: Array(10).fill(null), team2: Array(10).fill(null) },
        Object.fromEntries(Squares.QUARTERS.map(q => [q.key, { team1: 7, team2: 3 }]))
    ).map(r => r.index))`);
    check('winning squares are found correctly', [
        expect(results === '[96,1,null,null]', `got ${results}`),
        expect(undrawn === '[null,null,null,null]', `winners shown before the draw: ${undrawn}`)
    ]);
} catch (e) {
    check('shared code runs', e.message);
}

// --- Pages and docs ---
function listFiles(dir = '') {
    return readdirSync(join(root, dir)).flatMap(name => {
        if (name.startsWith('.') || name === 'node_modules') return [];
        const path = join(dir, name);
        return statSync(join(root, path)).isDirectory() ? listFiles(path) : [path];
    });
}
const files = listFiles().filter(f => /\.(html|js|css|md|csv)$/.test(f));
const pages = files.filter(f => f.endsWith('.html'));

const findText = (list, pattern) => list.flatMap(file => read(file).split('\n')
    .flatMap((line, i) => pattern.test(line) ? [`${file}:${i + 1}: ${line.trim().slice(0, 100)}`] : []));

check('no mention of CFP or 10U', findText(files, /cfp|college football|\b10-?U\b/i));
check('no stale event text', findText(files, /New Orleans|2026 Spring/i));
check('pages do not hardcode game details',
    findText(pages, /\$\d|LXI\b|SoFi|Inglewood|February|6:30|(AFC|NFC) Champion|@RyanDarling|4387/));
check('pages allow pinch zoom', findText(pages, /maximum-scale|user-scalable/i));

check('pages carry the Batbusters branding', pages.flatMap(page => {
    const html = read(page);
    return [
        expect(/<link rel="stylesheet" href="assets\/site\.css[?"]/.test(html), `${page}: does not use assets/site.css`),
        expect(/<header class="site-header[^>]*>\s*<div class="logo-panel">\s*<img src="assets\/brand\/wordmark\.png\?v=[\w.-]+" alt="Batbusters" class="hero"/.test(html),
            `${page}: the header does not start with the wordmark image hero in its light panel`),
        expect(!/<(?!img\b)\w+[^>]*class="[^"]*\bhero\b/.test(html), `${page}: the hero must be the wordmark image, not text`),
        expect(/<link rel="icon"[^>]*href="assets\/brand\/favicon\.png[?"]/.test(html), `${page}: no favicon`),
        expect(/<link rel="apple-touch-icon"[^>]*href="assets\/brand\/favicon\.png[?"]/.test(html), `${page}: no apple-touch-icon`),
        expect(/class="tagline">Outwork .*Outplay .*Outlast</.test(html), `${page}: no tagline`)
    ];
}));
check('brand images used by styles and the share image exist',
    ['wordmark.png', 'b-logo.png', 'softball.svg', 'favicon.png'].map(name =>
        expect(existsSync(join(root, 'assets/brand', name)), `assets/brand/${name} is missing`)));

// The hero logo must show exactly as the file is: same bytes, and nothing drawn on, around or over it by the page.
const LOGO_SHA256 = '7cb4d95d0ec850fad8a4af1f4029707d787557b89c8e90c9fc1efd3df58976d2';
const logoSha = createHash('sha256').update(readFileSync(join(root, 'assets/brand/wordmark.png'))).digest('hex');
check('wordmark.png is the original logo file', expect(logoSha === LOGO_SHA256, `SHA-256 is ${logoSha}`));

// Filters, masks, blending and so on also reach the logo from the elements around it.
const INHERITED_EFFECTS = /^(?:filter|backdrop-filter|opacity|mix-blend-mode|mask.*|clip|clip-path|transform|rotate|scale|perspective|animation.*)$/;
const LOGO_EFFECTS = /^(?:.*shadow|.*stroke.*|outline.*|border.*|background.*|fill|object-.*|content|image-rendering)$/;
const logoElements = [
    { tag: 'img', classes: ['hero'], logo: true },
    { tag: 'div', classes: ['logo-panel'] },
    { tag: 'header', classes: ['site-header', 'compact'] },
    { tag: 'body', classes: [] },
    { tag: 'html', classes: [] }
];
// Does the last part of a selector match the element? Errs towards yes, for example on attribute selectors.
function selects(selector, element) {
    if (/::|:(?:before|after)\b/.test(selector)) return false;     // drawn as separate boxes
    const plain = selector.replace(/:root\b/g, 'html').replace(/\[[^\]]*\]/g, '')
        .replace(/:(?:is|where)\(([^()]*)\)/g, '$1').replace(/:[\w-]+\([^()]*\)/g, '');
    const parts = plain.trim().split(/[\s>+~]+/);
    const last = parts.pop();
    if (/:focus/.test(last) && !/hero/.test(last)) return false;   // the logo cannot be focused
    const fits = (part, { tag, classes }) => {
        const name = part.match(/^[a-z][\w-]*/i)?.[0].toLowerCase();
        return !/#/.test(part) && (!name || name === tag) && [...part.matchAll(/\.([\w-]+)/g)].every(m => classes.includes(m[1]));
    };
    // Everything before the last part has to be one of the elements around the logo.
    return fits(last, element) && parts.every(part => logoElements.some(e => fits(part, e)));
}
function logoEffects(file, css) {
    const plain = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '""');
    return [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, before, block]) => {
        const selectors = before.split(';').pop().trim().replace(/\(([^()]*)\)/g, m => m.replace(/,/g, '\0'))
            .split(',').flatMap(s => /:(?:is|where)\(/.test(s)
                ? s.match(/:(?:is|where)\(([^()]*)\)/)[1].split('\0').map(option => s.replace(/:(?:is|where)\([^()]*\)/, option.trim()))
                : [s.replace(/\0/g, ',')]);
        const hit = logoElements.filter(element => selectors.some(s => selects(s, element)));
        if (!hit.length) return [];
        return block.split(';').map(d => d.split(':')[0].trim().toLowerCase().replace(/^-(?:webkit|moz|ms)-/, ''))
            .filter(p => INHERITED_EFFECTS.test(p) || (hit.some(e => e.logo) && LOGO_EFFECTS.test(p)))
            .map(p => `${file}: "${before.split(';').pop().trim()}" sets ${p}, which changes how the logo looks`);
    });
}
// Make sure the check itself still catches what it is for.
const caught = ['.hero { filter: drop-shadow(0 0 2px #fff) }', '.site-header img { -webkit-filter: url(#outline) }',
    '@media (min-width: 1px) { .a, img.hero { outline: 1px solid } }', ':is(.hero, .b) { box-shadow: 0 0 1px }',
    '.logo-panel { opacity: 0.9 }', '.hero { -webkit-text-stroke: 1px #fff }'];
check('no filter, shadow, stroke, outline or other effect on the hero logo', [
    ...caught.filter(css => !logoEffects('test', css).length).map(css => `the check misses: ${css}`),
    ...files.filter(f => f.endsWith('.css')).flatMap(f => logoEffects(f, read(f))),
    ...pages.flatMap(page => {
        const html = read(page);
        const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n');
        const heroes = html.match(/<img\b[^>]*\bhero\b[^>]*>/gi) ?? [];
        const around = html.match(/<(?:html|body|header)\b[^>]*>|<[^>]*\blogo-panel\b[^>]*>/gi) ?? [];
        return [
            ...logoEffects(page, styles),
            expect(heroes.length === 1, `${page}: expected one hero logo, found ${heroes.length}`),
            ...heroes.map(tag => expect(
                /^<img src="assets\/brand\/wordmark\.png\?v=[\w.-]+" alt="Batbusters" class="hero" width="1280" height="543">$/.test(tag),
                `${page}: the hero logo has an inline style or other extra attribute: ${tag}`)),
            ...around.map(tag => expect(!/\s(?:style|filter)\s*=/i.test(tag), `${page}: inline style around the logo: ${tag}`)),
            expect(!/<filter\b|<fe[A-Z]\w+/i.test(html), `${page}: contains an SVG filter`)
        ];
    }),
    ...findText(files.filter(f => /\.(html|js)$/.test(f)), /querySelector\w*\([^)]*(?:hero|logo-panel)|getElementsByClassName\([^)]*(?:hero|logo-panel)/)
        .map(line => `script reaches for the logo: ${line}`)
]);

// Browsers keep old copies of assets, so every local asset link needs ?v=<version>, the same one everywhere.
// Data files opened with Squares.load() are the exception: it adds ?v=<current time> itself.
const assetLinks = [...pages, ...files.filter(f => f.endsWith('.css'))].flatMap(file => {
    const source = read(file).replace(/Squares\.load\(\s*(['"`])data\/[^'"`?]+\.js\1/g, '');
    return [
        /\b(?:href|src|poster|content)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi,  // attributes
        /url\(\s*["']?([^"')]+)/gi, /@import\s+["']([^"']+)/gi,                       // styles
        /["'`]((?:\.\/)?(?:assets|data)\/[^"'`]*)["'`]/g                             // paths inside scripts
    ].flatMap(pattern => [...source.matchAll(pattern)].map(m => m[1] ?? m[2] ?? m[3]))
        .filter(link => !/^(?:[a-z]+:|\/\/)/i.test(link) && /\.(?:css|js|png|jpe?g|svg|ico|gif|webp)(?:[?#]|$)/i.test(link))
        .map(link => ({ file, link, version: link.match(/\?v=([\w.-]+)$/)?.[1] }));
});
const VERSION = 'lxi4';
const versions = [...new Set(assetLinks.map(a => a.version).filter(Boolean))];
check(`local asset links have a version (${versions.join(', ')})`, [
    ...new Set(assetLinks.filter(a => !a.version).map(a => `${a.file}: ${a.link} has no ?v=`)),
    expect(versions.length === 1, `expected one version everywhere, found: ${versions.join(', ') || 'none'}`),
    expect(versions.every(v => v === VERSION), `expected version ${VERSION}, found: ${versions.join(', ')}`),
    // Also covers the addresses that old pages redirect to
    ...findText([...pages, ...files.filter(f => f.endsWith('.css'))], new RegExp(`\\?v=(?!${VERSION}(?![\\w.-]))[\\w.-]`)),
    expect(/script\.src = src \+ '\?v=' \+ Date\.now\(\)/.test(read('assets/squares.js')), 'Squares.load() no longer adds ?v= to data files')
]);

const scripts = files.filter(f => f.endsWith('.js')).map(f => [f, read(f)]);
pages.forEach(page => {
    [...read(page).matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
        .forEach((m, i) => scripts.push([`${page} inline script ${i + 1}`, m[1]]));
});
check(`no JavaScript syntax errors (${scripts.length} scripts)`, scripts.map(([name, code]) => {
    try { new vm.Script(code, { filename: name }); return null; } catch (e) { return `${name}: ${e.message}`; }
}));

check('links are relative and point to real files', pages.flatMap(page =>
    [...read(page).matchAll(/(?:\s(?:href|src)="|url=|load\(')([^"'#?]+)/g)].map(m => m[1]).map(target => {
        if (/^[a-z]+:|^\//i.test(target)) return `${page}: ${target} is not relative`;
        const path = join(root, dirname(page), target);
        return expect(existsSync(path), `${page}: ${relative(root, path)} does not exist`);
    })));

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
