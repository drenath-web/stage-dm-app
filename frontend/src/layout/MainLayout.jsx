import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "../styles/theme.css";

function MainLayout({ children }) {

  return (
    <div className="layout">

      <Sidebar />

      <div className="main">

        <Navbar />

        <div className="content-wrapper">
          <div className="content">
            {children}
          </div>
        </div>

      </div>

    </div>
  );
}

export default MainLayout;