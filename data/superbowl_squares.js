// Super Bowl LXI squares: the one data file every page reads.
// Update it when payments come in, when numbers are drawn, and as scores are final.
// admin.html writes the SQUARES, NUMBERS and SCORES blocks for you to paste here.

const SUPERBOWL_CONFIG = {
    event: "Super Bowl LXI",
    team1: "AFC Champion",                  // across the top (columns)
    team2: "NFC Champion",                  // down the side (rows)
    date: "Sunday, February 14, 2027",
    kickoffTime: "6:30 PM ET",
    kickoff: "2027-02-14T18:30:00-05:00",   // used by the countdown; keep in step with the two lines above
    venue: "SoFi Stadium",
    city: "Inglewood, CA",
    fundraiser: "Batbusters 2015 12U",
    season: "2027 Spring Season",
    pricePerSquare: 20,
    teamShare: 0.5,                         // half of the pot goes to the team, half to prizes
    payouts: { q1: 100, half: 200, q3: 200, final: 500 },
    payment: { venmo: "@RyanDarling", last4: "4387", memo: "NFL" }
};

// null = open, "First L" = sold (first name + last initial only, never a full last name)
// Square number = position + 1; position = row * 10 + column
const SUPERBOWL_SQUARES = [
    null, null, null, null, null, null, null, null, null, null,  // Row 0 (squares 1-10)
    null, null, null, null, null, null, null, null, null, null,  // Row 1 (squares 11-20)
    null, null, null, null, null, null, null, null, null, null,  // Row 2 (squares 21-30)
    null, null, null, null, null, null, null, null, null, null,  // Row 3 (squares 31-40)
    null, null, null, null, null, null, null, null, null, null,  // Row 4 (squares 41-50)
    null, null, null, null, null, null, null, null, null, null,  // Row 5 (squares 51-60)
    null, null, null, null, null, null, null, null, null, null,  // Row 6 (squares 61-70)
    null, null, null, null, null, null, null, null, null, null,  // Row 7 (squares 71-80)
    null, null, null, null, null, null, null, null, null, null,  // Row 8 (squares 81-90)
    null, null, null, null, null, null, null, null, null, null  // Row 9 (squares 91-100)
];

// All null until the draw, then the digits 0-9 in drawn order
const SUPERBOWL_NUMBERS = {
    team1: [null, null, null, null, null, null, null, null, null, null], // columns, left to right
    team2: [null, null, null, null, null, null, null, null, null, null]  // rows, top to bottom
};

// Total score at the end of each quarter (final includes overtime); null = not played yet
const SUPERBOWL_SCORES = {
    q1:    { team1: null, team2: null },
    half:  { team1: null, team2: null },
    q3:    { team1: null, team2: null },
    final: { team1: null, team2: null }
};
