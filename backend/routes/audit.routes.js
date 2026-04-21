const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/auth.middleware');

router.get('/', authMiddleware, async (req, res) => {

    try {

        const roles = req.user.roles.map(r => r.toLowerCase());

        if (!roles.includes("admin")) {
            return res.status(403).json({ error: "Accès refusé" });
        }

        const { action, user_id } = req.query;

        let query = `
            SELECT a.*, u.nom
            FROM audit_logs a
            LEFT JOIN users u ON u.id = a.utilisateur_id
            WHERE 1=1
        `;

        const params = [];

        if (action) {
            params.push(action);
            query += ` AND a.action = $${params.length}`;
        }

        if (user_id) {
            params.push(user_id);
            query += ` AND a.utilisateur_id = $${params.length}`;
        }

        query += ` ORDER BY a.created_at DESC LIMIT 300`;

        const result = await pool.query(query, params);

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }

});

module.exports = router;