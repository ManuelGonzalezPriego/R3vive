import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthService } from "../../services/authService";
import { UserService } from "../../services/userService";
import { useAuth } from "../../context/AuthContext";
import userFallback from "../../assets/user.svg";
import { UserEditForm } from "../user/UserEditForm";
import { useToast } from "../../context/ToastContext";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ 1. Extraemos 'updateUser' del contexto
  const { user, username, logout, updateUser } = useAuth();
  const { push } = useToast();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const navItems = [
    { name: "Mi Armario", path: "/profile/wardrobe" },
    { name: "Mis Outfits", path: "/profile/saved" },
    { name: "Mis Posts", path: "/profile/posts" },
  ];

  const displayName = user?.username ?? username ?? "Usuario";
  const avatarSrc = user?.avatar ? user.avatar : userFallback;

  const handleLogout = async () => {
    logout();
    await AuthService.logOut();
  };

  // Función para guardar los cambios del perfil
  const handleUpdateProfile = async (formData: any) => {
    if (!user?.id) return;
    setSaving(true);
    try {
      // 1. Llamada a la API (Base de datos)
      await UserService.update(user.id, {
        username: formData.username,
        email: formData.email,
        avatar: formData.avatar,
        password: formData.password,
        roleId: user.role?.id,
      });

      // ✅ 2. Actualizamos el estado global (Memoria del navegador)
      // Esto hace que la foto y el nombre cambien al instante sin recargar
      updateUser({
        username: formData.username,
        email: formData.email,
        avatar: formData.avatar,
        // No pasamos password al contexto por seguridad, no es necesario visualmente
      });

      // 3. Cerramos el modal
      setIsEditing(false);
    } catch (error) {
      console.error("Error actualizando perfil:", error);
      push({ type: "error", message: "Error al actualizar el perfil." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="sidebar">
        {/* FOTO DE PERFIL + BOTÓN EDITAR */}
        <div
          style={{
            position: "relative",
            display: "inline-block",
            width: "100px",
            height: "100px",
            marginBottom: "1rem",
          }}
        >
          <img
            src={avatarSrc}
            alt="Avatar"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: "50%",
            }}
          />

          <button
            onClick={() => setIsEditing(true)}
            style={{
              position: "absolute",
              bottom: "0",
              right: "0",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              border: "none",
              backgroundColor: "#00B894",
              color: "white",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
              transition: "transform 0.2s",
            }}
            title="Editar perfil"
            onMouseOver={(e) =>
              (e.currentTarget.style.transform = "scale(1.1)")
            }
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            <i className="fa-solid fa-pencil" style={{ fontSize: "14px" }} />
          </button>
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

      {/* --- MODAL DE LOGOUT --- */}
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

      {/* --- MODAL DE EDITAR PERFIL --- */}
      {isEditing && user && (
        <div
          className="modal-overlay admin-users-modalOverlay"
          onClick={() => setIsEditing(false)}
        >
          <div
            className="modal-content admin-users-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-users-modalTop">
              <h3>Editar mi perfil</h3>
              <button
                className="btn-secondary admin-users-closeBtn"
                onClick={() => setIsEditing(false)}
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <UserEditForm
              user={user}
              isLoading={saving}
              onSave={handleUpdateProfile}
              onCancel={() => setIsEditing(false)}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
