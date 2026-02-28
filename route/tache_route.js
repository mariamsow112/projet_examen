const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ACCUEIL & FILTRES
router.get('/', async (req, res) => {
    try {
        const { keyword, statut, priorite } = req.query;
        let sql = "SELECT * FROM tache WHERE 1=1";
        let params = [];

        if (keyword) {
            sql += " AND (titre LIKE ? OR description LIKE ?)";
            params.push(`%${keyword}%`, `%${keyword}%`);
        }
        if (statut) { sql += " AND statut = ?"; params.push(statut); }
        if (priorite) { sql += " AND priorite = ?"; params.push(priorite); }

        const [tasks] = await db.query(sql, params);
        res.render('index', { tasks });
    } catch (err) { res.status(500).send("Erreur SQL : " + err.message); }
});

// DASHBOARD
router.get('/dashboard', async (req, res) => {
    const [tasks] = await db.query("SELECT * FROM tache");
    const total = tasks.length;
    const terminees = tasks.filter(t => t.statut === 'terminée').length;
    const retard = tasks.filter(t => t.statut !== 'terminée' && new Date(t.date_limite) < new Date()).length;
    const pourcentage = total ? ((terminees / total) * 100).toFixed(1) : 0;
    res.render('dashboard', { total, terminees, retard, pourcentage });
});

// AJOUT
router.get('/add', (req, res) => res.render('add'));
router.post('/add', async (req, res) => {
    const { titre, description, priorite, date_limite, responsable } = req.body;
    await db.query("INSERT INTO tache (titre, description, priorite, date_limite, responsable) VALUES (?,?,?,?,?)", 
        [titre, description, priorite, date_limite, responsable]);
    res.redirect('/');
});

// MODIFICATION
router.get('/edit/:id', async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM tache WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.redirect('/');
        }

        const task = rows[0]; // IMPORTANT

        // Formater la date correctement
        task.date_limite_iso = task.date_limite
            ? new Date(task.date_limite).toISOString().split('T')[0]
            : '';

        res.render('edit', { task });

    } catch (error) {
        console.log(error);
        res.status(500).send("Erreur modification");
    }
});

router.post('/edit/:id', async (req, res) => {
    const { titre, description, priorite, date_limite, responsable, statut } = req.body;
    await db.query("UPDATE tache SET titre=?, description=?, priorite=?, date_limite=?, responsable=?, statut=? WHERE id=?", 
        [titre, description, priorite, date_limite, responsable, statut, req.params.id]);
    res.redirect('/');
});

// ACTIONS RAPIDES
router.get('/status/:id', async (req, res) => {
    const [rows] = await db.query(
        "SELECT statut FROM tache WHERE id=?",
        [req.params.id]
    );

    if (rows.length === 0) return res.redirect('/');

    const current = rows[0].statut;

    let next = 'à faire';

    if (current === 'à faire') next = 'en cours';
    else if (current === 'en cours') next = 'terminée';
    else next = 'à faire';

    await db.query(
        "UPDATE tache SET statut=? WHERE id=?",
        [next, req.params.id]
    );

    res.redirect('/');
});

router.get('/edit/:id', async (req, res) => {
    const [rows] = await db.query(
        "SELECT * FROM tache WHERE id = ?",
        [req.params.id]
    );

    if (rows.length === 0) return res.redirect('/');

    const task = rows[0];

    task.date_limite_iso = new Date(task.date_limite)
        .toISOString()
        .split('T')[0];

    res.render('edit', { task });
});
router.get('/delete/:id', async (req, res) => {
    await db.query(
        "DELETE FROM tache WHERE id = ?",
        [req.params.id]
    );

    res.redirect('/');
});

module.exports = router;