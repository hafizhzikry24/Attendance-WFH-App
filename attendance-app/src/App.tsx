import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AttendancePage from './pages/AttendancePage';
import HistoryPage from './pages/HistoryPage';
import Navbar from './components/Navbar';
import { Employee } from './types';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

const PrivateLayout: React.FC<{ employee: Employee; children: React.ReactNode; onLogout: () => void }> = ({ employee, children, onLogout }) => (
    <div className="app-layout">
        <Navbar employee={employee} onLogout={onLogout} />
        {children}
    </div>
);

const App: React.FC = () => {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const token = localStorage.getItem('token');
        const stored = localStorage.getItem('employee');
        
        if (token && stored) {
            try { 
                setEmployee(JSON.parse(stored)); 
            } catch { 
                localStorage.clear(); 
                setEmployee(null);
            }
        }
        setIsLoading(false);
    }, []);

    const isAuth = !!localStorage.getItem('token') && !!employee;

    const handleLogout = () => {
        setEmployee(null);
    };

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
                            <Navigate to="/attendance" replace />
                        ) : (
                            <LoginPage onLoginSuccess={(emp) => setEmployee(emp)} />
                        )
                    }
                />
                <Route
                    path="/attendance"
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth && employee ? (
                            <PrivateLayout employee={employee} onLogout={handleLogout}>
                                <AttendancePage />
                            </PrivateLayout>
                        ) : (
                            <Navigate to="/" replace />
                        )
                    }
                />
                <Route
                    path="/history"
                    element={
                        isLoading ? (
                            <div className="flex justify-center items-center h-screen">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                            </div>
                        ) : isAuth && employee ? (
                            <PrivateLayout employee={employee} onLogout={handleLogout}>
                                <HistoryPage />
                            </PrivateLayout>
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
