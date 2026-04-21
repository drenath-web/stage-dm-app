import { useState } from "react";
import API from "../services/api";
import "../styles/theme.css";
import logo from "../assets/logo-eneo.svg";

function Login() {

  const [email, setEmail] = useState("");
  const [mot_de_passe, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {

    e.preventDefault();
    setError("");

    try {

      const res = await API.post("/auth/login", {
        email,
        mot_de_passe
      });

      localStorage.setItem("token", res.data.token);

      window.location.href = "/dashboard";

    } catch (err) {

      setError(
        err.response?.data?.error || "Erreur serveur"
      );
    }
  };

  return (

    <div className="login-page">

      <div className="login-box">

        <img src={logo} alt="Eneo" className="login-logo" />

        <h2 className="login-title">Connexion</h2>

        <form onSubmit={handleLogin} className="login-form">

          <input
            type="email"
            placeholder="Email professionnel"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-input"
            required
          />

          <input
            type="password"
            placeholder="Mot de passe"
            value={mot_de_passe}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            required
          />

          {error && (
            <p className="error-msg">{error}</p>
          )}

          <button type="submit" className="btn-login">
            Se connecter
          </button>

        </form>

        <p className="login-info">
          Accès réservé au personnel autorisé
        </p>

      </div>

    </div>

  );
}

export default Login;