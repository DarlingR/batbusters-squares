# Batbusters 2015 12U - Football Squares Fundraiser

Super Bowl LXI squares, supporting our 2027 Spring Season. 50% of the pot goes to the team.

**Game:** Sunday, February 14, 2027, 6:30 PM ET, SoFi Stadium, Inglewood, CA

## Live Links

- **Main page** (board, rules, how to pay, winners): [index.html](https://darlingr.github.io/batbusters-squares/)
- **Share image** (Facebook and Instagram): [superbowl_squares_social.html](https://darlingr.github.io/batbusters-squares/superbowl_squares_social.html)
- **Admin:** [admin.html](https://darlingr.github.io/batbusters-squares/admin.html)
- **Archive** (Super Bowl LX board): [archive.html](https://darlingr.github.io/batbusters-squares/archive.html)

Last year's links (`superbowl_squares.html`, `superbowl_squares_flyer.html`, `superbowl_final_grid.html`) send people to the main page.

## Prices and Payouts

$20 per square. A full board is a $2,000 pot: $1,000 in prizes and $1,000 for the team.

| Quarter | Prize |
|---------|-------|
| Q1 | $100 |
| Halftime | $200 |
| Q3 | $200 |
| Final (includes overtime) | $500 |
| **Total** | **$1,000** |

Winners are set by the last digit of each team's total score at the end of each quarter. Unsold squares go to the team.

## Privacy

This site and repository are public. Show buyers as **first name and last initial only** ("John S"), including in commit messages. The admin page shortens full names for you. Keep emails, phone numbers and payment notes out of this repository; if you use `superbowl_squares_grid.csv` as a tracker, keep your filled-in copy somewhere private.

## How to Update

Everything lives in `data/superbowl_squares.js`, and every page reads it. The admin page starts from that file, but it does not save. You paste its output back.

1. Open the admin page.
2. Make the change:
   - **Squares sold:** type the buyer's name and tap their squares.
   - **Numbers:** after sales close, press **Draw numbers** once.
   - **Scores:** enter each team's total score at the end of the quarter.
3. Copy the matching block (squares, numbers or scores).
4. Paste it over the same block in `data/superbowl_squares.js`.
5. Run `node scripts/check.mjs` if you are on a computer.
6. Commit to `main`. The site updates in about a minute.

When the teams are known, change `team1` (AFC, columns) and `team2` (NFC, rows) at the top of the data file.

See [IPHONE_SETUP.md](IPHONE_SETUP.md) for doing this from a phone.
