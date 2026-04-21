import { useEffect, useState } from "react";
import API from "../services/api";

function Demandes() {

  const [demandes, setDemandes] = useState([]);
  const [produits, setProduits] = useState([]);

  const [produitId, setProduitId] = useState("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState("kg");
  const [justification, setJustification] = useState("");
  const [site, setSite] = useState("");

  const token = localStorage.getItem("token");

  /* ================= FETCH ================= */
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

  const fetchProduits = async () => {
    try {
      const res = await API.get("/produits");
      setProduits(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      setProduits([]);
    }
  };

  useEffect(() => {
    fetchDemandes();
    fetchProduits();
  }, []);

  /* ================= PDF ================= */
  const handleDownloadPDF = async (id) => {
    try {

      const res = await API.get(`/demandes/${id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `demande_${id}.pdf`);

      document.body.appendChild(link);
      link.click();

    } catch (error) {
      console.error(error);
      alert("Erreur téléchargement PDF");
    }
  };

  /* ================= CREATE ================= */
  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!produitId || !quantite || !site) {
      alert("Tous les champs sont obligatoires !");
      return;
    }

    try {

      await API.post(
        "/demandes",
        { produit_id: produitId, quantite, unite, justification, site },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProduitId("");
      setQuantite("");
      setUnite("kg");
      setJustification("");
      setSite("");

      fetchDemandes();

    } catch (error) {
      console.error(error);
      alert("Erreur lors de la création");
    }
  };

  return (
    <div className="container">

      {/* ================= FORM ================= */}
      <div className="card">

        <h3 style={{ marginBottom: "15px" }}>
          📦 Nouvelle demande
        </h3>

        <form onSubmit={handleSubmit} className="form">

          <div className="row">

            <select value={produitId} onChange={e => setProduitId(e.target.value)}>
              <option value="">Produit</option>
              {produits.map(p => (
                <option key={p.id} value={p.id}>{p.nom_produit}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Quantité"
              value={quantite}
              onChange={e => setQuantite(e.target.value)}
            />

            <select value={unite} onChange={e => setUnite(e.target.value)}>
              <option value="kg">kg</option>
              <option value="tonne">tonne</option>
              <option value="litre">litre</option>
            </select>

          </div>

          <div className="row">

            <select value={site} onChange={e => setSite(e.target.value)}>
              <option value="">Direction</option>
              <option value="DAPIER">DAPIER</option>
              <option value="DPTG">DPTG</option>
              <option value="DAPH">DAPH</option>
            </select>

          </div>

          <textarea
            placeholder="Justification"
            value={justification}
            onChange={e => setJustification(e.target.value)}
          />

          <button type="submit">Créer la demande</button>

        </form>

      </div>

      {/* ================= TABLE ================= */}
      <div className="card">

        <h3 style={{ marginBottom: "15px" }}>
          📋 Liste des demandes
        </h3>

        <table className="table">

          <thead>
            <tr>
              <th>Numéro</th>
              <th>Date</th>
              <th>Site</th>
              <th>Produit</th>
              <th>Quantité</th>
              <th>Statut</th>
              <th>Motif rejet</th>
              <th>PDF</th>
            </tr>
          </thead>

          <tbody>

            {demandes.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  Aucune demande
                </td>
              </tr>
            )}

            {demandes.map(d => (
              <tr key={d.id}>

                <td>{d.numero_dm}</td>

                <td>
                  {d.created_at
                    ? new Date(d.created_at).toLocaleDateString()
                    : "-"}
                </td>

                <td>{d.site}</td>

                <td>{d.nom_produit}</td>

                <td>{d.quantite} {d.unite}</td>

                <td>
                  <span className={`badge ${
                    d.statut?.includes("EN_ATTENTE") ? "attente" :
                    d.statut === "APPROUVEE" ? "valide" :
                    "rejete"
                  }`}>
                    {d.statut?.replaceAll("_", " ")}
                  </span>
                </td>

                <td>
                  {d.statut === "REJETEE" ? d.motif_rejet : "-"}
                </td>

                <td>
                  <button
                    className="btn-pdf"
                    onClick={() => handleDownloadPDF(d.id)}
                  >
                    📄 PDF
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

export default Demandes;