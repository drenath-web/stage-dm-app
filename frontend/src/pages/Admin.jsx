import { useEffect, useState } from "react";
import API from "../services/api";

function Admin() {

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState({});

  const token = localStorage.getItem("token");

  const fetchData = async () => {

    const usersRes = await API.get("/admin/users", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const rolesRes = await API.get("/admin/roles", {
      headers: { Authorization: `Bearer ${token}` }
    });

    setUsers(usersRes.data);
    setRoles(rolesRes.data);

    // Pré-remplissage des rôles
    const initial = {};
    usersRes.data.forEach(u => {
      initial[u.id] = u.role_ids || [];
    });

    setSelectedRoles(initial);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleRole = (userId, roleId) => {

    const current = selectedRoles[userId] || [];

    if (current.includes(roleId)) {
      setSelectedRoles({
        ...selectedRoles,
        [userId]: current.filter(r => r !== roleId)
      });
    } else {
      setSelectedRoles({
        ...selectedRoles,
        [userId]: [...current, roleId]
      });
    }
  };

  const saveRoles = async (userId) => {

    await API.post(
      `/admin/users/${userId}/roles`,
      { roles: selectedRoles[userId] },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    alert("Rôles mis à jour");
    fetchData();
  };

  return (
    <div className="container">

      <h2>Administration</h2>

      <div className="card">

        <table className="table">

          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Site</th>
              <th>Rôles</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {users.map(user => (

              <tr key={user.id}>

                <td>{user.nom}</td>
                <td>{user.email}</td>
                <td>{user.site}</td>

                <td>

                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}>

                    {roles.map(role => {

                      const active = selectedRoles[user.id]?.includes(role.id);

                      return (
                        <div
                          key={role.id}
                          onClick={() => toggleRole(user.id, role.id)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: "20px",
                            cursor: "pointer",
                            background: active ? "#1B75BB" : "#eee",
                            color: active ? "white" : "#333",
                            fontSize: "12px"
                          }}
                        >
                          {role.nom}
                        </div>
                      );
                    })}

                  </div>

                </td>

                <td>
                  <button onClick={() => saveRoles(user.id)}>
                    Sauvegarder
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

export default Admin;