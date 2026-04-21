import { useEffect, useState } from "react";
import API from "../services/api";

function Validation() {

  const [demandes, setDemandes] = useState([]);
  const [motifs, setMotifs] = useState({});
  const token = localStorage.getItem("token");

  const fetchDemandes = async () => {
    try {
      const res = await API.get("/demandes/liste", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDemandes(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDemandes();
  }, []);

  const handleDecision = async (id, decision) => {

    if (decision === "rejeter" && !motifs[id]) {
      alert("Motif obligatoire !");
      return;
    }

    try {

      await API.post(
        `/demandes/${id}/decision`,
        { decision, motif_rejet: motifs[id] },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchDemandes();

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="container">

      <div className="card">

        <h3>Validation des demandes</h3>

        <table className="table">

          <thead>
            <tr>
              <th>Numéro</th>
              <th>Site</th>
              <th>Produit</th>
              <th>Qté</th>
              <th>Statut</th>
              <th>Motif</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {demandes.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  Aucune demande
                </td>
              </tr>
            )}

            {demandes.map(d => (
              <tr key={d.id}>

                <td>{d.numero_dm}</td>
                <td>{d.site}</td>
                <td>{d.nom_produit}</td>
                <td>{d.quantite}</td>

                <td>
                  <span className="badge attente">
                    {d.statut.replaceAll("_", " ")}
                  </span>
                </td>

                <td>
                  <textarea
                    value={motifs[d.id] || ""}
                    onChange={e =>
                      setMotifs({ ...motifs, [d.id]: e.target.value })
                    }
                  />
                </td>

                <td>
                  <button
                    className="btn-valider"
                    onClick={() => handleDecision(d.id, "valider")}
                  >
                    ✔
                  </button>

                  <button
                    className="btn-rejeter"
                    onClick={() => handleDecision(d.id, "rejeter")}
                  >
                    ✖
                  </button>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Validation;