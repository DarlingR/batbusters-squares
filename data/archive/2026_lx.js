// ARCHIVE - READ ONLY. Do not edit.
// Super Bowl LX board (February 8, 2026): all 100 squares sold, numbers drawn.
// Copied unchanged from data/superbowl_squares.js as it stood at the end of that game.
// Names are stored as first name + last initial.
// Quarter scores were never saved in this project, so they are left as null.

const ARCHIVE_2026_LX = {
    config: {
        event: "Super Bowl LX",
        team1: "New England Patriots",
        team2: "Seattle Seahawks",
        date: "February 8, 2026",
        pricePerSquare: 20
    },

    // Index 0-99 maps to the grid (row * 10 + col)
    squares: [
        "Willis G", "Will G", "Monica B", "Shannon D", "Pauly P", "Terri D", "Susan M", "Pauly P", "Kathy V", "Cassie S",  // Row 0
        "Liz M", "Vivian D", "Paul L", "Josh B", "Derek S", "Selina S", "Derek S", "Gail B", "Vivian D", "Will G",  // Row 1
        "Patricia B", "Will G", "Ryann B", "Crystal V", "Brittany Q", "Clinton S", "Ryann B", "David P", "Emily M", "Monica B",  // Row 2
        "Alyssa A", "Brandon E", "Vivian D", "Mike L", "David P", "Michelle L", "Will G", "Pauly P", "Patricia B", "Anthony F",  // Row 3
        "Brittany Q", "Dayna K", "Gail B", "Michelle C", "James R", "Brad A", "Paul L", "James R", "Vivian D", "Brad P",  // Row 4
        "Aaron S", "Liz M", "Christine C", "Selina S", "Dakota N", "Willis G", "Patrick W", "Reginald E", "Christy Q", "Vivian D",  // Row 5
        "David P", "Brandon E", "Thomas T", "Cheryl K", "Cassie S", "David P", "Terri D", "Steve M", "Terri D", "Patricia B",  // Row 6
        "Dawn H", "Reginald E", "Will G", "Joan B", "Patricia B", "Vivian D", "Michelle C", "Christine C", "Michelle L", "Willis G",  // Row 7
        "Cassidy V", "Derek S", "Tony P", "Terri D", "Michelle L", "David P", "Reginald E", "Shannon D", "Dakota N", "Reginald E",  // Row 8
        "Matt M", "Briana T", "Will G", "Reginald E", "Derek S", "Derek S", "Tony P", "Willis G", "Crystal V", "Michelle C"   // Row 9
    ],

    // team1 = columns 0-9, team2 = rows 0-9
    numbers: {
        team1: [5, 0, 3, 1, 4, 9, 7, 2, 8, 6], // columns 0-9 (Patriots/AFC)
        team2: [6, 0, 4, 7, 9, 5, 1, 8, 2, 3]  // rows 0-9 (Seahawks/NFC)
    },

    scores: {
        q1:    { team1: null, team2: null },
        half:  { team1: null, team2: null },
        q3:    { team1: null, team2: null },
        final: { team1: null, team2: null }
    }
};

Object.values(ARCHIVE_2026_LX).forEach(Object.freeze);
Object.freeze(ARCHIVE_2026_LX);
