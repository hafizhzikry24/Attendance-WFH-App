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
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('hr_token');
        const stored = localStorage.getItem('hr_user');
        
        if (token && stored) {
            try { 
                setUser(JSON.parse(stored)); 
            } catch { 
                localStorage.clear(); 
                setUser(null);
            }
        }
        setIsLoading(false);
    }, []);

    const isAuth = !!localStorage.getItem('hr_token') && !!user;

    return (
        <BrowserRouter>
            <Routes>
                <Route 
                    path="/" 
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth ? (
                            <Navigate to="/employees" replace />
                        ) : (
                            <LoginPage onLoginSuccess={(usr) => setUser(usr)} />
                        )
                    } 
                />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/employees"
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth && user ? (
                            <Layout><EmployeesPage /></Layout>
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
                />
                <Route
                    path="/attendance-shifts"
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth && user ? (
                            <Layout><AttendanceShiftsPage /></Layout>
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
                />
                <Route
                    path="/attendances"
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth && user ? (
                            <Layout><AttendancesPage /></Layout>
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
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
