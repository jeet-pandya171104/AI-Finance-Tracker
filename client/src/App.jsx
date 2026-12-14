// client/src/App.jsx
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { ProtectedRoute, PublicOnlyRoute } from '@/components/layout/ProtectedRoute.jsx';
import { AppLayout } from '@/components/layout/AppLayout.jsx';

import Login from '@/pages/Login.jsx';
import Register from '@/pages/Register.jsx';
import Dashboard from '@/pages/Dashboard.jsx';
import Transactions from '@/pages/Transactions.jsx';
import Budgets from '@/pages/Budgets.jsx';
import Categories from '@/pages/Categories.jsx';
import NotFound from '@/pages/NotFound.jsx';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        {/* Root → dashboard (protected will redirect to /login if needed) */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public-only (redirect away if already logged in) */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected shell */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/categories" element={<Categories />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Sonner portal — mount once at the app root */}
      <Toaster richColors position="top-right" />
    </AuthProvider>
  </BrowserRouter>
);

export default App;