import React, { useState } from "react";
import { useLocation } from "react-router-dom"; // 1. Importamos el hook
import "../../styles/AdminUsers.css"; 

interface UserEditFormProps {
  user: any;
  roleIds?: { ADMIN?: number; USER?: number };
  isLoading: boolean;
  onSave: (formData: any) => void;
  onCancel: () => void;
}

export const UserEditForm: React.FC<UserEditFormProps> = ({
  user,
  roleIds,
  isLoading,
  onSave,
  onCancel,
}) => {
  const location = useLocation(); // 2. Obtenemos la ubicación actual
  
  // 3. Verificamos si estamos en la ruta de admin
  const showRoleField = location.pathname.includes("/admin/users");

  const [formData, setFormData] = useState({
    username: user.username || "",
    email: user.email || "",
    avatar: user.avatar || "",
    roleId: user.role?.id || 0,
    password: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const initialsOf = (name: string) =>
    name ? name.substring(0, 2).toUpperCase() : "??";

  return (
    <>
      <div className="admin-users-modalUser">
        {formData.avatar ? (
          <img
            src={formData.avatar}
            alt={formData.username}
            className="admin-users-modalAvatar"
          />
        ) : (
          <div className="admin-users-modalAvatarFallback">
            {initialsOf(formData.username)}
          </div>
        )}

        <div className="admin-users-modalUserInfo">
          <div className="admin-users-modalUserName">{formData.username}</div>
          <div className="admin-users-modalUserEmail">{formData.email}</div>
          <div className="admin-users-modalUserMeta">
            <span className="admin-users-miniPill">ID: {user.id}</span>
          </div>
        </div>
      </div>

      <div className="admin-users-divider" />

      <form onSubmit={handleSubmit} className="admin-users-form">
        <div className="admin-users-grid admin-users-gridPretty">
          
          {/* Username */}
          <div className="admin-users-field">
            <label>Nombre</label>
            <input
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>

          {/* Email */}
          <div className="admin-users-field">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          {/* 4. Condicional: Solo mostramos el select de Rol si showRoleField es true */}
          {showRoleField && (
            <div className="admin-users-field">
              <label>Rol</label>
              <select
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: Number(e.target.value) })}
                required
              >
                {roleIds?.ADMIN && <option value={roleIds.ADMIN}>ADMIN</option>}
                {roleIds?.USER && <option value={roleIds.USER}>USER</option>}
                {!roleIds?.ADMIN && !roleIds?.USER && (
                  <option value={formData.roleId}>Actual ({formData.roleId})</option>
                )}
              </select>
            </div>
          )}

          {/* Avatar URL */}
          <div className="admin-users-field admin-users-full">
            <label>Avatar (URL)</label>
            <input
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              placeholder="https://..."
            />
          </div>

          {/* Password */}
          <div className="admin-users-field admin-users-full">
            <label>Nueva contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Deja vacío para no cambiarla"
            />
            <div className="admin-users-helper">
              Por seguridad, introduce una nueva contraseña para aplicar cambios.
            </div>
          </div>
        </div>

        <div className="admin-users-modalActions">
          <button
            className="btn-primary admin-users-btnGlow"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Guardando..." : "Guardar cambios"}
          </button>
           <button
            className="btn-secondary"
            type="button"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancelar
          </button>
        </div>
      </form>
    </>
  );
};