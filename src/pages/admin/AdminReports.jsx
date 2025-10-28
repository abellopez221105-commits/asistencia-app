import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import API, { setAuthToken } from "../../services/api";

export default function Reports() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [timeRange, setTimeRange] = useState("diario");
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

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
      let url = selectedStudent
        ? `/attendance/student/${selectedStudent}?range=${timeRange}`
        : `/attendance/grade/${selectedGrade}?range=${timeRange}`;
      const res = await API.get(url);
      setAttendance(res.data);
    } catch (err) {
      console.error("Error al obtener reporte:", err);
      alert("Error al obtener el reporte.");
    } finally {
      setLoading(false);
    }
  };

  // Generar PDF
  const generatePDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleString("es-PE");
    const gradeData = grades.find((g) => g.id === parseInt(selectedGrade));
    const gradeName = gradeData?.name || "Todos";
    const levelName = gradeData?.level || "—";
    const teacherName = attendance[0]?.teacher_name || "—";

    const rangeLabel =
      timeRange === "diario"
        ? "Reporte Diario"
        : timeRange === "semanal"
        ? "Reporte Semanal"
        : "Reporte Mensual";

    // Encabezado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Reporte de Asistencia", 105, 15, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Fecha de generación: ${date}`, 14, 30);
    doc.text(`Tipo de reporte: ${rangeLabel}`, 14, 38);
    doc.text(`Nivel: ${levelName}`, 14, 46);
    doc.text(`Grado: ${gradeName}`, 14, 54);
    doc.text(`Docente: ${teacherName}`, 14, 62);

    // Tabla
    const tableData =
      attendance.length > 0
        ? attendance.map((a) => [
            isNaN(new Date(a.date))
              ? "Aún no tiene registro de asistencia"
              : new Date(a.date).toLocaleDateString("es-PE"),
            a.student_name,
            a.status.charAt(0).toUpperCase() + a.status.slice(1),
            a.obs || "-",
          ])
        : [["Sin registros de asistencia disponibles", "-", "-", "-"]];

    const statusColor = (status) => {
      if (status === "Presente") return [16, 185, 129];
      if (status === "Tarde") return [245, 158, 11];
      if (status === "Falta") return [239, 68, 68];
      return [0, 0, 0];
    };

    autoTable(doc, {
      head: [["Fecha", "Alumno", "Estado", "Observación"]],
      body: tableData,
      startY: 75,
      styles: { font: "helvetica", fontSize: 10, cellPadding: 3 },
      headStyles: {
        fillColor: [37, 99, 235],
        textColor: 255,
        halign: "center",
        fontStyle: "bold",
      },
      alternateRowStyles: { fillColor: [245, 247, 255] },
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 2) {
          const status = data.cell.text[0];
          data.cell.styles.textColor = statusColor(status);
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    const pageCount = doc.internal.getNumberOfPages();
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(`Página ${i} de ${pageCount}`, 195, 290, { align: "right" });
    }

    doc.save(`Reporte_${gradeName}_${date.replace(/[:/,\s]/g, "_")}.pdf`);
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📈 Reporte de Asistencia</h2>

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
          >
            <option value="">Seleccionar grado</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.level} - {g.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Alumno:</label>
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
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
          >
            <option value="diario">Diario</option>
            <option value="semanal">Semanal</option>
            <option value="mensual">Mensual</option>
          </select>
        </div>

        <div
          style={{
            textAlign: "right",
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={fetchAttendance}
            disabled={loading}
            style={{
              backgroundColor: "#2563EB",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: 6,
              cursor: "pointer",
              flex: "1 1 150px",
              fontWeight: "bold",
            }}
          >
            {loading ? "Cargando..." : "Generar reporte"}
          </button>

          {attendance.length > 0 && (
            <button
              onClick={generatePDF}
              style={{
                backgroundColor: "#10B981",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: 6,
                cursor: "pointer",
                flex: "1 1 150px",
                fontWeight: "bold",
              }}
            >
              Imprimir PDF
            </button>
          )}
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
                const fechaValida = new Date(a.date);
                const fechaTexto = isNaN(fechaValida)
                  ? "Aún no tiene registro de asistencia"
                  : fechaValida.toLocaleDateString("es-PE");
                return (
                  <tr key={i}>
                    <td>{fechaTexto}</td>
                    <td>{a.student_name}</td>
                    <td
                      style={{
                        color:
                          a.status === "presente"
                            ? "#10B981"
                            : a.status === "tarde"
                            ? "#F59E0B"
                            : "#EF4444",
                        fontWeight: "bold",
                      }}
                    >
                      {a.status.charAt(0).toUpperCase() + a.status.slice(1)}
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
        <p style={{ textAlign: "center", color: "gray", marginTop: 20 }}>
          No hay registros para mostrar.
        </p>
      )}
    </div>
  );
}
