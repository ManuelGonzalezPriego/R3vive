import React, { useEffect, useState } from "react";
import { UserService } from "../services/userService";
import type { UserContextDTO } from "../types/UserContextDTO";

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserContextDTO[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await UserService.getAllContext();
        setUsers(data);
      } catch (e) {
        setError("No se pudieron cargar los usuarios.");
      }
    })();
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <div className="fade-in">
      <h2>Usuarios registrados</h2>

      {users.map((u) => (
        <div
          key={u.id}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <img
            src={u.avatar}
            alt={u.username}
            width={48}
            height={48}
            style={{ borderRadius: "50%", objectFit: "cover" }}
          />
          <div>
            <div>
              <strong>{u.username}</strong>
            </div>
            <div>{u.email}</div>
            <div>Rol: {u.role?.role}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminUsersPage;