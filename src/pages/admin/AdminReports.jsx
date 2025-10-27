import React, { useState, useEffect } from "react";
import API, { setAuthToken } from "../../services/api";

export default function Reports() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [timeRange, setTimeRange] = useState("diario"); // diario, semanal, mensual
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔹 Cargar grados al iniciar
  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (token) setAuthToken(token);
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const res = await API.get("/attendance/grades/all");
      setGrades(res.data);
    } catch (err) {
      console.error("Error cargando grados:", err);
    }
  };

  const fetchStudents = async (gradeId) => {
    try {
      const res = await API.get("/students");
      const filtered = res.data.filter((s) => s.grade_id === parseInt(gradeId));
      setStudents(filtered);
    } catch (err) {
      console.error("Error cargando estudiantes:", err);
    }
  };

  const fetchAttendance = async () => {
    if (!selectedGrade && !selectedStudent) {
      alert("Seleccione al menos un grado o estudiante.");
      return;
    }

    setLoading(true);
    try {
      let url = "";
      if (selectedStudent)
        url = `/attendance/student/${selectedStudent}?range=${timeRange}`;
      else url = `/attendance/grade/${selectedGrade}?range=${timeRange}`;

      const res = await API.get(url);
      setAttendance(res.data);
    } catch (err) {
      console.error("Error al obtener reporte:", err);
      alert("Error al obtener el reporte.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📈 Reporte de Asistencia por Sección y Alumno</h2>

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
        <div>
          <label>Sección:</label>
          <select
            value={selectedGrade}
            onChange={(e) => {
              setSelectedGrade(e.target.value);
              setSelectedStudent("");
              if (e.target.value) fetchStudents(e.target.value);
            }}
            style={{ width: "100%", padding: 6 }}
          >
            <option value="">-- Seleccionar grado --</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.level} — {g.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Alumno:</label>
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            style={{ width: "100%", padding: 6 }}
          >
            <option value="">Todos los alumnos</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Rango:</label>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={{ width: "100%", padding: 6 }}
          >
            <option value="diario">Diario</option>
            <option value="semanal">Semanal</option>
            <option value="mensual">Mensual</option>
          </select>
        </div>

        <div style={{ textAlign: "right" }}>
          <button
            onClick={fetchAttendance}
            disabled={loading}
            style={{
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: 5,
              cursor: "pointer",
            }}
          >
            {loading ? "Cargando..." : "Generar reporte"}
          </button>
        </div>
      </div>

      {/* Tabla de resultados */}
      {attendance.length > 0 ? (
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
            🧾 Resultados —{" "}
            {selectedStudent
              ? students.find((s) => s.id === parseInt(selectedStudent))?.name
              : grades.find((g) => g.id === parseInt(selectedGrade))?.name}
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
              {attendance.map((a, i) => (
                <tr key={i}>
                  <td>{new Date(a.date).toLocaleDateString("es-PE")}</td>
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
                    {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
                  </td>
                  <td>{a.teacher_name || "-"}</td>
                  <td>{a.obs || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ textAlign: "center", color: "gray", marginTop: 20 }}>
          No hay registros para mostrar.
        </p>
      )}
    </div>
  );
}
