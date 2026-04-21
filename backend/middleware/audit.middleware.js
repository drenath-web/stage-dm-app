const pool = require('../db');

const auditLog = async ({
    user_id,
    action,
    demande_id,
    entity,
    details,
    ip
}) => {

    try {

        await pool.query(`
            INSERT INTO audit_logs
            (utilisateur_id, action, demande_id, entity, details, ip_address)
            VALUES ($1,$2,$3,$4,$5,$6)
        `, [
            user_id || null,
            action,
            demande_id || null,
            entity || 'SYSTEM',
            details,
            ip
        ]);

    } catch (err) {
        console.error("AUDIT ERROR:", err.message);
    }
};

module.exports = auditLog;