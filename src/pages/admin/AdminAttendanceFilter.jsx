import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminAttendanceFilter() {
  const [grades, setGrades] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [gradeId, setGradeId] = useState('');

  useEffect(() => {
    axios.get('http://localhost:4000/api/grades').then((res) => setGrades(res.data));
  }, []);

  const fetchAttendance = async () => {
    if (!gradeId) return alert('Seleccione un grado');
    const res = await axios.get(`http://localhost:4000/api/attendance/filter/${gradeId}`);
    setAttendance(res.data);
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📋 Filtro de Asistencia por Grado</h2>

      <div className="card" style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <select value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
            <option value="">Seleccionar grado</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} - {g.level}
              </option>
            ))}
          </select>
          <button className="btn" onClick={fetchAttendance}>
            Buscar
          </button>
        </div>

        {attendance.length > 0 && (
          <table
            style={{
              width: '100%',
              marginTop: 16,
              borderCollapse: 'collapse',
              textAlign: 'center',
              backgroundColor: 'white',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: 10 }}>Estudiante</th>
                <th style={{ padding: 10 }}>Grado</th>
                <th style={{ padding: 10 }}>Fecha</th>
                <th style={{ padding: 10 }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a) => (
                <tr key={a.id}>
                  <td style={{ padding: 10 }}>{a.student}</td>
                  <td style={{ padding: 10 }}>{a.grade}</td>
                  <td style={{ padding: 10 }}>{a.date}</td>
                  <td style={{ padding: 10 }}>{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
