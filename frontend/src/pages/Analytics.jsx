import { useEffect, useState } from "react";
import API from "../services/api";

function Analytics() {

  const [stats, setStats] = useState({});
  const [details, setDetails] = useState([]);
  const [date, setDate] = useState("");

  const token = localStorage.getItem("token");

  const fetchData = async () => {

    const params = date ? { start: date, end: date } : {};

    try {

      const statsRes = await API.get("/analytics/stats", {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      const detailsRes = await API.get("/analytics/details", {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats(statsRes.data);
      setDetails(detailsRes.data);

    } catch (error) {
      console.error(error);
      setStats({});
      setDetails([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="container">

      <h2>Analytics avancé</h2>

      {/* FILTRE UNIQUE */}
      <div className="card">

        <div className="row">

          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />

          <button onClick={fetchData}>
            Filtrer
          </button>

          <button
            onClick={() => {
              setDate("");
              fetchData();
            }}
            style={{ background: "#7f8c8d" }}
          >
            Reset
          </button>

        </div>

      </div>

      {/* KPI */}
      <div className="cards">

        <div className="stat-card total">
          <span>Total</span>
          <h2>{stats.total || 0}</h2>
        </div>

        <div className="stat-card valide">
          <span>Validées</span>
          <h2>{stats.validees || 0}</h2>
        </div>

        <div className="stat-card rejete">
          <span>Rejetées</span>
          <h2>{stats.rejetees || 0}</h2>
        </div>

        <div className="stat-card attente">
          <span>En attente</span>
          <h2>{stats.en_attente || 0}</h2>
        </div>

        <div className="stat-card" style={{ background: "#8e44ad" }}>
          <span>Taux validation</span>
          <h2>{stats.taux_validation || 0}%</h2>
        </div>

      </div>

      {/* DETAILS */}
      <div className="card">

        <h3>Détails des demandes</h3>

        <table className="table">

          <thead>
            <tr>
              <th>Numéro</th>
              <th>Demandeur</th>
              <th>Site</th>
              <th>Qté</th>
              <th>Statut</th>
              <th>Validateur</th>
              <th>Date validation</th>
            </tr>
          </thead>

          <tbody>

            {details.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  Aucune donnée
                </td>
              </tr>
            )}

            {details.map((d, i) => (

              <tr key={i}>

                <td>{d.numero_dm}</td>
                <td>{d.demandeur}</td>
                <td>{d.site}</td>
                <td>{d.quantite} {d.unite}</td>

                <td>
                  <span className="badge attente">
                    {d.statut}
                  </span>
                </td>

                <td>{d.validateur || "-"}</td>

                <td>
                  {d.date_action
                    ? new Date(d.date_action).toLocaleString()
                    : "-"}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Analytics;