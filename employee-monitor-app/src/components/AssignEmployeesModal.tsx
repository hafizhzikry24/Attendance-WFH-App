import React, { useEffect, useState, useCallback, useRef } from 'react';
import { employeesAPI } from '../api/employee-api';
import { Employee } from '../types/employee';
import { AttendanceShift } from '../types/attendance-shift';
import { toast } from 'react-toastify';

interface AssignEmployeesModalProps {
    show: boolean;
    onClose: () => void;
    onAssign: (employeeIds: number[]) => void;
    shift: AttendanceShift | null;
    loading?: boolean;
}

const AssignEmployeesModal: React.FC<AssignEmployeesModalProps> = ({
    show,
    onClose,
    onAssign,
    shift,
    loading = false,
}) => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
    const [loadingEmployees, setLoadingEmployees] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [search, setSearch] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const isLoadingRef = useRef(false);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (show) {
            loadEmployees();
        }
    }, [show]);

    useEffect(() => {
        if (shift && shift.shiftAttendanceEmployees) {
            const alreadyAssignedIds = shift.shiftAttendanceEmployees.map(
                assignment => assignment.employee_id
            );
            setSelectedEmployees(alreadyAssignedIds);
        } else {
            setSelectedEmployees([]);
        }
    }, [shift, show]);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery !== search) {
                setSearchQuery(search);
                setPage(1);
                setEmployees([]);
                setHasMore(true);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [search]);

    // Load employees when search query or page changes
    useEffect(() => {
        if (show) {
            loadEmployees(true);
        }
    }, [searchQuery, page]);

    const loadEmployees = async (reset: boolean = false) => {
        if (isLoadingRef.current) return;
        
        isLoadingRef.current = true;
        
        if (reset) {
            setLoadingEmployees(true);
        } else {
            setLoadingMore(true);
        }

        try {
            const currentPage = reset ? 1 : page;
            const params = {
                page: currentPage,
                limit: 20, // Increased limit for better UX
                ...(searchQuery && { search: searchQuery })
            };
            
            const { data } = await employeesAPI.getAll(params);
            if (data.success && data.data?.items) {
                const items = data.data.items;
                if (reset) {
                    setEmployees(items);
                } else {
                    setEmployees(prev => [...prev, ...items]);
                }
                
                setTotal(data.data.total || 0);
                setHasMore((data.data.page || 1) < (data.data.totalPages || 1));
                
                if (!reset) {
                    setPage(prev => prev + 1);
                }
            }
        } catch (error) {
            console.error('Failed to load employees:', error);
            toast.error('Failed to load employees');
        } finally {
            setLoadingEmployees(false);
            setLoadingMore(false);
            isLoadingRef.current = false;
        }
    };

    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const element = e.currentTarget;
        if (element.scrollHeight - element.scrollTop <= element.clientHeight + 100) {
            if (hasMore && !isLoadingRef.current && !loadingMore) {
                loadEmployees(false);
            }
        }
    }, [hasMore, loadingMore]);

    const handleEmployeeToggle = (employeeId: number) => {
        setSelectedEmployees(prev => 
            prev.includes(employeeId)
                ? prev.filter(id => id !== employeeId)
                : [...prev, employeeId]
        );
    };

    const handleSelectAll = () => {
        const allEmployeeIds = employees.map(emp => emp.id);
        const allSelected = allEmployeeIds.every(id => selectedEmployees.includes(id));
        
        if (allSelected) {
            setSelectedEmployees(prev => 
                prev.filter(id => !allEmployeeIds.includes(id))
            );
        } else {
            setSelectedEmployees(prev => [
                ...prev.filter(id => !allEmployeeIds.includes(id)),
                ...allEmployeeIds
            ]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAssign(selectedEmployees);
    };

    const alreadyAssignedIds = shift?.shiftAttendanceEmployees?.map(
        assignment => assignment.employee_id
    ) || [];

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                    <h2 className="text-lg font-bold text-white">
                        {shift?.name ? `Manage Employees - ${shift.name}` : 'Assign Employees to Shift'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-xl transition-colors">✕</button>
                </div>

                {/* Search */}
                <div className="px-6 py-3">
                    <input
                        type="text"
                        placeholder="🔍 Search employees..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input max-w-sm"
                    />
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {loadingEmployees && employees.length === 0 ? (
                        <div className="px-4 py-3 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400 text-sm">🔍 Loading employees...</div>
                    ) : null}

                    <div className="max-h-80 overflow-y-auto border border-gray-700 rounded-xl" onScroll={handleScroll} ref={listRef}>
                        <div className="p-3 border-b border-gray-700 sticky top-0 bg-gray-900">
                            <label className="flex items-center justify-between cursor-pointer">
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="checkbox"
                                        checked={employees.length > 0 && 
                                            employees.every(emp => selectedEmployees.includes(emp.id))}
                                        onChange={handleSelectAll}
                                        className="rounded border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-gray-800"
                                    />
                                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
                                        Select All ({employees.length} of {total} employees)
                                    </span>
                                </div>
                                {searchQuery && (
                                    <span className="text-xs text-gray-500">Searching: "{searchQuery}"</span>
                                )}
                            </label>
                        </div>

                        <div className="divide-y divide-gray-700">
                            {employees.length === 0 && !loadingEmployees ? (
                                <div className="p-8 text-center text-gray-500">
                                    <div className="text-5xl mb-4">👥</div>
                                    <h3 className="text-white font-semibold mb-1">No employees found</h3>
                                    <p className="text-sm text-gray-400">
                                        {searchQuery ? 'Try adjusting your search criteria' : 'No employees available'}
                                    </p>
                                </div>
                            ) : (
                                employees.map(employee => {
                                    const isAlreadyAssigned = alreadyAssignedIds.includes(employee.id);
                                    return (
                                        <div key={employee.id} className="p-3 hover:bg-gray-800 transition-colors">
                                            <label className="flex items-center space-x-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedEmployees.includes(employee.id)}
                                                    onChange={() => handleEmployeeToggle(employee.id)}
                                                    className="rounded border-gray-600 text-indigo-600 focus:ring-indigo-500 bg-gray-800"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center space-x-2">
                                                        <span className={`font-semibold text-sm truncate ${
                                                                isAlreadyAssigned ? 'text-gray-400' : 'text-white'
                                                            }`}>
                                                            {employee.name}
                                                        </span>
                                                        {isAlreadyAssigned && (
                                                            <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full">
                                                                Already assigned
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={`text-xs truncate ${
                                                            isAlreadyAssigned ? 'text-gray-500' : 'text-gray-400'
                                                        }`}>
                                                        {employee.email}
                                                        {employee.department && ` • ${employee.department}`}
                                                    </div>
                                                </div>
                                            </label>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Load More Indicator */}
                        {loadingMore && (
                            <div className="p-4 text-center">
                                <svg className="animate-spin h-5 w-5 text-indigo-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                </svg>
                                <p className="text-xs text-gray-400 mt-2">Loading more employees...</p>
                            </div>
                        )}

                        {/* End of Results */}
                        {!hasMore && employees.length > 0 && (
                            <div className="p-4 text-center text-xs text-gray-500 border-t border-gray-700">
                                Showing {employees.length} of {total} employees
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 pt-4 px-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-all font-semibold text-sm"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-all font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading || selectedEmployees.length === 0}
                        >
                            {loading ? 'Assigning...' : `Assign ${selectedEmployees.length} Employee${selectedEmployees.length !== 1 ? 's' : ''}`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignEmployeesModal;
