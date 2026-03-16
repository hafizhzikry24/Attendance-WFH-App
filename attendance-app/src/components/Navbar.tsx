import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Employee } from '../types';

interface NavbarProps {
    employee: Employee;
    onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ employee, onLogout }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('employee');
        if (onLogout) {
            onLogout();
        }
        navigate('/');
    };

    return (
        <nav className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm">
            <NavLink to="/attendance" className="flex items-center gap-3 font-bold text-white">
                <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center text-base shadow-lg shadow-indigo-500/30">
                    📅
                </div>
                <span className="text-sm">WFH Attendance</span>
            </NavLink>

            <div className="flex items-center gap-1">
                {[
                    { to: '/attendance', label: '✅ Attendance' },
                    { to: '/history', label: '📋 History' },
                ].map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-indigo-500/15 text-indigo-300'
                                : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`
                        }
                    >
                        {label}
                    </NavLink>
                ))}
                <span className="text-gray-500 text-sm mx-2">👤 {employee.name}</span>
                <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-all"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
