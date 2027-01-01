# Managing Squares from Your iPhone

The repository is `batbusters-squares`, and the site is at:

```
https://darlingr.github.io/batbusters-squares/
```

## One-Time Setup

1. Install the **GitHub** app from the App Store (free) and sign in.
2. Open the `batbusters-squares` repository and star it so it is easy to find.

Starting over with a new copy? On [github.com](https://github.com), create a **public** repository named `batbusters-squares`, upload everything in this folder (keep the `assets` and `data` folders as they are), then go to **Settings → Pages** and choose the **main** branch.

---

## When Someone Buys Squares

**Names are public.** Always use first name + last initial: `"John S"`, never `"John Smith"`. This goes for commit messages too.

**Option A: Admin page (recommended)**
1. Open `admin.html` on the site in Safari.
2. Type the buyer's name and tap their squares. Full names are shortened for you.
3. Tap **Copy squares**.
4. In GitHub, open `data/superbowl_squares.js` and tap edit.
5. Replace the whole `const SUPERBOWL_SQUARES = [ ... ];` block with what you copied.
6. Commit. The site updates in about a minute.

Commit before you close the admin page or start another batch. The admin page does not save.

**Option B: Quick edit**
1. In GitHub, open `data/superbowl_squares.js` and tap edit.
2. Find the square and replace `null` with the name in quotes.
   ```
   Example: square 15 is row 1, position 4 (the 5th spot in that row)
   Before: null, null, null, null, null, null, ...
   After:  null, null, null, null, "John S", null, ...
   ```
3. Commit.

### Square Number Cheat Sheet
```
Squares 1-10   = Row 0 (positions 0-9)
Squares 11-20  = Row 1 (positions 0-9)
Squares 21-30  = Row 2 (positions 0-9)
... and so on

Row      = (square number - 1) ÷ 10, rounded down
Position = the remainder

Square 15: 14 ÷ 10 = row 1, remainder 4
```

---

## Draw Day and Game Day

1. **Draw:** after sales close, open the admin page, tap **Draw numbers** once, then **Copy numbers** and paste over the `SUPERBOWL_NUMBERS` block.
2. **Scores:** at the end of each quarter, enter both teams' total scores, then **Copy scores** and paste over the `SUPERBOWL_SCORES` block. The final score includes overtime.

The main page highlights the winning squares by itself.

---

## Sharing

- **Image:** open `superbowl_squares_social.html`, then press and hold the image to save it to Photos, or tap **Download image**.
- **Link:** share `https://darlingr.github.io/batbusters-squares/` for the live board.

## Pricing

- **$20 per square**, $2,000 pot when full
- Prizes: $1,000 (50%). Team: $1,000 (50%)
- Payouts: Q1 $100 | Halftime $200 | Q3 $200 | Final $500
