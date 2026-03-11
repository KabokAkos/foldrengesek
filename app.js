import express from "express";
import * as db from "./util/database.js";

const PORT = 3000;
const app = express();
app.use(express.json());

// 1. feladat
app.get("/rengesek/telepulesek/:varmegye", (req, res) => {
    const results = db.getTelepulesekByVarmegye(req.params.varmegye);
    // Csak a nevek listáját kéri a feladat:
    res.status(200).json(results.map(r => r.nev));
});

// 2. feladat
app.get("/rengesek/varmegye/statisztika", (req, res) => {
    const results = db.getVarmegyeStatisztika();
    res.status(200).json(results);
});

// 3. feladat
app.get("/rengesek/intenzitas", (req, res) => {
    const results = db.getIntenzivEvek();
    res.status(200).json(results);
});

// 4. feladat
app.post("/rengesek/uj", (req, res) => {
    const { datum, ido, telepules, varmegye, magnitudo, intenzitas } = req.body;
    
    // Szabály: minden mező kötelező
    if (!datum || !ido || !telepules || !varmegye || !magnitudo || !intenzitas) {
        return res.status(400).json({ message: "Hiányzó adatok." });
    }

    try {
        const newId = db.saveRenges(req.body);
        res.status(201).json({
            message: "Földrengés sikeresen rögzítve",
            id: newId
        });
    } catch (error) {
        res.status(500).json({ message: "Szerver hiba történt." });
    }
});

app.listen(PORT, () => console.log(`Server runs on port ${PORT}`));