const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');
const authMiddleware = require('../middleware/auth.middleware');

function isAdmin(req) {
  return req.user.roles.map(r => r.toLowerCase()).includes("admin");
}

/* =========================
   GET USERS
========================= */
router.get('/users', authMiddleware, async (req, res) => {

  if (!isAdmin(req)) return res.status(403).json({ error: "Accès refusé" });

  const result = await pool.query(`
    SELECT u.id, u.nom, u.email, u.site, u.actif,
    ARRAY_AGG(r.nom) as roles,
    ARRAY_AGG(r.id) as role_ids
    FROM users u
    LEFT JOIN utilisateur_roles ur ON ur.utilisateur_id = u.id
    LEFT JOIN roles r ON r.id = ur.role_id
    GROUP BY u.id
    ORDER BY u.id DESC
  `);

  res.json(result.rows);
});

/* =========================
   GET ROLES
========================= */
router.get('/roles', authMiddleware, async (req, res) => {

  if (!isAdmin(req)) return res.status(403).json({ error: "Accès refusé" });

  const result = await pool.query(`SELECT * FROM roles ORDER BY id`);
  res.json(result.rows);
});

/* =========================
   UPDATE ROLES USER
========================= */
router.post('/users/:id/roles', authMiddleware, async (req, res) => {

  if (!isAdmin(req)) return res.status(403).json({ error: "Accès refusé" });

  const { id } = req.params;
  const { roles } = req.body;

  try {

    await pool.query(`DELETE FROM utilisateur_roles WHERE utilisateur_id = $1`, [id]);

    for (let roleId of roles) {
      await pool.query(`
        INSERT INTO utilisateur_roles (utilisateur_id, role_id)
        VALUES ($1,$2)
      `, [id, roleId]);
    }

    res.json({ message: "Rôles mis à jour" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }

});

/* =========================
   RESET PASSWORD
========================= */
router.post('/users/:id/reset', authMiddleware, async (req, res) => {

  if (!isAdmin(req)) return res.status(403).json({ error: "Accès refusé" });

  const { id } = req.params;
  const { password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  await pool.query(`
    UPDATE users SET mot_de_passe=$1 WHERE id=$2
  `, [hash, id]);

  res.json({ message: "Mot de passe réinitialisé" });
});

/* =========================
   TOGGLE USER
========================= */
router.post('/users/:id/toggle', authMiddleware, async (req, res) => {

  if (!isAdmin(req)) return res.status(403).json({ error: "Accès refusé" });

  const { id } = req.params;

  await pool.query(`
    UPDATE users SET actif = NOT actif WHERE id=$1
  `, [id]);

  res.json({ message: "Statut modifié" });
});

module.exports = router;