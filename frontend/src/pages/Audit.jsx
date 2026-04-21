import { useEffect, useState } from "react";
import API from "../services/api";

function Audit() {

  const [logs, setLogs] = useState([]);
  const token = localStorage.getItem("token");

  const fetchLogs = async () => {
    try {
      const res = await API.get("/audit", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getBadgeClass = (action) => {
    if (action.includes("FAILED")) return "rejete";
    if (action.includes("SUCCESS")) return "valide";
    if (action.includes("REJETER")) return "rejete";
    return "attente";
  };

  return (
    <div className="container">

      <div className="card">

        <h3>Audit système</h3>

        <table className="table">

          <thead>
            <tr>
              <th>Date</th>
              <th>Utilisateur</th>
              <th>Action</th>
              <th>Entité</th>
              <th>Détails</th>
              <th>IP</th>
            </tr>
          </thead>

          <tbody>

            {logs.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  Aucun log disponible
                </td>
              </tr>
            )}

            {logs.map(log => (
              <tr key={log.id}>

                <td>
                  {log.created_at
                    ? new Date(log.created_at).toLocaleString()
                    : "-"}
                </td>

                <td>{log.nom || log.utilisateur_id}</td>

                <td>
                  <span className={`badge ${getBadgeClass(log.action)}`}>
                    {log.action}
                  </span>
                </td>

                <td>{log.entity || "-"}</td>

                <td>{log.details}</td>

                <td>{log.ip_address || "-"}</td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Audit;