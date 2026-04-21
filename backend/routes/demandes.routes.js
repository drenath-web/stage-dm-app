const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/auth.middleware');
const PDFDocument = require('pdfkit');

/* =========================
   STATS
========================= */
router.get('/', authMiddleware, async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT 
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE statut LIKE 'EN_ATTENTE%') AS en_attente,
                COUNT(*) FILTER (WHERE statut = 'APPROUVEE') AS validees,
                COUNT(*) FILTER (WHERE statut = 'REJETEE') AS rejetees
            FROM demandes
        `);

        res.json(result.rows[0]);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }

});

/* =========================
   CREATION
========================= */
router.post('/', authMiddleware, async (req, res) => {

    try {

        const { produit_id, quantite, unite, justification, site } = req.body;

        const steps = await pool.query(`SELECT * FROM validation_steps ORDER BY ordre ASC`);
        const firstStep = steps.rows[0];

        const numero = "DM-" + Date.now();

        const result = await pool.query(`
            INSERT INTO demandes
            (numero_dm, produit_id, quantite, unite, justification, site, demandeur_id, statut, created_at)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
            RETURNING *
        `, [
            numero,
            produit_id,
            quantite,
            unite,
            justification,
            site,
            req.user.id,
            `EN_ATTENTE_${firstStep.role_nom.toUpperCase()}`
        ]);

        await pool.query(`
            INSERT INTO audit_logs (utilisateur_id, action, demande_id, details)
            VALUES ($1,$2,$3,$4)
        `, [
            req.user.id,
            "CREATION_DEMANDE",
            result.rows[0].id,
            `Création demande ${numero}`
        ]);

        res.status(201).json(result.rows[0]);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }

});

/* =========================
   DECISION DYNAMIQUE
========================= */
router.post('/:id/decision', authMiddleware, async (req, res) => {

    try {

        const { id } = req.params;
        const { decision, motif_rejet } = req.body;

        const roles = req.user.roles.map(r => r.toLowerCase());

        const demande = await pool.query(
            "SELECT statut FROM demandes WHERE id=$1",
            [id]
        );

        const current = demande.rows[0].statut.replace("EN_ATTENTE_", "").toLowerCase();

        const steps = await pool.query(`SELECT * FROM validation_steps ORDER BY ordre ASC`);

        const index = steps.rows.findIndex(s => s.role_nom === current);

        if (index === -1 || !roles.includes(current)) {
            return res.status(403).json({ error: "Non autorisé" });
        }

        let next;

        if (decision === "rejeter") {
            next = "REJETEE";
        } else {
            if (index === steps.rows.length - 1) {
                next = "APPROUVEE";
            } else {
                next = `EN_ATTENTE_${steps.rows[index + 1].role_nom.toUpperCase()}`;
            }
        }

        await pool.query(
            `UPDATE demandes SET statut=$1, motif_rejet=$2 WHERE id=$3`,
            [next, motif_rejet || null, id]
        );

        await pool.query(`
            INSERT INTO audit_logs (utilisateur_id, action, demande_id, details)
            VALUES ($1,$2,$3,$4)
        `, [
            req.user.id,
            decision.toUpperCase(),
            id,
            `Décision: ${decision}`
        ]);

        res.json({ message: "OK" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }

});

module.exports = router;