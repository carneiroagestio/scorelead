import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './lib/auth';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Calculator from './pages/Calculator';
import History from './pages/History';
import AdminHome from './pages/AdminHome';
import AdminCompany from './pages/AdminCompany';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Público */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* SDR — acesso por link, sem login */}
          <Route path="/c/:companySlug/:sdrToken" element={<Calculator />} />
          <Route path="/c/:companySlug/:sdrToken/historico" element={<History />} />

          {/* Admin — protegido por sessão Supabase */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/c/:companyId"
            element={
              <ProtectedRoute>
                <AdminCompany />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
