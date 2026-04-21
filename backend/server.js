require("dotenv").config();

const express = require('express');
const cors = require('cors');
const adminRoutes = require('./routes/admin.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   ROUTES
========================= */
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/demandes', require('./routes/demandes.routes'));
app.use('/api/produits', require('./routes/produits.routes'));
app.use('/api/audit', require('./routes/audit.routes'));
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

/* =========================
   TEST SERVEUR
========================= */
app.get('/', (req, res) => {
    res.send('API fonctionne 🚀');
});

/* =========================
   LANCEMENT SERVEUR
========================= */
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Serveur lancé sur le port ${PORT}`);
});