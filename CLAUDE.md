# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static HTML/CSS/JavaScript site for the Batbusters 2015 12U softball team's Super Bowl LXI squares fundraiser. No build step and no dependencies. Hosted on GitHub Pages from `main`.

## Architecture

### Data (`data/`)
- `superbowl_squares.js` - the single source for the event. Pages must read values from here, never hardcode them.
  - `SUPERBOWL_CONFIG` - event, teams, date, kickoff, venue, price, team share, payouts, payment details
  - `SUPERBOWL_SQUARES` - 100 elements, index = row * 10 + col, null = open, string = owner. Square number = index + 1
  - `SUPERBOWL_NUMBERS` - `team1` (columns) and `team2` (rows), all null until drawn
  - `SUPERBOWL_SCORES` - `q1`, `half`, `q3`, `final`, each with total scores for `team1` and `team2`
- `archive/2026_lx.js` - read-only record of the Super Bowl LX board. Do not edit.

### Shared code (`assets/`)
- `squares.js` - data loading, name shortening, number draw, winner logic, board rendering
- `site.css` - all styles, matched to the generated share image: script wordmark hero (`.hero`, always the image, never text), red corner bars, slanted stat panels and white payout tiles, yellow matchup and Venmo lines, Oswald headings, Montserrat text (Google Fonts)
- `brand/` - logos. `wordmark.png` is the exact team logo: never change the file, and never add an outline, shadow, filter or other effect to it on a page. It and `b-logo.png` are dark red, so put them on a light/yellow surface. In page headers that is the off-white slanted `.logo-panel`. (The generated share image draws its own white outline.)

### Pages
- `index.html` - main page: board, payouts and winners, how to pay, rules
- `superbowl_squares_social.html` - 1080x1080 share image drawn on a canvas
- `admin.html` - assign squares, draw numbers, enter scores; exports blocks to paste into the data file
- `archive.html` - Super Bowl LX board
- `superbowl_squares.html`, `superbowl_squares_flyer.html`, `superbowl_final_grid.html` - redirects to `index.html`

## Rules to Keep

- Privacy: owners are stored and shown as first name + last initial only, in commit messages too.
- Winning square: column = index of team1's last digit in `numbers.team1`, row = index of team2's last digit in `numbers.team2`.
- The final prize includes overtime. Unsold squares go to the team.
- Use relative paths so branch previews work.
- Render names as text, never as HTML.
- Every local CSS, JS, image and icon link ends in `?v=<version>` (now `lxi4`). After changing any asset, change the version in every HTML file so phones load the new copy. `Squares.load()` versions the data files itself.

## Checking Changes

Run `node scripts/check.mjs` before committing. It validates the data, archive, pages, links and script syntax.

## Key Constants

- Price per square: $20
- Total pot: $2,000 (when fully sold)
- Prize pool: $1,000 (50% to team fundraiser)
- Payouts: Q1 $100, Halftime $200, Q3 $200, Final $500
