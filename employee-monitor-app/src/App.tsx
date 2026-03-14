import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import EmployeesPage from './pages/EmployeesPage';
import AttendanceShiftsPage from './pages/AttendanceShiftsPage';
import AttendancesPage from './pages/AttendancesPage';
import Layout from './components/Layout';
import { User } from './types/user';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

const App: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem('hr_user');
        if (stored) {
            try { setUser(JSON.parse(stored)); } catch { localStorage.clear(); }
        }
    }, []);

    const isAuth = !!localStorage.getItem('hr_token');

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={isAuth ? <Navigate to="/employees" replace /> : <LoginPage onLoginSuccess={(usr) => setUser(usr)} />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/employees"
                    element={isAuth && user ? <Layout><EmployeesPage /></Layout> : <Navigate to="/" replace />}
                />
                <Route
                    path="/attendance-shifts"
                    element={isAuth && user ? <Layout><AttendanceShiftsPage /></Layout> : <Navigate to="/" replace />}
                />
                <Route
                    path="/attendances"
                    element={isAuth && user ? <Layout><AttendancesPage /></Layout> : <Navigate to="/" replace />}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="dark"
            />
        </BrowserRouter>
    );
};

export default App;
