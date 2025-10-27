import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Grades() {
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState({
    name: '',
    level: 'Primaria',
  });

  // Cargar los grados al iniciar
  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      const res = await axios.get('http://localhost:4000/api/grades');
      const sorted = sortGrades(res.data);
      setGrades(sorted);
    } catch (err) {
      console.error(err);
      alert('Error al cargar grados');
    }
  };

  // Ordenar por nivel y luego por número o texto
  const sortGrades = (list) => {
    return list.sort((a, b) => {
      if (a.level !== b.level) return a.level === 'Primaria' ? -1 : 1;

      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();

      const numA = parseInt(nameA);
      const numB = parseInt(nameB);

      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;

      return nameA.localeCompare(nameB);
    });
  };

  // Agregar nuevo grado
  const addGrade = async () => {
    if (!form.name.trim()) return alert('Ingrese el nombre del grado');
    try {
      const res = await axios.post('http://localhost:4000/api/grades', form);
      const updated = [...grades, res.data];
      setGrades(sortGrades(updated));
      setForm({ name: '', level: 'Primaria' });
    } catch (err) {
      console.error(err);
      alert('Error al guardar grado');
    }
  };

  // Eliminar grado
  const removeGrade = async (id) => {
    if (!window.confirm('¿Eliminar este grado?')) return;
    try {
      await axios.delete(`http://localhost:4000/api/grades/${id}`);
      const filtered = grades.filter((g) => g.id !== id);
      setGrades(sortGrades(filtered));
    } catch (err) {
      console.error(err);
      alert('Error al eliminar grado');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>📘 Crear Grados</h2>

      {/* Formulario */}
      <div className="card" style={{ marginTop: 12 }}>
        <div
          style={{
            display: 'grid',
            gap: 8,
            gridTemplateColumns: '1fr 1fr auto',
            alignItems: 'center',
          }}
        >
          <input
            placeholder="Nombre del grado"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
          >
            <option value="Primaria">Primaria</option>
            <option value="Secundaria">Secundaria</option>
          </select>
          <button className="btn" onClick={addGrade}>
            Agregar
          </button>
        </div>

        {/* Lista de grados */}
        {grades.length > 0 ? (
          <div
            style={{
              marginTop: 20,
              width: '100%',
              overflowX: 'auto',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: 6,
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5' }}>
                  <th style={{ padding: 12 }}>Grado</th>
                  <th style={{ padding: 12 }}>Nivel</th>
                  <th style={{ padding: 12 }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g, index) => (
                  <tr
                    key={g.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#fafafa' : '#ffffff',
                    }}
                  >
                    <td style={{ padding: 10 }}>{g.name}</td>
                    <td style={{ padding: 10 }}>{g.level}</td>
                    <td style={{ padding: 10 }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => removeGrade(g.id)}
                        style={{
                          border: '1px solid #d33',
                          color: '#d33',
                          padding: '6px 10px',
                          borderRadius: 5,
                          cursor: 'pointer',
                          background: 'transparent',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = '#d33';
                          e.target.style.color = 'white';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                          e.target.style.color = '#d33';
                        }}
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
          <p
            style={{
              marginTop: 12,
              color: 'gray',
              textAlign: 'center',
            }}
          >
            No hay grados registrados todavía.
          </p>
        )}
      </div>
    </div>
  );
}
