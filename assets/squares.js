// Shared code for every page: loading data, names, the draw, winners, and the board.
// Also loaded by scripts/check.mjs, so nothing here touches the page until it is called.
const Squares = (() => {
    const QUARTERS = [
        { key: 'q1', label: 'Q1' },
        { key: 'half', label: 'Halftime' },
        { key: 'q3', label: 'Q3' },
        { key: 'final', label: 'Final' }
    ];

    // Load a data file fresh each time, so a phone never shows a stale board.
    function load(src, onReady) {
        const script = document.createElement('script');
        script.src = src + '?v=' + Date.now();
        script.onload = onReady;
        script.onerror = () => {
            document.body.prepend(el('p', { class: 'load-error' },
                'The board could not be loaded. Check your connection and refresh.'));
        };
        document.head.appendChild(script);
    }

    // Build elements with text nodes only, so a name can never be read as HTML.
    function el(tag, attrs, ...children) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs || {})) {
            if (key === 'onclick') node.addEventListener('click', value);
            else if (value !== null && value !== undefined) node.setAttribute(key, value);
        }
        node.append(...children.flat().filter(c => c !== null && c !== undefined));
        return node;
    }

    const money = n => '$' + n.toLocaleString('en-US');

    function totals(config) {
        const pot = config.pricePerSquare * 100;
        const team = pot * config.teamShare;
        return { pot, team, prizes: pot - team };
    }

    // "John Smith" -> "John S", "Mary Ann Smith" -> "Mary Ann S", "John S" stays as is.
    function shortenName(raw) {
        let name = String(raw || '').replace(/\s+/g, ' ').trim();
        name = name.replace(/[, ]+(jr|sr|ii|iii|iv)\.?$/i, '');
        const comma = name.match(/^([^,]+),\s*(.+)$/);      // "Smith, John"
        if (comma) name = comma[2] + ' ' + comma[1];
        const words = name.split(' ');
        // Drop trailing bits with no letters (phone numbers, emoji) so they can't hide a last name.
        while (words.length > 1 && !/\p{L}/u.test(words[words.length - 1])) words.pop();
        if (words.length < 2) return words[0];
        const last = words.pop();
        if (/^\p{L}\.?$/u.test(last)) return [...words, last].join(' ');
        return [...words, last.match(/\p{L}/u)[0].toUpperCase()].join(' ');
    }

    const isShortName = name => /\s\p{L}\.?$/u.test(name);

    function isDrawn(numbers) {
        return [numbers.team1, numbers.team2].every(list =>
            list.length === 10 && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(d => list.includes(d)));
    }

    // Fisher-Yates using the browser's secure random source. Bytes past the last full
    // multiple of the range are thrown away, so every digit order is equally likely.
    function shuffleDigits() {
        const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        const byte = new Uint8Array(1);
        for (let i = 9; i > 0; i--) {
            const range = i + 1;
            const limit = 256 - (256 % range);
            do { crypto.getRandomValues(byte); } while (byte[0] >= limit);
            const j = byte[0] % range;
            [digits[i], digits[j]] = [digits[j], digits[i]];
        }
        return digits;
    }

    const isScore = n => Number.isInteger(n) && n >= 0;

    // One entry per quarter; index is null until numbers are drawn and both scores are in.
    function quarterResults(numbers, scores) {
        const drawn = isDrawn(numbers);
        return QUARTERS.map(({ key, label }) => {
            const score = scores[key];
            const scored = isScore(score.team1) && isScore(score.team2);
            const index = drawn && scored
                ? numbers.team2.indexOf(score.team2 % 10) * 10 + numbers.team1.indexOf(score.team1 % 10)
                : null;
            return { key, label, score: scored ? score : null, index };
        });
    }

    // board: { config, squares, numbers, scores }. onSelect(index) runs when a square is tapped.
    function renderBoard(container, board, onSelect) {
        const { config, squares, numbers, scores } = board;
        const results = quarterResults(numbers, scores);
        const digit = d => d === null ? '?' : String(d);

        const table = el('table', { class: 'board' },
            el('thead', null, el('tr', null,
                el('td', { class: 'corner' }),
                numbers.team1.map(d => el('th', { scope: 'col' }, digit(d))))),
            el('tbody', null, numbers.team2.map((d, row) => el('tr', null,
                el('th', { scope: 'row' }, digit(d)),
                squares.slice(row * 10, row * 10 + 10).map((owner, col) => {
                    const index = row * 10 + col;
                    const won = results.filter(r => r.index === index).map(r => r.label);
                    const label = 'Square ' + (index + 1) + ', ' + (owner || (won.length ? 'unsold, goes to the team' : 'open')) +
                        (won.length ? ', won ' + won.join(' and ') : '');
                    return el('td', null, el('button', {
                        type: 'button',
                        class: 'square ' + (owner ? 'sold' : 'open') + (won.length ? ' won' : ''),
                        'aria-label': label,
                        onclick: () => onSelect(index)
                    },
                        owner || (won.length ? 'Team' : String(index + 1)),
                        won.length ? el('span', { class: 'won-tag' }, won.join(' + ')) : null));
                })))));

        // Keep the sideways scroll position when the board is redrawn.
        const old = container.querySelector('.board-scroll');
        const scroll = el('div', { class: 'board-scroll', tabindex: '0', role: 'region', 'aria-label': 'Squares board' }, table);
        container.replaceChildren(
            el('p', { class: 'axis axis-top' }, config.team1 + ' →'),
            el('p', { class: 'axis axis-side' }, config.team2 + ' ↓'),
            scroll);
        if (old) scroll.scrollLeft = old.scrollLeft;
    }

    // Details card for a tapped square, pinned to the bottom of the screen.
    function showDetails(board, index, openText) {
        const { numbers, squares, config, scores } = board;
        const won = quarterResults(numbers, scores).filter(r => r.index === index);
        const col = numbers.team1[index % 10];
        const row = numbers.team2[Math.floor(index / 10)];
        const fact = (name, value) => el('div', null, el('dt', null, name), el('dd', null, value));

        closeDetails();
        const close = el('button', { type: 'button', class: 'button quiet', onclick: closeDetails }, 'Close');
        document.body.append(el('section', { class: 'details', id: 'square-details', 'aria-label': 'Square details' },
            el('div', { class: 'details-head' }, el('h2', null, 'Square ' + (index + 1)), close),
            el('dl', null,
                fact('Owner', squares[index] || openText),
                fact('Digits', isDrawn(numbers)
                    ? config.team1 + ' ' + col + ', ' + config.team2 + ' ' + row
                    : 'Not drawn yet'),
                won.length ? fact('Won', won.map(r => r.label +
                    (config.payouts ? ' (' + money(config.payouts[r.key]) + ')' : '')).join(', ')) : null)));
        close.focus({ preventScroll: true });
    }

    function closeDetails() {
        const open = document.getElementById('square-details');
        if (open) open.remove();
    }

    // Cards showing each quarter's prize, score and winner.
    function renderQuarters(container, board) {
        const { config, squares, numbers, scores } = board;
        container.replaceChildren(...quarterResults(numbers, scores).map(r => {
            let winner = 'Not played yet';
            if (r.index !== null) {
                winner = (squares[r.index] || 'Unsold: goes to the team') + ' (square ' + (r.index + 1) + ')';
            } else if (r.score) {
                winner = 'Numbers not drawn yet';
            }
            return el('li', { class: 'quarter' + (r.index !== null ? ' decided' : '') },
                el('h3', null, r.label),
                el('p', { class: 'prize' }, money(config.payouts[r.key])),
                r.score ? el('p', null, config.team1 + ' ' + r.score.team1 + ', ' + config.team2 + ' ' + r.score.team2) : null,
                el('p', { class: 'winner' }, winner));
        }));
    }

    return {
        QUARTERS, load, el, money, totals, shortenName, isShortName, isDrawn, shuffleDigits,
        quarterResults, renderBoard, showDetails, closeDetails, renderQuarters
    };
})();
