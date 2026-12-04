import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import DisplayPage from './pages/display/DisplayPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import LandingPage from './pages/landing/LandingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/display" element={<DisplayPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
