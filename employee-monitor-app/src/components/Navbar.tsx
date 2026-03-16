import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { User } from '../types/user';

interface NavbarProps { 
    employee: User; 
    onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ employee, onLogout }) => {
    const navigate = useNavigate();

    return (
        <nav className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
            <NavLink to="/employees" className="flex items-center gap-3 font-bold text-white">
                <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-violet-700 rounded-xl flex items-center justify-center text-base shadow-lg shadow-violet-500/30">
                    🏢
                </div>
                <span className="text-sm">HR Admin Portal</span>
            </NavLink>

            <div className="flex items-center gap-1">
                {[
                    { to: '/employees', label: '👥 Employees' },
                    { to: '/attendances', label: '📋 Attendance' },
                ].map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-violet-500/15 text-violet-300' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`
                        }
                    >
                        {label}
                    </NavLink>
                ))}
                <span className="text-gray-500 text-sm mx-2">👤 {employee.name}</span>
                <button
                    onClick={onLogout}
                    className="px-3 py-1.5 rounded-lg text-sm font-semibold text-red-400 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-all"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
