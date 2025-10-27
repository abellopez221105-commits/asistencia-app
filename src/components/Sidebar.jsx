import React, { useState } from "react";
import { NavLink } from "react-router-dom";

function getRoleLinks() {
  const role = sessionStorage.getItem("role");

  if (role === "director")
    return [
      { to: "/director", label: "Inicio", end: true },
      { to: "/director/grades", label: "Grados" },
      { to: "/director/users", label: "Usuarios" },
      { to: "/director/attendance", label: "Asistencia" },
      { to: "/director/reports", label: "Reportes" },
    ];

  if (role === "administrativo")
    return [
      { to: "/admin", label: "Estudiantes", end: true },
      { to: "/admin/asistencia", label: "Asistencia por Grado" },
      { to: "/admin/reports", label: "Reportes" },
    ];

  // Rol docente
  return [{ to: "/docente", label: "Asistencia", end: true }];
}

export default function Sidebar() {
  const username = sessionStorage.getItem("username") || "Usuario";
  const links = getRoleLinks();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      sessionStorage.clear();
      window.location.href = "/login";
    }, 700);
  };

  return (
    <aside
      className={`sidebar ${isLoggingOut ? "fade-out" : "fade-in"}`}
      style={{
        width: 240,
        background: "var(--color-card)",
        borderRight: "1px solid var(--color-border)",
        padding: 16,
        minHeight: "100vh",
        transition: "opacity 0.7s ease-in-out",
      }}
    >
      {/* Encabezado del sistema */}
      <div style={{ marginBottom: 24 }}>
        <h3
          style={{
            color: "var(--color-primary)",
            marginBottom: 4,
            textAlign: "center",
          }}
        >
          I.E. María Inmaculada
        </h3>
        <div
          style={{
            color: "var(--color-muted)",
            fontSize: 14,
            textAlign: "center",
          }}
        >
          {username}
        </div>
      </div>

      {/* Navegación */}
      <nav style={{ display: "grid", gap: 8 }}>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end || false}
            style={({ isActive }) => ({
              padding: "10px 12px",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: isActive ? "bold" : "normal",
              background: isActive ? "#2563EB" : "transparent",
              color: isActive ? "#fff" : "var(--color-text)",
              transition: "background 0.2s, color 0.2s",
            })}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      {/* Botón Cerrar Sesión */}
      <div style={{ marginTop: 24 }}>
        <button
          className="btn btn-outline"
          onClick={handleLogout}
          style={{
            width: "100%",
            transition: "all 0.3s ease",
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
