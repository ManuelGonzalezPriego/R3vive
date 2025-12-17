import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthService } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import userFallback from "../../assets/user.svg";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const { user, username, logout } = useAuth();

  const navItems = [
    { name: "Mi Armario", path: "/profile/wardrobe" },
    { name: "Mis Outfits", path: "/profile/saved" },
    { name: "Mis Posts", path: "/profile/posts" },
  ]; // ✅ Favoritos eliminado

  const displayName = user?.username ?? username ?? "Usuario";
  const avatarSrc = user?.avatar ? user.avatar : userFallback;

  const handleLogout = async () => {
    logout(); // limpia estado
    await AuthService.logOut(); // borra cookie + redirect /
  };

  return (
    <>
      <div className="sidebar">
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            margin: "0 auto 10px",
            overflow: "hidden",
            background: "#dfe6e9",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={avatarSrc}
            alt="Avatar"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <h3>{displayName}</h3>

        <ul>
          {navItems.map((item) => (
            <li
              key={item.name}
              onClick={() => navigate(item.path)}
              className={location.pathname === item.path ? "active" : ""}
            >
              {item.name}
            </li>
          ))}

          <li
            style={{ color: "#ff7675", cursor: "pointer" }}
            onClick={() => setShowLogoutConfirm(true)}
          >
            Cerrar Sesión
          </li>
        </ul>
      </div>

      {showLogoutConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>¿Seguro que quiere cerrar sesión?</h4>
            <div className="modal-actions">
              <button className="btn-confirm" onClick={handleLogout}>
                Sí, estoy seguro
              </button>
              <button
                className="btn-cancel"
                onClick={() => setShowLogoutConfirm(false)}
              >
                No, quiero seguir
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
