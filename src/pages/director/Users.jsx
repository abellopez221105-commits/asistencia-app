import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: '',
    role: 'docente',
    username: '',
    password: '',
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:4000/api/users');
      // 🔤 Ordenar nombres de A a Z
      const sorted = res.data.sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      );
      setUsers(sorted);
    } catch (err) {
      console.error(err);
      alert('Error al cargar usuarios');
    }
  };

  const addUser = async () => {
    if (!form.name || !form.username || !form.password)
      return alert('Complete todos los campos');

    try {
      const res = await axios.post('http://localhost:4000/api/users', form);
      // 🔤 Agregar y volver a ordenar
      const updated = [res.data, ...users].sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      );
      setUsers(updated);
      setForm({ name: '', role: 'docente', username: '', password: '' });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error al registrar usuario');
    }
  };

  const removeUser = async (id) => {
    if (!window.confirm('¿Eliminar este usuario?')) return;
    try {
      await axios.delete(`http://localhost:4000/api/users/${id}`);
      const updated = users.filter((u) => u.id !== id);
      // 🔤 Reordenar tras eliminar
      const sorted = updated.sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
      );
      setUsers(sorted);
    } catch (err) {
      console.error(err);
      alert('Error al eliminar usuario');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>👥 Registrar Docentes y Administradores</h2>

      {/* Formulario */}
      <div className="card" style={{ marginTop: 12 }}>
        <div
          style={{
            display: 'grid',
            gap: 8,
            gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
            alignItems: 'center',
          }}
        >
          <input
            placeholder="Nombre"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="docente">Docente</option>
            <option value="administrativo">Administrador</option>
          </select>
          <input
            placeholder="Usuario"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {/* Botón de registrar */}
          <button
            onClick={addUser}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              padding: '8px 14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              width: '100%',
              minWidth: 120,
              transition: 'all 0.2s ease-in-out',
            }}
            onMouseOver={(e) => (e.target.style.backgroundColor = '#0056b3')}
            onMouseOut={(e) => (e.target.style.backgroundColor = '#007bff')}
          >
            Registrar
          </button>
        </div>

        {/* Lista de usuarios */}
        {users.length > 0 ? (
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
                  <th style={{ padding: 12 }}>Nombre</th>
                  <th style={{ padding: 12 }}>Rol</th>
                  <th style={{ padding: 12 }}>Usuario</th>
                  <th style={{ padding: 12 }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, index) => (
                  <tr
                    key={u.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#fafafa' : '#ffffff',
                    }}
                  >
                    <td style={{ padding: 10 }}>{u.name}</td>
                    <td style={{ padding: 10 }}>{u.role}</td>
                    <td style={{ padding: 10 }}>{u.username}</td>
                    <td style={{ padding: 10 }}>
                      <button
                        onClick={() => removeUser(u.id)}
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
            No hay usuarios registrados todavía.
          </p>
        )}
      </div>
    </div>
  );
}
