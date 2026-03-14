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
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Employees</h1>
                    <p className="text-gray-400 text-sm mt-1">{pagination.total} total members</p>
                </div>
                <button
                    onClick={() => { setEditTarget(null); setShowModal(true); }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
                >
                    ＋ Add Employee
                </button>
            </div>

            {/* Search */}
            <div className="mb-5">
                <input
                    type="text"
                    className="input max-w-sm"
                    placeholder="🔍  Search by name, email, department…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <svg className="animate-spin h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                </div>
            ) : employees.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                    <div className="text-5xl mb-4">👥</div>
                    <h3 className="text-white font-semibold mb-1">
                        {search ? 'No employees found for your search' : 'No employees found'}
                    </h3>
                    <p className="text-sm">
                        {search ? 'Try a different search term' : 'Add a new employee to get started.'}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-800">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-800/50">
                                {['#', 'Name', 'Email', 'Department', 'Position', 'Role', 'Joined', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-gray-900 divide-y divide-gray-800">
                            {employees.map((emp, i) => (
                                <tr key={emp.id} className="hover:bg-gray-800/30 transition-colors">
                                    <td className="px-5 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-300">
                                                {emp.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-semibold text-white">{emp.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-300">{emp.email}</td>
                                    <td className="px-5 py-4 text-sm text-gray-400">{emp.department || '—'}</td>
                                    <td className="px-5 py-4 text-sm text-gray-400">{emp.position || '—'}</td>
                                    <td className="px-5 py-4">
                                        <span className="badge bg-indigo-500/15 text-indigo-400">
                                            Employee
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-500">
                                        {new Date(emp.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                className="btn-edit"
                                                onClick={() => { setEditTarget(emp); setShowModal(true); }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="btn-danger"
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
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center mt-6 gap-2">
                    <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="px-3 py-1 rounded-lg bg-gray-800 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                    >
                        Previous
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`px-3 py-1 rounded-lg transition-colors ${page === pagination.page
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
                        className="px-3 py-1 rounded-lg bg-gray-800 text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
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
