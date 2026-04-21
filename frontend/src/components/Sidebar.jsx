import { NavLink } from "react-router-dom";
import "../styles/theme.css";
import { getUserRoles } from "../utils/auth";

function Sidebar(){

  const roles = getUserRoles();

  return(

    <div className="sidebar">

      <div className="sidebar-header">
        <h3>Gestion DM</h3>
      </div>

      <nav className="menu">

        <NavLink to="/dashboard" className="menu-item">
          <span className="menu-icon">📊</span>
          Dashboard
        </NavLink>

        <NavLink to="/demandes" className="menu-item">
          <span className="menu-icon">📦</span>
          Demandes
        </NavLink>

        <NavLink to="/analytics" className="menu-item">
          <span className="menu-icon">📈</span> 
          Stats App
        </NavLink>

        {(roles.includes("responsable") ||
          roles.includes("directeur") ||
          roles.includes("directeur_unite") ||
          roles.includes("admin")) && (

          <NavLink to="/validation" className="menu-item">
            <span className="menu-icon">✔</span>
            Validation
          </NavLink>

        )}

        {roles.includes("admin") && (
          <NavLink to="/audit" className="menu-item">
            <span className="menu-icon">📜</span>
            Audit
          </NavLink>
        )}

        {roles.includes("admin") && (
          <NavLink to="/admin" className="menu-item">
            <span className="menu-icon">🛠️</span>
            Tableau Admin
          </NavLink>
        )}

      </nav>

    </div>

  );

}

export default Sidebar;