import React, { useEffect, useMemo, useState } from "react";
import { UserService } from "../services/userService";
import { RoleService } from "../services/roleService";
import type { UserContextDTO } from "../types/UserContextDTO";
import "../styles/AdminUsers.css";
import { UserEditForm } from "../components/user/UserEditForm";
import PageTitle from "../components/ui/PageTitle";
import "../styles/GlobalStyles.css";
import ConfirmModal from "../components/ui/ConfirmModal";

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserContextDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [userToDelete, setUserToDelete] = useState<UserContextDTO | null>(null);

  // Control del modal
  const [editingUser, setEditingUser] = useState<UserContextDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  // Roles
  const [roleIds, setRoleIds] = useState<{ ADMIN?: number; USER?: number }>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // --- Carga Inicial ---
  const refreshUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await UserService.getAllContext();
      setUsers(data);
    } catch {
      setError("No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  };

  const loadRoleIds = async () => {
    try {
      const roles: any[] = await RoleService.getAll();
      const admin = roles.find((r) => (r.role ?? r.name) === "ADMIN");
      const user = roles.find((r) => (r.role ?? r.name) === "USER");
      setRoleIds({ ADMIN: admin?.id, USER: user?.id });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshUsers();
    loadRoleIds();
  }, []);

  // --- Filtrado ---
  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const username = (u.username ?? "").toLowerCase();
      const email = (u.email ?? "").toLowerCase();
      const role = (u.role?.role ?? "").toLowerCase();
      return username.includes(q) || email.includes(q) || role.includes(q);
    });
  }, [users, query]);

  // --- Handlers ---
  const handleUpdateUser = async (formData: any) => {
    if (!editingUser) return;
    setActionError("");
    setSaving(true);

    try {
      await UserService.update(editingUser.id, {
        username: formData.username,
        email: formData.email,
        avatar: formData.avatar,
        password: formData.password,
        roleId: Number(formData.roleId),
      });

      await refreshUsers();
      setEditingUser(null); // Cierra el modal al terminar con éxito
    } catch (err) {
      console.error(err);
      setActionError("Error al actualizar. Revisa los permisos o datos.");
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (u: UserContextDTO) => {
    setActionError("");
    if (!window.confirm(`¿Eliminar a "${u.username}"? Irreversible.`)) return;

    try {
      setDeletingId(u.id);
      await UserService.DeleteById(u.id);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    } catch (err) {
      setActionError("No se pudo eliminar el usuario.");
    } finally {
      setDeletingId(null);
    }
  };

  // Helper visual para la tabla
  const getInitials = (name?: string) =>
    name ? name.slice(0, 2).toUpperCase() : "??";

  if (error) return <p>{error}</p>;

  return (
    <div className="fade-in admin-users-page">
      {/* Toolbar superior: Recargar + Buscador + contador */}
      <div className="admin-users-toolbar">
        <button
          type="button"
          className="admin-users-btn admin-users-btn--green"
          onClick={refreshUsers}
          disabled={loading}
        >
          <i className="fa-solid fa-arrows-rotate" aria-hidden="true" />
          Recargar
        </button>

        <div className="admin-users-search">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar..."
          />
        </div>

        <div className="admin-users-count">
          <span>{filteredUsers.length}</span> usuarios
        </div>
      </div>

      {actionError && <div className="admin-users-alert">{actionError}</div>}

      {/* Tabla de Usuarios */}
      {loading ? (
        <div className="admin-users-empty">
          <i className="fa-solid fa-spinner fa-spin" /> Cargando...
        </div>
      ) : (
        <div className="admin-users-tableWrap">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th style={{ width: 64 }}>Avatar</th>
                <th>Nombre</th>
                <th style={{ width: 140 }}>Role</th>
                <th>Email</th>
                <th style={{ width: 140, textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isDeleting = deletingId === u.id;
                return (
                  <tr key={u.id}>
                    <td>
                      {u.avatar ? (
                        <img
                          src={u.avatar}
                          alt="avatar"
                          className="admin-users-avatar"
                        />
                      ) : (
                        <div className="admin-users-avatarFallback">
                          {getInitials(u.username)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="admin-users-nameCell">
                        <div className="admin-users-name">{u.username}</div>
                        <div className="admin-users-id">ID: {u.id}</div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`role-badge ${
                          u.role?.role === "ADMIN" ? "admin" : "user"
                        }`}
                      >
                        {u.role?.role ?? "—"}
                      </span>
                    </td>
                    <td className="admin-users-email">{u.email}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="admin-users-actions">
                        <button
                          type="button"
                          className="btn-secondary admin-action-btn admin-action-edit"
                          onClick={() => {
                            setActionError("");
                            setEditingUser(u);
                          }}
                          disabled={isDeleting}
                        >
                          <i className="fa-solid fa-pen-to-square" />
                        </button>
                        <button
                          type="button"
                          className="btn-confirm admin-action-btn admin-action-delete"
                          onClick={() => setUserToDelete(u)}
                          disabled={isDeleting}
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL */}
      {editingUser && (
        <div
          className="modal-overlay admin-users-modalOverlay"
          onClick={() => setEditingUser(null)}
        >
          <div
            className="modal-content admin-users-modal admin-users-modalEnter"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera del modal */}
            <div className="admin-users-modalTop">
              <div className="admin-users-modalTitle">
                <div className="admin-users-modalIcon">
                  <i className="fa-solid fa-user-pen" />
                </div>
                <div>
                  <h3>Editar usuario</h3>
                </div>
              </div>
              <ConfirmModal
                open={!!userToDelete}
                title={`¿Eliminar a "${userToDelete?.username}"?`}
                description="Acción irreversible."
                confirmText="Sí, eliminar"
                cancelText="Cancelar"
                loading={deletingId != null}
                onCancel={() => setUserToDelete(null)}
                onConfirm={async () => {
                  if (!userToDelete) return;
                  try {
                    setDeletingId(userToDelete.id);
                    await UserService.DeleteById(userToDelete.id);
                    setUsers((prev) =>
                      prev.filter((x) => x.id !== userToDelete.id)
                    );
                  } catch {
                    setActionError("No se pudo eliminar el usuario.");
                  } finally {
                    setDeletingId(null);
                    setUserToDelete(null);
                  }
                }}
              />

              {/* ✅ Botón salir con estilo verde API */}
              <button
                type="button"
                className="admin-users-btn admin-users-btn--greenOutline admin-users-btn--icon"
                onClick={() => setEditingUser(null)}
                aria-label="Salir"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>

            {/* Form */}
            <UserEditForm
              user={editingUser}
              roleIds={roleIds}
              isLoading={saving}
              onSave={handleUpdateUser}
              onCancel={() => setEditingUser(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
