import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { employeesAPI } from '../api/employee-api';
import { Employee, CreateEmployeeDto } from '../types/employee';
import EmployeeModal from '../components/EmployeeModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { toast } from 'react-toastify';

const EmployeesPage: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<{ id: number, name: string } | null>(null);
    const [editTarget, setEditTarget] = useState<Employee | null>(null);
    const [search, setSearch] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const isLoadingRef = useRef(false); // Use ref to prevent recreation issues

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(search);
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [search]);

    const load = useCallback(async (searchTerm?: string, page: number = 1) => {
        if (isLoadingRef.current) return; // Prevent duplicate calls

        isLoadingRef.current = true;
        setLoading(true);

        try {
            const params = {
                page,
                limit: pagination.limit,
                ...(searchTerm && { search: searchTerm })
            };
            const { data } = await employeesAPI.getAll(params);
            if (data.success && data.data) {
                setEmployees(data.data.items);
                setPagination({
                    page: data.data.page,
                    limit: data.data.limit,
                    total: data.data.total,
                    totalPages: data.data.totalPages,
                });
            } else {
                toast.error(data.message || 'Failed to load employees.');
            }
        } catch {
            toast.error('Failed to load employees.');
        } finally {
            setLoading(false);
            isLoadingRef.current = false;
        }
    }, [pagination.limit]);

    useEffect(() => {
        load(searchQuery);
    }, [searchQuery]);

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, page: newPage }));
        load(searchQuery, newPage);
    };

    const handleDelete = async (id: number) => {
        try {
            const { data } = await employeesAPI.remove(id);
            if (data.success) {
                setEmployees(prev => prev.filter(e => e.id !== id));
                toast.success('Employee deleted successfully');
                load(searchQuery, pagination.page);
            } else {
                toast.error(data.message || 'Failed to delete employee.');
            }
        } catch {
            toast.error('Failed to delete employee.');
        }
    };

    const handleSave = async (dto: CreateEmployeeDto) => {
        try {
            if (editTarget) {
                const { data } = await employeesAPI.update(editTarget.id, dto);
                if (data.success && data.data) {
                    toast.success('Employee updated successfully');
                    setShowModal(false);
                    setEditTarget(null);
                    load(searchQuery, pagination.page);
                } else {
                    toast.error(data.message || 'Failed to update employee.');
                }
            } else {
                const { data } = await employeesAPI.create(dto);
                if (data.success && data.data) {
                    toast.success('Employee created successfully');
                    setShowModal(false);
                    setEditTarget(null);
                    load(searchQuery);
                } else {
                    toast.error(data.message || 'Failed to create employee.');
                }
            }
        } catch (err: any) {
            const msg = err.response?.data?.message;
            toast.error(Array.isArray(msg) ? msg[0] : msg || 'Operation failed');
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-4 sm:py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Employees</h1>
                    <p className="text-gray-400 text-xs sm:text-sm mt-1">{pagination.total} total members</p>
                </div>
                <button
                    onClick={() => { setEditTarget(null); setShowModal(true); }}
                    className="flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-gradient-to-r from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all w-full sm:w-auto justify-center"
                >
                    ＋ Add Employee
                </button>
            </div>

            {/* Search */}
            <div className="mb-4 sm:mb-5">
                <input
                    type="text"
                    className="input max-w-sm w-full text-sm"
                    placeholder="🔍  Search by name, email, department…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-12 sm:py-16">
                    <svg className="animate-spin h-6 w-6 sm:h-8 sm:w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                </div>
            ) : employees.length === 0 ? (
                <div className="text-center py-12 sm:py-16 text-gray-500">
                    <div className="text-4xl sm:text-5xl mb-4">👥</div>
                    <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">
                        {search ? 'No employees found for your search' : 'No employees found'}
                    </h3>
                    <p className="text-xs sm:text-sm">
                        {search ? 'Try a different search term' : 'Add a new employee to get started.'}
                    </p>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-hidden rounded-2xl border border-gray-800">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-800/50">
                                    {['#', 'Name', 'Email', 'Department', 'Position', 'Joined', 'Actions'].map(h => (
                                        <th key={h} className="px-3 sm:px-5 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-800">
                                {employees.map((emp, i) => (
                                    <tr key={emp.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-3 sm:px-5 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                        <td className="px-3 sm:px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center text-xs sm:text-sm font-bold text-indigo-300">
                                                    {emp.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-semibold text-white">{emp.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-3 sm:px-5 py-4 text-sm text-gray-300">{emp.email}</td>
                                        <td className="px-3 sm:px-5 py-4 text-sm text-gray-400">{emp.department || '—'}</td>
                                        <td className="px-3 sm:px-5 py-4 text-sm text-gray-400">{emp.position || '—'}</td>
                                        <td className="px-3 sm:px-5 py-4 text-sm text-gray-500">
                                            {new Date(emp.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-3 sm:px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    className="btn-edit text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5"
                                                    onClick={() => { setEditTarget(emp); setShowModal(true); }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn-danger text-xs sm:text-sm px-2 py-1 sm:px-3 sm:py-1.5"
                                                    onClick={() => setConfirmDelete({ id: emp.id, name: emp.name })}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card Layout */}
                    <div className="sm:hidden space-y-3">
                        {employees.map((emp, i) => (
                            <div key={emp.id} className="card p-4 space-y-3">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-gray-500">#{i + 1}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center text-xs font-bold text-indigo-300">
                                            {emp.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="text-sm font-semibold text-white">{emp.name}</span>
                                    </div>
                                </div>

                                {/* Employee Info */}
                                <div className="space-y-2">
                                    <div>
                                        <p className="text-xs text-gray-500">Email</p>
                                        <p className="text-sm text-gray-300">{emp.email}</p>
                                    </div>
                                    {(emp.department || emp.position) && (
                                        <div className="grid grid-cols-2 gap-3">
                                            {emp.department && (
                                                <div>
                                                    <p className="text-xs text-gray-500">Department</p>
                                                    <p className="text-sm text-gray-400">{emp.department}</p>
                                                </div>
                                            )}
                                            {emp.position && (
                                                <div>
                                                    <p className="text-xs text-gray-500">Position</p>
                                                    <p className="text-sm text-gray-400">{emp.position}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-xs text-gray-500">Joined</p>
                                        <p className="text-sm text-gray-500">
                                            {new Date(emp.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 pt-2 border-t border-gray-800">
                                    <button
                                        className="btn-edit flex-1 text-xs px-3 py-2"
                                        onClick={() => { setEditTarget(emp); setShowModal(true); }}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        className="btn-danger flex-1 text-xs px-3 py-2"
                                        onClick={() => setConfirmDelete({ id: emp.id, name: emp.name })}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center mt-4 sm:mt-6 gap-2 flex-wrap">
                    <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="px-3 py-2 sm:px-3 sm:py-1 rounded-lg bg-gray-800 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                    >
                        Previous
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`w-8 h-8 sm:w-auto sm:px-3 sm:py-1 rounded-lg transition-colors text-xs sm:text-sm ${page === pagination.page
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                    }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        className="px-3 py-2 sm:px-3 sm:py-1 rounded-lg bg-gray-800 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                    >
                        Next
                    </button>
                </div>
            )}

            {showModal && (
                <EmployeeModal
                    employee={editTarget}
                    onSave={handleSave}
                    onClose={() => { setShowModal(false); setEditTarget(null); }}
                />
            )}

            <ConfirmationModal
                isOpen={!!confirmDelete}
                onClose={() => setConfirmDelete(null)}
                onConfirm={() => confirmDelete && handleDelete(confirmDelete.id)}
                title="Delete Employee"
                message={`Are you sure you want to delete employee "${confirmDelete?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </div>
    );
};

export default EmployeesPage;
