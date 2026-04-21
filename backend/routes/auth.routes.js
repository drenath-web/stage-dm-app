const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auditLog = require('../middleware/audit.middleware');

/* ============================
   LOGIN
============================ */
router.post("/login", async (req, res) => {

    try {

        const { email, mot_de_passe } = req.body;

        if (!email || !mot_de_passe) {
            return res.status(400).json({ error: "Champs requis" });
        }

        const userResult = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );

        if (userResult.rows.length === 0) {

            await auditLog({
                user_id: null,
                action: "LOGIN_FAILED",
                entity: "AUTH",
                details: `Utilisateur introuvable: ${email}`,
                ip: req.ip
            });

            return res.status(404).json({ error: "Utilisateur introuvable" });
        }

        const user = userResult.rows[0];

        const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

        if (!isMatch) {

            await auditLog({
                user_id: user.id,
                action: "LOGIN_FAILED",
                entity: "AUTH",
                details: "Mot de passe incorrect",
                ip: req.ip
            });

            return res.status(401).json({ error: "Mot de passe incorrect" });
        }

        const rolesResult = await pool.query(`
            SELECT r.nom
            FROM roles r
            JOIN utilisateur_roles ur ON ur.role_id = r.id
            WHERE ur.utilisateur_id = $1
        `, [user.id]);

        const roles = rolesResult.rows.map(r => r.nom);

        const token = jwt.sign(
            {
                id: user.id,
                roles: roles
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        await auditLog({
            user_id: user.id,
            action: "LOGIN_SUCCESS",
            entity: "AUTH",
            details: "Connexion réussie",
            ip: req.ip
        });

        res.json({
            token,
            user: {
                id: user.id,
                nom: user.nom,
                email: user.email,
                roles: roles
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Erreur serveur" });
    }

});

module.exports = router;