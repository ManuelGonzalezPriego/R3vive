import React, { useEffect, useMemo, useState } from "react";
import { UserService } from "../services/userService";
import { RoleService } from "../services/roleService";
import type { UserContextDTO } from "../types/UserContextDTO";

type EditForm = {
  username: string;
  email: string;
  avatar: string;
  password: string;
  roleId: number;
};

const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserContextDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");

  const [editingUser, setEditingUser] = useState<UserContextDTO | null>(null);
  const [saving, setSaving] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  const [rolesLoading, setRolesLoading] = useState(true);
  const [roleIds, setRoleIds] = useState<{ ADMIN?: number; USER?: number }>({});

  const [form, setForm] = useState<EditForm>({
    username: "",
    email: "",
    avatar: "",
    password: "",
    roleId: 0,
  });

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
      setRolesLoading(true);
      const roles: any[] = await RoleService.getAll();
      const admin = roles.find((r) => (r.role ?? r.name) === "ADMIN");
      const user = roles.find((r) => (r.role ?? r.name) === "USER");
      setRoleIds({ ADMIN: admin?.id, USER: user?.id });
    } catch (e) {
      console.error(e);
      setRoleIds({});
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await refreshUsers();
      await loadRoleIds();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const initialsOf = (name?: string) => {
    const base = (name ?? "?").trim();
    if (!base) return "?";
    return base
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("");
  };

  const openEdit = (u: UserContextDTO) => {
    setActionError("");
    setEditingUser(u);
    setForm({
      username: u.username ?? "",
      email: u.email ?? "",
      avatar: u.avatar ?? "",
      password: "",
      roleId: u.role?.id ?? 0,
    });
  };

  const closeEdit = () => {
    setEditingUser(null);
    setActionError("");
    setForm({ username: "", email: "", avatar: "", password: "", roleId: 0 });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setActionError("");

    // Para no perder funcionalidad con tu backend actual:
    if (!form.password.trim()) {
      setActionError("Introduce una nueva contraseña para guardar cambios.");
      return;
    }

    try {
      setSaving(true);

      await UserService.update(editingUser.id, {
        username: form.username,
        email: form.email,
        avatar: form.avatar,
        password: form.password,
        roleId: Number(form.roleId),
      } as any);

      await refreshUsers();
      closeEdit();
    } catch (err) {
      console.error(err);
      setActionError(
        "No se pudo actualizar el usuario (token/permisos o payload)."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteUser = async (u: UserContextDTO) => {
    setActionError("");
    const ok = window.confirm(
      `¿Eliminar a "${u.username}"? Esta acción no se puede deshacer.`
    );
    if (!ok) return;

    try {
      setDeletingId(u.id);
      await UserService.DeleteById(u.id);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    } catch (err) {
      console.error(err);
      setActionError("No se pudo eliminar el usuario (token/permisos).");
    } finally {
      setDeletingId(null);
    }
  };

  if (error) return <p>{error}</p>;

  return (
    <div className="fade-in admin-users-page">
      <div className="admin-users-topbar">
        <div>
          <h2 className="admin-users-title">Usuarios</h2>
          <p className="admin-users-subtitle">Gestor de usuarios (admin)</p>
        </div>

        <button
          className="btn-secondary"
          onClick={refreshUsers}
          disabled={loading}
        >
          <i className="fa-solid fa-arrows-rotate" style={{ marginRight: 8 }} />
          Recargar
        </button>
      </div>

      <div className="admin-users-toolbar">
        <div className="admin-users-search">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, email o rol…"
          />
        </div>

        <div className="admin-users-count">
          <span>{filteredUsers.length}</span> usuarios
        </div>
      </div>

      {actionError && <div className="admin-users-alert">{actionError}</div>}

      {loading ? (
        <div className="admin-users-empty">
          <i
            className="fa-solid fa-spinner fa-spin"
            style={{ marginRight: 8 }}
          />
          Cargando usuarios…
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
                const role = u.role?.role ?? "—";
                const roleClass = role === "ADMIN" ? "admin" : "user";
                const isDeleting = deletingId === u.id;

                return (
                  <tr key={u.id}>
                    <td>
                      {u.avatar ? (
                        <img
                          src={u.avatar}
                          alt={u.username}
                          className="admin-users-avatar"
                        />
                      ) : (
                        <div className="admin-users-avatarFallback">
                          {initialsOf(u.username)}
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
                      <span className={`role-badge ${roleClass}`}>{role}</span>
                    </td>

                    <td className="admin-users-email">{u.email}</td>

                    <td style={{ textAlign: "right" }}>
                      <div className="admin-users-actions">
                        <button
                          className="btn-secondary admin-action-btn admin-action-edit"
                          onClick={() => openEdit(u)}
                          disabled={isDeleting}
                          title="Editar"
                        >
                          <i className="fa-solid fa-pen-to-square" />
                        </button>

                        <button
                          className="btn-confirm admin-action-btn admin-action-delete"
                          onClick={() => deleteUser(u)}
                          disabled={isDeleting}
                          title="Eliminar"
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="admin-users-empty">
                      No hay usuarios que coincidan con la búsqueda.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal editar bonito */}
      {editingUser && (
        <div
          className="modal-overlay admin-users-modalOverlay"
          onClick={closeEdit}
        >
          <div
            className="modal-content admin-users-modal admin-users-modalEnter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-users-modalTop">
              <div className="admin-users-modalTitle">
                <div className="admin-users-modalIcon">
                  <i className="fa-solid fa-user-pen" />
                </div>
                <div>
                  <h3>Editar usuario</h3>
                  <p>Actualiza datos y rol. Guarda para aplicar cambios.</p>
                </div>
              </div>

              <button
                className="btn-secondary admin-users-closeBtn"
                type="button"
                onClick={closeEdit}
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            {actionError && (
              <div className="admin-users-alert">{actionError}</div>
            )}

            <div className="admin-users-modalUser">
              {editingUser.avatar ? (
                <img
                  src={editingUser.avatar}
                  alt={editingUser.username}
                  className="admin-users-modalAvatar"
                />
              ) : (
                <div className="admin-users-modalAvatarFallback">
                  {initialsOf(editingUser.username)}
                </div>
              )}

              <div className="admin-users-modalUserInfo">
                <div className="admin-users-modalUserName">
                  {editingUser.username}
                </div>
                <div className="admin-users-modalUserEmail">
                  {editingUser.email}
                </div>
                <div className="admin-users-modalUserMeta">
                  <span className="admin-users-miniPill">
                    ID: {editingUser.id}
                  </span>
                  <span className="admin-users-miniPill">
                    Rol actual: {editingUser.role?.role ?? "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="admin-users-divider" />

            <form onSubmit={saveEdit} className="admin-users-form">
              <div className="admin-users-grid admin-users-gridPretty">
                <div className="admin-users-field">
                  <label>Nombre</label>
                  <input
                    value={form.username}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, username: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="admin-users-field">
                  <label>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="admin-users-field">
                  <label>Rol</label>
                  <select
                    value={form.roleId}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, roleId: Number(e.target.value) }))
                    }
                    disabled={rolesLoading || (!roleIds.ADMIN && !roleIds.USER)}
                    required
                  >
                    {roleIds.ADMIN && (
                      <option value={roleIds.ADMIN}>ADMIN</option>
                    )}
                    {roleIds.USER && <option value={roleIds.USER}>USER</option>}
                    {!roleIds.ADMIN && !roleIds.USER && (
                      <option value={form.roleId}>Actual</option>
                    )}
                  </select>
                  {rolesLoading && (
                    <div className="admin-users-helper">Cargando roles…</div>
                  )}
                </div>

                <div className="admin-users-field admin-users-full">
                  <label>Avatar (URL)</label>
                  <input
                    value={form.avatar}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, avatar: e.target.value }))
                    }
                    placeholder="https://…"
                  />
                  <div className="admin-users-helper">
                    Opcional. Si está vacío se mostrará el avatar por defecto.
                  </div>
                </div>

                <div className="admin-users-field admin-users-full">
                  <label>Nueva contraseña</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="Obligatoria para guardar (según tu backend)"
                    required
                  />
                  <div className="admin-users-helper">
                    Por seguridad, introduce una nueva contraseña para aplicar
                    cambios.
                  </div>
                </div>
              </div>

              <div className="admin-users-modalActions">
                <button
                  className="btn-cancel admin-users-btnSoft"
                  type="button"
                  onClick={closeEdit}
                  disabled={saving}
                >
                  Cancelar
                </button>
                <button
                  className="btn-primary admin-users-btnGlow"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Guardando…" : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
