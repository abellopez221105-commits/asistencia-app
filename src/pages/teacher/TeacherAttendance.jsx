import React, { useEffect, useState } from "react";
import API, { setAuthToken } from "../../services/api";

export default function AttendanceTeacher() {
  const [teacher, setTeacher] = useState(null);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      alert("Debe iniciar sesión como docente.");
      return;
    }

    setAuthToken(token);
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      const res = await API.get("/teacher/me");
      setTeacher(res.data.teacher);
      setStudents(res.data.students);

      const defaultRecords = res.data.students.map((s) => ({
        student_id: s.id,
        name: s.name,
        status: "presente",
        obs: "",
      }));
      setRecords(defaultRecords);
    } catch (err) {
      console.error("Error cargando datos del docente:", err);
      alert("No se pudo cargar la información del docente.");
    }
  };

  // Verificar si ya existe asistencia registrada hoy para este grado
  const checkDuplicateAttendance = async (gradeId) => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const res = await API.get(`/attendance/grade/${gradeId}`);
      const alreadyExists = res.data.some((r) => r.date === today);
      return alreadyExists;
    } catch (err) {
      console.error("Error verificando asistencia existente:", err);
      return false;
    }
  };

  // Guardar asistencia (con validación de duplicado)
  const saveAttendance = async () => {
    if (!records.length) {
      alert("No hay estudiantes para registrar.");
      return;
    }

    if (!teacher || !teacher.grade_id) {
      alert("No se encontró el grado del docente.");
      return;
    }

    setLoading(true);

    try {
      // Verifica si ya hay asistencia para este grado y fecha
      const exists = await checkDuplicateAttendance(teacher.grade_id);
      if (exists) {
        alert("Ya se ha registrado la asistencia de hoy para este grado.");
        setLoading(false);
        return;
      }

      const payload = records.map((r) => ({
        student_id: r.student_id,
        status: r.status,
        obs: r.obs,
      }));

      await API.post("/attendance", payload);
      alert("Asistencia guardada correctamente.");
    } catch (err) {
      console.error("Error al guardar asistencia:", err);
      alert("Error al guardar la asistencia.");
    } finally {
      setLoading(false);
    }
  };

  // Actualizar estado u observación
  const updateRecord = (id, field, value) => {
    setRecords((prev) =>
      prev.map((r) => (r.student_id === id ? { ...r, [field]: value } : r))
    );
  };

  // Función de estilo de botón reutilizable
  const getButtonStyle = (isActive, type) => {
    let bg = "#e0e0e0";
    let color = "black";
    if (type === "presente" && isActive) {
      bg = "#28a745";
      color = "white";
    } else if (type === "tarde" && isActive) {
      bg = "#ffc107";
      color = "white";
    } else if (type === "falta" && isActive) {
      bg = "#dc3545";
      color = "white";
    }
    return {
      backgroundColor: bg,
      color,
      border: "none",
      padding: "8px 20px",
      borderRadius: 6,
      cursor: "pointer",
      marginRight: 6,
      fontWeight: "bold",
      minWidth: 100,
      transition: "all 0.2s ease-in-out",
    };
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📚 Registro de Asistencia del Docente</h2>

      {teacher && (
        <div style={{ marginBottom: 10 }}>
          <h3>
            👩‍🏫 {teacher.name} — {teacher.grade} ({teacher.level})
          </h3>
        </div>
      )}

      {students.length > 0 ? (
        <div className="card" style={{ padding: 10 }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "white",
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
                <tr key={r.student_id}>
                  <td style={{ textAlign: "center" }}>{index + 1}</td>
                  <td style={{ textAlign: "center" }}>{r.name}</td>
                  <td style={{ textAlign: "center" }}>
                    {["presente", "tarde", "falta"].map((estado) => {
                      const isActive = r.status === estado;
                      return (
                        <button
                          key={estado}
                          style={getButtonStyle(isActive, estado)}
                          onMouseOut={(e) => {
                            const style = getButtonStyle(isActive, estado);
                            e.target.style.backgroundColor =
                              style.backgroundColor;
                          }}
                          onClick={() =>
                            updateRecord(r.student_id, "status", estado)
                          }
                        >
                          {estado.charAt(0).toUpperCase() + estado.slice(1)}
                        </button>
                      );
                    })}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <input
                      value={r.obs}
                      onChange={(e) =>
                        updateRecord(r.student_id, "obs", e.target.value)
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
                borderRadius: 5,
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              {loading ? "Guardando..." : "Guardar asistencia"}
            </button>
          </div>
        </div>
      ) : (
        <p style={{ marginTop: 20, textAlign: "center", color: "gray" }}>
          {teacher
            ? "No hay estudiantes registrados en tu grado."
            : "Cargando información del docente..."}
        </p>
      )}
    </div>
  );
}
