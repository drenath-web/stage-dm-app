const express = require('express');
const router = express.Router();
const pool = require('../db');
const authMiddleware = require('../middleware/auth.middleware');

/* =========================
   FILTRE DATE
========================= */
function dateFilter(req) {
  const { start, end } = req.query;

  if (start && end) {
    return {
      clause: `WHERE DATE(d.created_at) BETWEEN $1 AND $2`,
      params: [start, end]
    };
  }

  if (start) {
    return {
      clause: `WHERE DATE(d.created_at) >= $1`,
      params: [start]
    };
  }

  if (end) {
    return {
      clause: `WHERE DATE(d.created_at) <= $1`,
      params: [end]
    };
  }

  return { clause: "", params: [] };
}

/* =========================
   STATS + TAUX VALIDATION
========================= */
router.get('/stats', authMiddleware, async (req, res) => {

  const { clause, params } = dateFilter(req);

  const result = await pool.query(`
    SELECT 
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE statut = 'APPROUVEE') AS validees,
      COUNT(*) FILTER (WHERE statut = 'REJETEE') AS rejetees,
      COUNT(*) FILTER (WHERE statut LIKE 'EN_ATTENTE%') AS en_attente
    FROM demandes d
    ${clause}
  `, params);

  const stats = result.rows[0];

  const taux = stats.total > 0
    ? ((stats.validees / stats.total) * 100).toFixed(2)
    : 0;

  res.json({
    ...stats,
    taux_validation: taux
  });
});

/* =========================
   DETAILS COMPLETS DEMANDES
========================= */
router.get('/details', authMiddleware, async (req, res) => {

  const { clause, params } = dateFilter(req);

  const result = await pool.query(`
    SELECT 
      d.numero_dm,
      d.site,
      d.quantite,
      d.unite,
      d.statut,
      d.created_at,

      u.nom AS demandeur,

      v.action,
      v.date_action,
      uv.nom AS validateur

    FROM demandes d

    LEFT JOIN users u ON u.id = d.demandeur_id
    LEFT JOIN validations v ON v.demande_id = d.id
    LEFT JOIN users uv ON uv.id = v.validateur_id

    ${clause}

    ORDER BY d.created_at DESC
  `, params);

  res.json(result.rows);
});

module.exports = router;