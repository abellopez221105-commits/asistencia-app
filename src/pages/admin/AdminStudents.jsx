import React, { useState, useEffect } from 'react';
import API, { setAuthToken } from '../../services/api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({
    name: '',
    dni: '',
    sex: '',
    grade_id: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (token) setAuthToken(token);
    fetchGrades();
    fetchStudents();
  }, []);

  // Orden personalizado de grados
  const orderGrades = (a, b) => {
    // Primero por nivel
    if (a.level === 'Primaria' && b.level === 'Secundaria') return -1;
    if (a.level === 'Secundaria' && b.level === 'Primaria') return 1;

    // Luego por número de grado (1° al 6°)
    const numA = parseInt(a.name);
    const numB = parseInt(b.name);
    if (numA !== numB) return numA - numB;

    // Finalmente por nombre alfabético (Alegría, Bondad, etc.)
    return a.name.localeCompare(b.name);
  };

  // Obtener lista de grados
  const fetchGrades = async () => {
    try {
      const res = await API.get('/grades');
      const sorted = res.data.sort(orderGrades);
      setGrades(sorted);
    } catch (err) {
      console.error(err);
      alert('Error al cargar los grados.');
    }
  };

  // Obtener lista de estudiantes
  const fetchStudents = async () => {
    try {
      const res = await API.get('/students');
      const sortedStudents = res.data.sort((a, b) => {
        // Ordenar primero por nivel (Primaria -> Secundaria)
        if (a.level === 'Primaria' && b.level === 'Secundaria') return -1;
        if (a.level === 'Secundaria' && b.level === 'Primaria') return 1;

        // Luego por número de grado (1° al 6°)
        const numA = parseInt(a.grade);
        const numB = parseInt(b.grade);
        if (numA !== numB) return numA - numB;

        // Finalmente por nombre del grado
        return a.grade.localeCompare(b.grade);
      });

      setStudents(
        sortedStudents.filter(
          (s) =>
            s.name !== 'Ana Torres' &&
            s.name !== 'Juan Pérez' &&
            s.name !== 'Luis Gómez'
        )
      );
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        alert('⚠️ Sesión expirada. Inicie sesión nuevamente.');
        window.location.href = '/login';
      } else {
        alert('Error al cargar los estudiantes.');
      }
    }
  };

  // Registrar estudiante
  const addStudent = async () => {
    if (!form.name.trim() || !form.dni.trim() || !form.sex || !form.grade_id) {
      alert('Complete todos los campos antes de registrar.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/students', form);
      setForm({
        name: '',
        dni: '',
        sex: '',
        grade_id: ''
      });
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert('Error al registrar el estudiante.');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar estudiante
  const removeStudent = async (id) => {
    if (!window.confirm('¿Eliminar este estudiante?')) return;
    try {
      await API.delete(`/students/${id}`);
      setStudents(students.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      alert('Error al eliminar el estudiante.');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>🎓 Registro de Estudiantes</h2>

      <div className="card" style={{ marginTop: 16 }}>
        {/* Formulario */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 0.7fr 1fr auto',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <input
            placeholder="Apellidos y Nombres"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="DNI"
            value={form.dni}
            onChange={(e) => setForm({ ...form, dni: e.target.value })}
          />
          <select
            value={form.sex}
            onChange={(e) => setForm({ ...form, sex: e.target.value })}
          >
            <option value="">Sexo</option>
            <option value="M">M</option>
            <option value="F">F</option>
          </select>
          <select
            value={form.grade_id}
            onChange={(e) => setForm({ ...form, grade_id: e.target.value })}
          >
            <option value="">Seleccionar grado</option>
            {grades.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} - {g.level}
              </option>
            ))}
          </select>
          <button
            className="btn"
            onClick={addStudent}
            disabled={loading}
            style={{ minWidth: 100 }}
          >
            {loading ? 'Guardando...' : 'Registrar'}
          </button>
        </div>

        {/* Tabla de estudiantes */}
        {students.length > 0 ? (
          <div
            style={{
              marginTop: 20,
              width: '100%',
              overflowX: 'auto',
              textAlign: 'center',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                backgroundColor: 'white',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5' }}>
                  <th style={{ padding: 10 }}>Estudiante</th>
                  <th style={{ padding: 10 }}>DNI</th>
                  <th style={{ padding: 10 }}>Sexo</th>
                  <th style={{ padding: 10 }}>Grado</th>
                  <th style={{ padding: 10 }}>Nivel</th>
                  <th style={{ padding: 10 }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, index) => (
                  <tr
                    key={s.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#fafafa' : '#fff',
                    }}
                  >
                    <td style={{ padding: 10 }}>{s.name}</td>
                    <td style={{ padding: 10 }}>{s.dni}</td>
                    <td style={{ padding: 10 }}>{s.sex}</td>
                    <td style={{ padding: 10 }}>{s.grade}</td>
                    <td style={{ padding: 10 }}>{s.level}</td>
                    <td style={{ padding: 10 }}>
                      <button
                        className="btn btn-outline"
                        style={{
                          border: '1px solid #d33',
                          color: '#d33',
                          padding: '4px 8px',
                          borderRadius: 5,
                        }}
                        onClick={() => removeStudent(s.id)}
                      >
                        🗑 Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: 'gray', marginTop: 12 }}>
            No hay estudiantes registrados todavía.
          </p>
        )}
      </div>
    </div>
  );
}
