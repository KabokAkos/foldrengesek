import Database from "better-sqlite3";

const db = new Database("./data/renges.sqlite");

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS telepules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nev TEXT,
        varmegye TEXT
    )
`,
).run();

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS naplo (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        datum TEXT,
        ido TEXT,
        telepid INTEGER,
        magnitudo REAL,
        intenzitas REAL,
        FOREIGN KEY (telepid) REFERENCES telepules(id)
    )
`,
).run();

// 1. feladat
export const getTelepulesekByVarmegye = (varmegye) =>
  db
    .prepare("SELECT nev FROM telepules WHERE varmegye = ? ORDER BY nev ASC")
    .all(varmegye);

// 2. feladat
export const getVarmegyeStatisztika = () =>
  db
    .prepare(
      `
        SELECT t.varmegye, COUNT(n.id) as darab 
        FROM telepules t
        JOIN naplo n ON t.id = n.telepid
        GROUP BY t.varmegye
        ORDER BY darab DESC
    `,
    )
    .all();

// 3. feladat
export const getIntenzivEvek = () =>
  db
    .prepare(
      `
        SELECT SUBSTR(datum, 1, 4) as ev, COUNT(*) as darab
        FROM naplo
        WHERE intenzitas > 3.0
        GROUP BY ev
        ORDER BY darab DESC
        LIMIT 3
    `,
    )
    .all();

// 4. feladat
export const saveRenges = (adat) => {
  const { datum, ido, telepules, varmegye, magnitudo, intenzitas } = adat;

  let tRow = db
    .prepare("SELECT id FROM telepules WHERE nev = ? AND varmegye = ?")
    .get(telepules, varmegye);

  let tId;
  if (!tRow) {
    const info = db
      .prepare("INSERT INTO telepules (nev, varmegye) VALUES (?, ?)")
      .run(telepules, varmegye);
    tId = info.lastInsertRowid;
  } else {
    tId = tRow.id;
  }

  const rengesInfo = db
    .prepare(
      "INSERT INTO naplo (datum, ido, telepid, magnitudo, intenzitas) VALUES (?, ?, ?, ?, ?)",
    )
    .run(datum, ido, tId, magnitudo, intenzitas);

  return rengesInfo.lastInsertRowid;
};
