import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ children }) {
  const [fechaPeru, setFechaPeru] = useState("Cargando...");

  useEffect(() => {
    let intervalo;

    const actualizarHoraPeru = (fecha) => {
      const opcionesFecha = {
        timeZone: "America/Lima",
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      };
      const opcionesHora = {
        timeZone: "America/Lima",
        hour: "2-digit",
        minute: "2-digit",
      };
      const fechaFormateada = fecha.toLocaleDateString("es-PE", opcionesFecha);
      const horaFormateada = fecha.toLocaleTimeString("es-PE", opcionesHora);
      setFechaPeru(`${fechaFormateada} — ${horaFormateada}`);
    };

    const obtenerFechaPeru = async () => {
      try {
        const res = await fetch("https://worldtimeapi.org/api/timezone/America/Lima");
        if (!res.ok) throw new Error("Error al obtener hora");
        const data = await res.json();

        const fecha = new Date(data.datetime);
        actualizarHoraPeru(fecha);

        //Actualizar cada minuto
        let offset = fecha.getTime() - Date.now();
        intervalo = setInterval(() => {
          const ahora = new Date(Date.now() + offset);
          actualizarHoraPeru(ahora);
        }, 60000);
      } catch (error) {
        console.warn("No se pudo obtener hora de internet, usando hora local.");
        intervalo = setInterval(() => {
          const ahora = new Date();
          actualizarHoraPeru(ahora);
        }, 60000);
      }
    };

    obtenerFechaPeru();

    //Limpieza del intervalo
    return () => clearInterval(intervalo);
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-bg)" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Topbar />
        <div
          style={{
            background: "#f8f9fa",
            padding: "8px 16px",
            fontSize: "15px",
            color: "#444",
            borderBottom: "1px solid #ddd",
          }}
        >
          🕒 {fechaPeru}
        </div>
        <main style={{ padding: 16 }}>{children}</main>
      </div>
    </div>
  );
}
