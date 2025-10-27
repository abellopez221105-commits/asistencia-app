import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Páginas principales
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';

// Director
import DirectorDashboard from './pages/director/DirectorDashboard';
import Grades from './pages/director/Grades';
import Users from './pages/director/Users';
import AttendanceControl from './pages/director/AttendanceControl';
import Reports from './pages/director/Reports';

// Administrador
import AdminStudents from './pages/admin/AdminStudents';
import AdminAttendanceFilter from './pages/admin/AdminAttendanceFilter';
import AdminReports from './pages/admin/AdminReports';
import AdminAttendanceByGrade from './pages/admin/AdminAttendanceByGrade'; // ✅ Import correcto

// Docente
import TeacherAttendance from './pages/teacher/TeacherAttendance';

// Componente de protección
function Protected({ children, roles }) {
  const role = sessionStorage.getItem('role');
  if (!role) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* LOGIN */}
      <Route path="/login" element={<Login />} />

      {/* DIRECTOR */}
      <Route
        path="/director/*"
        element={
          <Protected roles={['director']}>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<DirectorDashboard />} />
                <Route path="grades" element={<Grades />} />
                <Route path="users" element={<Users />} />
                <Route path="attendance" element={<AttendanceControl />} />
                <Route path="reports" element={<Reports />} />
                {/* Filtro de asistencia por grado (opcional para director también) */}
                <Route path="asistencia" element={<AdminAttendanceByGrade />} />
              </Routes>
            </DashboardLayout>
          </Protected>
        }
      />

      {/* ADMINISTRADOR */}
      <Route
        path="/admin/*"
        element={
          <Protected roles={['administrativo']}>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<AdminStudents />} />
                <Route path="attendance" element={<AdminAttendanceFilter />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="asistencia" element={<AdminAttendanceByGrade />} />
              </Routes>
            </DashboardLayout>
          </Protected>
        }
      />

      {/* DOCENTE */}
      <Route
        path="/docente/*"
        element={
          <Protected roles={['docente']}>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<TeacherAttendance />} />
              </Routes>
            </DashboardLayout>
          </Protected>
        }
      />

      {/* RUTA BASE */}
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
