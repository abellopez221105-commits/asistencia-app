import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { setAuthToken } from "../services/api";

export default function Login() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!user || !pass) {
      alert("Complete usuario y contraseña");
      return;
    }

    try {
      const res = await API.post("/auth/login", { username: user, password: pass });
      const { token, user: u } = res.data;
      setAuthToken(token);
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("username", u.username);
      sessionStorage.setItem("role", u.role);
      sessionStorage.setItem("name", u.name);

      if (u.role === "director") navigate("/director");
      else if (u.role === "administrativo") navigate("/admin");
      else if (u.role === "docente") navigate("/docente");
    } catch (err) {
      alert(err?.response?.data?.error || "Error autenticando");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)",
        padding: 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          background: "white",
          borderRadius: 16,
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
          padding: "30px 32px",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            color: "#2563eb",
            marginBottom: 20,
            fontSize: "1.6rem",
            fontWeight: "bold",
          }}
        >
          I.E. María Inmaculada
        </h1>

        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <div style={{ textAlign: "left" }}>
            <label style={{ fontWeight: 600 }}>Usuario</label>
            <input
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="Ingrese su usuario"
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                marginTop: 4,
                outline: "none",
                transition: "border 0.2s",
              }}
              onFocus={(e) => (e.target.style.border = "1px solid #2563eb")}
              onBlur={(e) => (e.target.style.border = "1px solid #d1d5db")}
            />
          </div>

          <div style={{ textAlign: "left" }}>
            <label style={{ fontWeight: 600 }}>Contraseña</label>
            <input
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              type="password"
              placeholder="Ingrese su contraseña"
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                marginTop: 4,
                outline: "none",
                transition: "border 0.2s",
              }}
              onFocus={(e) => (e.target.style.border = "1px solid #2563eb")}
              onBlur={(e) => (e.target.style.border = "1px solid #d1d5db")}
            />
          </div>

          <button
            type="submit"
            style={{
              marginTop: 10,
              padding: "10px 0",
              background: "#2563eb",
              color: "white",
              fontWeight: 600,
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              transition: "background 0.2s, transform 0.2s",
            }}
            onMouseOver={(e) => (e.target.style.background = "#1e40af")}
            onMouseOut={(e) => (e.target.style.background = "#2563eb")}
            onMouseDown={(e) => (e.target.style.transform = "scale(0.98)")}
            onMouseUp={(e) => (e.target.style.transform = "scale(1)")}
          >
            Iniciar sesión
          </button>
        </form>

        <p
          style={{
            color: "#6b7280",
            fontSize: 14,
            marginTop: 20,
          }}
        >
          Usuarios demo: <strong>director / admin / docente</strong>
          <br />
          Contraseñas: <strong>admin123 / doc123</strong>
        </p>
      </div>
    </div>
  );
}
