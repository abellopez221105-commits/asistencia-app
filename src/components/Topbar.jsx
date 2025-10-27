import React from "react";

export default function Topbar() {
  const role = sessionStorage.getItem("role") || "—";
  return (
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid var(--color-border)", background: "transparent" }}>
      <div>
        <strong style={{ fontSize: 18 }}>Panel</strong>
        <span style={{ marginLeft: 8, color: "var(--color-muted)" }}>{role}</span>
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ color: "var(--color-muted)" }}>Estado: <span style={{ color: "var(--success)" }}>En línea</span></div>
      </div>
    </header>
  );
}
