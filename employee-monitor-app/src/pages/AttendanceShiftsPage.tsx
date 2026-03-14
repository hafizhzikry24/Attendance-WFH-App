import React, { useEffect, useState, useCallback, useRef } from 'react';
import { attendanceShiftsAPI } from '../api/attendance-shift-api';
import { 
    AttendanceShift, 
    CreateAttendanceShiftDto, 
    UpdateAttendanceShiftDto 
} from '../types/attendance-shift';
import AttendanceShiftModal from '../components/AttendanceShiftModal';
import AssignEmployeesModal from '../components/AssignEmployeesModal';
import ConfirmationModal from '../components/ConfirmationModal';
import { toast } from 'react-toastify';

const AttendanceShiftsPage: React.FC = () => {
    const [shifts, setShifts] = useState<AttendanceShift[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<{ id: number, name: string } | null>(null);
    const [editTarget, setEditTarget] = useState<AttendanceShift | null>(null);
    const [assignTarget, setAssignTarget] = useState<AttendanceShift | null>(null);
    const [saving, setSaving] = useState(false);
    const [assigning, setAssigning] = useState(false);
    const [search, setSearch] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const isLoadingRef = useRef(false);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchQuery(search);
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [search]);

    const loadShifts = useCallback(async (searchTerm?: string, page: number = 1) => {
        if (isLoadingRef.current) return;

        isLoadingRef.current = true;
        setLoading(true);
        try {
            const params = {
                page,
                limit: pagination.limit,
                ...(searchTerm && { search: searchTerm })
            };
            const { data } = await attendanceShiftsAPI.getAll(params);
            if (data.success && data.data) {
                setShifts(data.data.items);
                setPagination({
                    page: data.data.page,
                    limit: data.data.limit,
                    total: data.data.total,
                    totalPages: data.data.totalPages,
                });
            } else {
                toast.error(data.message || 'Failed to load attendance shifts');
            }
        } catch (error) {
            toast.error('Failed to load attendance shifts');
            console.error('Error loading shifts:', error);
        } finally {
            setLoading(false);
            isLoadingRef.current = false;
        }
    }, [pagination.limit]);

    useEffect(() => {
        loadShifts(searchQuery);
    }, [searchQuery, loadShifts]);

    const handleCreate = () => {
        setEditTarget(null);
        setShowModal(true);
    };

    const handleEdit = (shift: AttendanceShift) => {
        setEditTarget(shift);
        setShowModal(true);
    };

    const handleSave = async (formData: CreateAttendanceShiftDto | UpdateAttendanceShiftDto) => {
        setSaving(true);
        try {
            if (editTarget) {
                const { data } = await attendanceShiftsAPI.update(editTarget.id, formData);
                if (data.success) {
                    toast.success('Attendance shift updated successfully');
                    setShowModal(false);
                    loadShifts();
                } else {
                    toast.error(data.message || 'Failed to update attendance shift');
                }
            } else {
                const { data } = await attendanceShiftsAPI.create(formData as CreateAttendanceShiftDto);
                if (data.success) {
                    toast.success('Attendance shift created successfully');
                    setShowModal(false);
                    loadShifts(searchQuery);
                } else {
                    toast.error(data.message || 'Failed to create attendance shift');
                }
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (shift: AttendanceShift) => {
        setConfirmDelete({ id: shift.id, name: shift.name });
    };

    const confirmDeleteShift = async () => {
        if (!confirmDelete) return;

        setSaving(true);
        try {
            const { data } = await attendanceShiftsAPI.remove(confirmDelete.id);
            if (data.success) {
                toast.success('Attendance shift deleted successfully');
                loadShifts(searchQuery, pagination.page);
            } else {
                toast.error(data.message || 'Failed to delete attendance shift');
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
            toast.error(errorMessage);
        } finally {
            setSaving(false);
            setConfirmDelete(null);
        }
    };

    const handleAssignEmployees = (shift: AttendanceShift) => {
        setAssignTarget(shift);
        setShowAssignModal(true);
    };

    const handleAssign = async (employeeIds: number[]) => {
        if (!assignTarget) return;

        setAssigning(true);
        try {
            const { data } = await attendanceShiftsAPI.assignEmployees(assignTarget.id, { employee_ids: employeeIds });
            if (data.success) {
                toast.success(`${employeeIds.length} employee(s) assigned to shift successfully`);
                setShowAssignModal(false);
                loadShifts(searchQuery, pagination.page);
            } else {
                toast.error(data.message || 'Failed to assign employees to shift');
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
            toast.error(errorMessage);
        } finally {
            setAssigning(false);
        }
    };

    const handleRemoveEmployee = async (shiftId: number, employeeId: number, employeeName: string) => {
        if (!window.confirm(`Are you sure you want to remove ${employeeName} from this shift?`)) {
            return;
        }

        setSaving(true);
        try {
            const { data } = await attendanceShiftsAPI.removeEmployeeFromShift(shiftId, employeeId);
            if (data.success) {
                toast.success('Employee removed from shift successfully');
                loadShifts(searchQuery, pagination.page);
            } else {
                toast.error(data.message || 'Failed to remove employee from shift');
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, page: newPage }));
        loadShifts(searchQuery, newPage);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatTime = (timeString: string) => {
        return timeString; // Already in HH:MM format
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Attendance Shifts</h1>
                    <p className="text-gray-400 text-sm mt-1">{pagination.total} total shifts</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all"
                >
                    ＋ Add Shift
                </button>
            </div>

            {/* Search */}
            <div className="mb-5">
                <input
                    type="text"
                    className="input max-w-sm"
                    placeholder="🔍  Search by shift name…"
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
            ) : shifts.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                    <div className="text-5xl mb-4">🕐</div>
                    <h3 className="text-white font-semibold mb-1">
                        {searchQuery ? 'No shifts found for your search' : 'No attendance shifts found'}
                    </h3>
                    <p className="text-sm">
                        {searchQuery ? 'Try a different search term' : 'Create a new shift to get started.'}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-800">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-800/50">
                                {['#', 'Shift Name', 'Check In', 'Check Out', 'Period', 'Assigned Employees', 'Actions'].map(h => (
                                    <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-gray-900 divide-y divide-gray-800">
                            {shifts.map((shift: AttendanceShift, i: number) => (
                                <tr key={shift.id} className="hover:bg-gray-800/30 transition-colors">
                                    <td className="px-5 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-semibold text-white">{shift.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-300">{formatTime(shift.check_in_time)}</td>
                                    <td className="px-5 py-4 text-sm text-gray-300">{formatTime(shift.check_out_time)}</td>
                                    <td className="px-5 py-4 text-sm text-gray-400">
                                        {formatDate(shift.start_date)} - {formatDate(shift.end_date)}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="badge bg-indigo-500/15 text-indigo-400">
                                                {shift.shiftAttendanceEmployees?.length || 0} employees
                                            </span>
                                            <button
                                                className="text-indigo-400 hover:text-indigo-300 text-sm"
                                                onClick={() => handleAssignEmployees(shift)}
                                                title="Assign employees"
                                            >
                                                Manage
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                className="btn-edit"
                                                onClick={() => handleEdit(shift)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="btn-danger"
                                                onClick={() => handleDelete(shift)}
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

            {/* Modals */}
            {showModal && (
                <AttendanceShiftModal
                    show={showModal}
                    onClose={() => setShowModal(false)}
                    onSave={handleSave}
                    editTarget={editTarget}
                    loading={saving}
                />
            )}

            {showAssignModal && (
                <AssignEmployeesModal
                    show={showAssignModal}
                    onClose={() => setShowAssignModal(false)}
                    onAssign={handleAssign}
                    shift={assignTarget}
                    loading={assigning}
                />
            )}

            <ConfirmationModal
                isOpen={!!confirmDelete}
                onClose={() => setConfirmDelete(null)}
                onConfirm={confirmDeleteShift}
                title="Delete Attendance Shift"
                message={`Are you sure you want to delete the attendance shift "${confirmDelete?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </div>
    );
};

export default AttendanceShiftsPage;
