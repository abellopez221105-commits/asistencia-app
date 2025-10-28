import React, { useEffect, useState } from "react";
import API, { setAuthToken } from "../../services/api";

export default function AttendanceControl() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Obtener fecha actual ajustada a la zona horaria de Perú (GMT-5)
  const getPeruDate = () => {
    const now = new Date();
    // Perú: UTC-5, así que restamos 5 horas al UTC
    const peruTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }));
    const year = peruTime.getFullYear();
    const month = String(peruTime.getMonth() + 1).padStart(2, "0");
    const day = String(peruTime.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState(getPeruDate());

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    fetchGrades();
  }, []);

  // 🔹 Cargar grados
  const fetchGrades = async () => {
    try {
      const res = await API.get("/attendance/grades/all");
      setGrades(res.data);
    } catch (err) {
      console.error("Error cargando grados:", err);
    }
  };

  // 🔹 Cargar estudiantes y asistencia
  const fetchStudentsAndAttendance = async (gradeId, date) => {
    if (!gradeId) return;
    setLoading(true);
    try {
      const resStudents = await API.get(`/students`);
      const filtered = resStudents.data.filter(
        (s) => s.grade_id === parseInt(gradeId)
      );

      const resAttendance = await API.get(`/attendance/grade/${gradeId}`);
      const asistenciaDelDia = resAttendance.data.filter(
        (a) => a.date === date
      );

      const merged = filtered.map((s) => {
        const existente = asistenciaDelDia.find(
          (a) => a.student_name === s.name
        );
        return {
          id: s.id,
          student: s.name,
          status: existente ? existente.status : "presente",
          obs: existente ? existente.obs : "",
        };
      });

      setStudents(filtered);
      setRecords(merged);
    } catch (err) {
      console.error("Error cargando datos:", err);
      alert("Error al obtener asistencia o estudiantes.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectGrade = (e) => {
    const gradeId = e.target.value;
    setSelectedGrade(gradeId);
    if (gradeId) fetchStudentsAndAttendance(gradeId, selectedDate);
  };

  const handleChangeDate = (e) => {
    const newDate = e.target.value;
    setSelectedDate(newDate);
    if (selectedGrade) fetchStudentsAndAttendance(selectedGrade, newDate);
  };

  const updateRecord = (id, field, value) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const saveAttendance = async () => {
    if (!records.length) {
      alert("No hay estudiantes para registrar.");
      return;
    }

    const data = records.map((r) => ({
      student_id: r.id,
      status: r.status,
      obs: r.obs,
      date: selectedDate,
    }));

    setLoading(true);
    try {
      await API.post("/attendance", data);
      alert("Asistencia guardada o actualizada correctamente.");
    } catch (err) {
      console.error("Error al guardar asistencia:", err);
      alert("Error al guardar la asistencia.");
    } finally {
      setLoading(false);
    }
  };

  const baseButtonStyle = {
    minWidth: 90,
    padding: "8px 12px",
    borderRadius: 6,
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
    marginRight: 6,
    transition: "all 0.2s ease-in-out",
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>🕒 Control y Edición de Asistencia</h2>

      {/* Filtros */}
      <div className="card" style={{ marginTop: 16, padding: 10 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <label>Fecha:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={handleChangeDate}
            style={{ padding: 6 }}
          />

          <label>Grado:</label>
          <select
            value={selectedGrade}
            onChange={handleSelectGrade}
            style={{ padding: 6 }}
          >
            <option value="">Seleccionar</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.level} - {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla de estudiantes */}
      {students.length > 0 ? (
        <div className="card" style={{ marginTop: 20, padding: 10 }}>
          <h3>Estudiantes ({students.length})</h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 10,
              backgroundColor: "white",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
            }}
          >
            <thead style={{ backgroundColor: "#f5f5f5" }}>
              <tr>
                <th style={{ padding: 10, textAlign: "center" }}>#</th>
                <th style={{ padding: 10, textAlign: "center" }}>Estudiante</th>
                <th style={{ padding: 10, textAlign: "center" }}>Estado</th>
                <th style={{ padding: 10, textAlign: "center" }}>Observación</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, index) => (
                <tr key={r.id}>
                  <td style={{ textAlign: "center" }}>{index + 1}</td>
                  <td style={{ textAlign: "center" }}>{r.student}</td>
                  <td style={{ textAlign: "center" }}>
                    <button
                      style={{
                        ...baseButtonStyle,
                        backgroundColor:
                          r.status === "presente" ? "#28a745" : "#e0e0e0",
                        color: r.status === "presente" ? "white" : "black",
                      }}
                      onClick={() => updateRecord(r.id, "status", "presente")}
                    >
                      Presente
                    </button>

                    <button
                      style={{
                        ...baseButtonStyle,
                        backgroundColor:
                          r.status === "tarde" ? "#ffc107" : "#e0e0e0",
                        color: r.status === "tarde" ? "white" : "black",
                      }}
                      onClick={() => updateRecord(r.id, "status", "tarde")}
                    >
                      Tarde
                    </button>

                    <button
                      style={{
                        ...baseButtonStyle,
                        backgroundColor:
                          r.status === "falta" ? "#dc3545" : "#e0e0e0",
                        color: r.status === "falta" ? "white" : "black",
                      }}
                      onClick={() => updateRecord(r.id, "status", "falta")}
                    >
                      Falta
                    </button>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <input
                      value={r.obs}
                      onChange={(e) =>
                        updateRecord(r.id, "obs", e.target.value)
                      }
                      style={{ width: "90%" }}
                      placeholder="Observación..."
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ textAlign: "right", marginTop: 12 }}>
            <button
              onClick={saveAttendance}
              disabled={loading}
              style={{
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: 4,
                fontWeight: "bold",
              }}
            >
              {loading ? "Guardando..." : "Guardar asistencia"}
            </button>
          </div>
        </div>
      ) : (
        selectedGrade && (
          <p style={{ marginTop: 20, textAlign: "center", color: "gray" }}>
            No hay estudiantes registrados en este grado.
          </p>
        )
      )}
    </div>
  );
}
