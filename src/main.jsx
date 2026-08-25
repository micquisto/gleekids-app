import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import './admin/admin.css'
import App from './App.jsx'
import { AuthProvider } from './lib/AuthProvider.jsx'
import ProtectedRoute from './admin/ProtectedRoute.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import Login from './admin/Login.jsx'
import Dashboard from './admin/Dashboard.jsx'
import ContentManager from './admin/ContentManager.jsx'
import PageBuilder from './admin/PageBuilder.jsx'
import Clients from './admin/Clients.jsx'
import Teachers from './admin/Teachers.jsx'
import Schedules from './admin/Schedules.jsx'
import Bookings from './admin/Bookings.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="page-builder" element={<PageBuilder />} />
            <Route path="content" element={<ContentManager />} />
            <Route path="clients" element={<Clients />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="schedules" element={<Schedules />} />
            <Route path="bookings" element={<Bookings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
