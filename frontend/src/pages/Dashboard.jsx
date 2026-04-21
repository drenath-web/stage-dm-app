import { useEffect, useState } from "react";
import API from "../services/api";

function Dashboard() {

  const [stats, setStats] = useState({});
  const [demandes, setDemandes] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchStats();
    fetchDemandes();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/demandes", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats(res.data || {});
    } catch (error) {
      console.error(error);
      setStats({});
    }
  };

  const fetchDemandes = async () => {
    try {
      const res = await API.get("/demandes/liste", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setDemandes(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      setDemandes([]);
    }
  };

  return (

    <div>

      {/* ================= HEADER ================= */}
      <h2 style={{ marginBottom: "25px", fontWeight: "600" }}>
        Tableau de bord
      </h2>

      {/* ================= STATS ================= */}
      <div className="cards">

        <div className="stat-card total">
          <span>Total des demandes</span>
          <h2>{stats.total || 0}</h2>
        </div>

        <div className="stat-card attente">
          <span>En attente</span>
          <h2>{stats.en_attente || 0}</h2>
        </div>

        <div className="stat-card valide">
          <span>Validées</span>
          <h2>{stats.validees || 0}</h2>
        </div>

        {/* 🔥 FIX ICI : rejet → rejete */}
        <div className="stat-card rejete">
          <span>Rejetées</span>
          <h2>{stats.rejetees || 0}</h2>
        </div>

      </div>

      {/* ================= TABLE ================= */}
      <div className="card">

        <h3 style={{ marginBottom: "20px" }}>
          Dernières demandes
        </h3>

        <table className="table">

          <thead>
            <tr>
              <th>Numéro</th>
              <th>Site</th>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Statut</th>
            </tr>
          </thead>

          <tbody>

            {demandes.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>
                  Aucune donnée disponible
                </td>
              </tr>
            )}

            {demandes.slice(0, 5).map(d => (
              <tr key={d.id}>

                <td>{d.numero_dm}</td>
                <td>{d.site}</td>
                <td>{d.nom_produit}</td>
                <td>{d.quantite}</td>

                <td>
                  <span className={`badge ${
                    d.statut?.includes("EN_ATTENTE") ? "attente" :
                    d.statut === "APPROUVEE" ? "valide" :
                    "rejete"
                  }`}>
                    {d.statut?.replaceAll("_", " ")}
                  </span>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>

  );
}

export default Dashboard;