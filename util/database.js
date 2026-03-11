import Database from "better-sqlite3";
// Ügyelj az elérési útra! Ha a data mappában van:
const db = new Database("./data/database.db");

// 1. feladat: Adott vármegye települései ábécérendben
export const getTelepulesekByVarmegye = (varmegye) => {
    return db.prepare("SELECT nev FROM telepules WHERE varmegye = ? ORDER BY nev ASC").all(varmegye);
};

// 2. feladat: Vármegyei statisztika (rengések száma szerint csökkenő)
export const getVarmegyeStatisztika = () => {
    return db.prepare(`
        SELECT t.varmegye, COUNT(n.id) as darab 
        FROM telepules t
        JOIN naplo n ON t.id = n.telepid
        GROUP BY t.varmegye
        ORDER BY darab DESC
    `).all();
};

// 3. feladat: A 3 év, amikor a legtöbb 3.0-nál nagyobb intenzitású rengés volt
export const getIntenzivEvek = () => {
    // Mivel az adatokban 2020.10.10 van, a SUBSTR(datum, 1, 4) kiszedi az évet
    // A REPLACE kell a tizedesvessző miatt
    return db.prepare(`
        SELECT SUBSTR(datum, 1, 4) as ev, COUNT(*) as darab
        FROM naplo
        WHERE CAST(REPLACE(intenzitas, ',', '.') AS REAL) > 3.0
        GROUP BY ev
        ORDER BY darab DESC
        LIMIT 3
    `).all();
};

// 4. feladat: Új rengés rögzítése (település ellenőrzéssel)
export const saveRenges = (adat) => {
    const { datum, ido, telepules, varmegye, magnitudo, intenzitas } = adat;
    
    // Megnézzük, létezik-e a település
    let tRow = db.prepare("SELECT id FROM telepules WHERE nev = ? AND varmegye = ?").get(telepules, varmegye);
    
    let tId;
    if (!tRow) {
        // Ha nem létezik, rögzítjük az újat
        const info = db.prepare("INSERT INTO telepules (nev, varmegye) VALUES (?, ?)").run(telepules, varmegye);
        tId = info.lastInsertRowid;
    } else {
        tId = tRow.id;
    }

    // Új rengés rögzítése
    const rengesInfo = db.prepare("INSERT INTO naplo (datum, ido, telepid, magnitudo, intenzitas) VALUES (?, ?, ?, ?, ?)")
                         .run(datum, ido, tId, magnitudo, intenzitas);
    
    return rengesInfo.lastInsertRowid;
};