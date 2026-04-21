const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;

        /* =========================
           VERIFICATION HEADER
        ========================= */
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Token manquant ou invalide" });
        }

        const token = authHeader.split(" ")[1];

        /* =========================
           VERIFICATION TOKEN
        ========================= */
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded || !decoded.id) {
            return res.status(401).json({ error: "Token invalide" });
        }

        /* =========================
           NORMALISATION ROLES
        ========================= */
        let roles = decoded.roles || [];

        if (typeof roles === "string") {
            roles = [roles];
        }

        roles = roles.map(r => r.trim().toLowerCase());

        /* =========================
           USER ATTACH
        ========================= */
        req.user = {
            id: decoded.id,
            roles: roles
        };

        next();

    } catch (error) {

        console.error("❌ ERREUR AUTH :", error.message);

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Token expiré" });
        }

        return res.status(401).json({ error: "Token invalide" });
    }

};