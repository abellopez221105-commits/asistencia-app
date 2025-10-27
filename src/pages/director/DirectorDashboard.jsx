import React from 'react';
import { NavLink } from 'react-router-dom';

export default function DirectorDashboard() {
  const menu = [
    { to: '/director/grades', label: '📘 Crear Grados', desc: 'Registrar y configurar grados académicos.' },
    { to: '/director/users', label: '👥 Registrar Docentes y Administradores', desc: 'Registrar nuevos usuarios en el sistema.' },
    { to: '/director/attendance', label: '🕐 Control de Asistencia', desc: 'Ver y editar asistencias con observaciones.' },
    { to: '/director/reports', label: '📈 Reportes', desc: 'Generar reportes diarios y semanales.' },
  ];

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h2>Panel del Director</h2>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', marginTop: 16 }}>
        {menu.map(item => (
          <NavLink key={item.to} to={item.to} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <h3>{item.label}</h3>
            <p style={{ color: 'var(--color-muted)' }}>{item.desc}</p>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
