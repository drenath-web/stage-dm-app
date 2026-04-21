import logo from "../assets/logo-eneo.svg";
import "../styles/theme.css";

function Navbar() {

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (

    <div className="header">

      <div className="header-left">
        <img src={logo} alt="Eneo" className="logo" />
        <div className="header-text">
          <span className="title">Gestion des demandes</span>
          <small className="subtitle">Plateforme interne</small>
        </div>
      </div>

      <div className="header-right">
        <button onClick={logout} className="btn-logout">
          Déconnexion
        </button>
      </div>

    </div>

  );

}

export default Navbar;