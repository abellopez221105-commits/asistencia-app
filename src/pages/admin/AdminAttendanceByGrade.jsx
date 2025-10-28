import React, { useEffect, useState } from "react";
import API, { setAuthToken } from "../../services/api";

export default function AttendanceByGrade() {
  const [grades, setGrades] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [filterLevel, setFilterLevel] = useState("Primaria");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      const res = await API.get("/attendance/grades/all");
      setGrades(res.data);
    } catch (err) {
      console.error("Error cargando grados:", err);
    }
  };

  const loadAttendance = async (gradeId) => {
    if (!gradeId) return;
    setLoading(true);
    try {
      const res = await API.get(`/attendance/grade/${gradeId}`);
      setAttendance(res.data);
    } catch (err) {
      console.error("Error cargando asistencia:", err);
    } finally {
      setLoading(false);
    }
  };

  // Resumen semanal (últimos 7 días)
  const resumenSemanal = (() => {
    const resumen = { presente: 0, tarde: 0, falta: 0 };
    const hoy = new Date();
    const semanaPasada = new Date();
    semanaPasada.setDate(hoy.getDate() - 7);

    attendance.forEach((a) => {
      const fecha = new Date(a.date);
      if (a.date && !isNaN(fecha) && fecha >= semanaPasada && fecha <= hoy) {
        resumen[a.status] = (resumen[a.status] || 0) + 1;
      }
    });
    return resumen;
  })();

  const filteredGrades =
    filterLevel === "Todos"
      ? grades
      : grades.filter((g) => g.level.toLowerCase() === filterLevel.toLowerCase());

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📊 Asistencia por Grado</h2>

      {/* Filtros */}
      <div
        className="card"
        style={{
          marginTop: 16,
          padding: 16,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          alignItems: "center",
        }}
      >
        {/* Nivel */}
        <div>
          <label>Nivel:</label>
          <select
            value={filterLevel}
            onChange={(e) => {
              setFilterLevel(e.target.value);
              setSelectedGrade("");
              setAttendance([]);
            }}
            style={{ width: "100%", padding: 6 }}
          >
            <option value="Primaria">Primaria</option>
            <option value="Secundaria">Secundaria</option>
          </select>
        </div>

        {/* Grado */}
        <div>
          <label>Grado:</label>
          <select
            value={selectedGrade}
            onChange={(e) => {
              setSelectedGrade(e.target.value);
              loadAttendance(e.target.value);
            }}
            style={{ width: "100%", padding: 6 }}
          >
            <option value="">Seleccione un grado</option>
            {filteredGrades.length > 0 ? (
              filteredGrades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))
            ) : (
              <option disabled>No hay grados disponibles</option>
            )}
          </select>
        </div>
      </div>

      {/* Resumen semanal */}
      {selectedGrade && (
        <div
          className="card"
          style={{
            marginTop: 16,
            padding: 12,
            display: "flex",
            justifyContent: "space-around",
            backgroundColor: "#f8f9fa",
            borderRadius: 8,
          }}
        >
          <div>✅ Presentes: <b>{resumenSemanal.presente}</b></div>
          <div>⏰ Tardes: <b>{resumenSemanal.tarde}</b></div>
          <div>❌ Faltas: <b>{resumenSemanal.falta}</b></div>
        </div>
      )}

      {/* Tabla */}
      {loading ? (
        <p style={{ textAlign: "center", marginTop: 20 }}>Cargando asistencia...</p>
      ) : attendance.length > 0 ? (
        <div
          className="card"
          style={{
            marginTop: 20,
            padding: 16,
            backgroundColor: "white",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h3>
            Registros —{" "}
            {filteredGrades.find((g) => g.id === parseInt(selectedGrade))?.name}
          </h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 10,
              textAlign: "center",
            }}
          >
            <thead style={{ backgroundColor: "#f5f5f5" }}>
              <tr>
                <th style={{ padding: 8 }}>Fecha</th>
                <th style={{ padding: 8 }}>Estudiante</th>
                <th style={{ padding: 8 }}>Estado</th>
                <th style={{ padding: 8 }}>Docente</th>
                <th style={{ padding: 8 }}>Observación</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a, i) => {
                const fechaValida = a.date && !isNaN(new Date(a.date));
                return (
                  <tr key={i}>
                    <td>
                      {fechaValida
                        ? new Date(a.date).toLocaleDateString("es-PE")
                        : "Aún no tiene registro de asistencia"}
                    </td>
                    <td>{a.student_name}</td>
                    <td
                      style={{
                        color:
                          a.status === "presente"
                            ? "#28a745"
                            : a.status === "tarde"
                            ? "#e0a800"
                            : "#dc3545",
                        fontWeight: "bold",
                      }}
                    >
                      {a.status
                        ? a.status.charAt(0).toUpperCase() + a.status.slice(1)
                        : "-"}
                    </td>
                    <td>{a.teacher_name || "-"}</td>
                    <td>{a.obs || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        selectedGrade && (
          <p style={{ textAlign: "center", color: "gray", marginTop: 20 }}>
            No hay registros de asistencia para este grado.
          </p>
        )
      )}
    </div>
  );
}
