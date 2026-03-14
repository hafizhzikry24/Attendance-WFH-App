import React, { useEffect, useState } from 'react';
import { employeesAPI } from '../api/employee-api';
import { Employee } from '../types/employee';
import { AttendanceShift } from '../types/attendance-shift';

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
    const [search, setSearch] = useState('');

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

    const loadEmployees = async () => {
        setLoadingEmployees(true);
        try {
            const { data } = await employeesAPI.getAll({ limit: 10 }); // Get all employees
            if (data.success && data.data) {
                setEmployees(data.data.items);
            }
        } catch (error) {
            console.error('Failed to load employees:', error);
        } finally {
            setLoadingEmployees(false);
        }
    };

    const handleEmployeeToggle = (employeeId: number) => {
        setSelectedEmployees(prev => 
            prev.includes(employeeId)
                ? prev.filter(id => id !== employeeId)
                : [...prev, employeeId]
        );
    };

    const handleSelectAll = () => {
        const filteredEmployeeIds = filteredEmployees.map(emp => emp.id);
        const allSelected = filteredEmployeeIds.every(id => selectedEmployees.includes(id));
        
        if (allSelected) {
            setSelectedEmployees(prev => 
                prev.filter(id => !filteredEmployeeIds.includes(id))
            );
        } else {
            setSelectedEmployees(prev => [
                ...prev.filter(id => !filteredEmployeeIds.includes(id)),
                ...filteredEmployeeIds
            ]);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAssign(selectedEmployees);
    };

    const filteredEmployees = employees.filter(employee =>
        employee.name.toLowerCase().includes(search.toLowerCase()) ||
        employee.email.toLowerCase().includes(search.toLowerCase()) ||
        (employee.department && employee.department.toLowerCase().includes(search.toLowerCase()))
    );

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
                    {loadingEmployees && (
                        <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">⚠️ Loading employees...</div>
                    )}

                    <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-xl">
                        <div className="p-3 border-b border-gray-200">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filteredEmployees.length > 0 && 
                                        filteredEmployees.every(emp => selectedEmployees.includes(emp.id))}
                                    onChange={handleSelectAll}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Select All ({filteredEmployees.length} employees)</span>
                            </label>
                        </div>

                        <div className="max-h-60 overflow-y-auto">
                            {filteredEmployees.length === 0 ? (
                                <div className="p-4 text-center text-gray-500">
                                    <div className="text-5xl mb-4">👥</div>
                                    <h3 className="text-white font-semibold mb-1">No employees found</h3>
                                    <p className="text-sm text-gray-400">Try adjusting your search criteria</p>
                                </div>
                            ) : (
                                filteredEmployees.map(employee => {
                                    const isAlreadyAssigned = alreadyAssignedIds.includes(employee.id);
                                    return (
                                        <div key={employee.id} className="p-3 border-b border-gray-100 hover:bg-gray-400">
                                            <label className="flex items-center space-x-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedEmployees.includes(employee.id)}
                                                    onChange={() => handleEmployeeToggle(employee.id)}
                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2">
                                                        <span className={`font-semibold text-sm ${
                                                                isAlreadyAssigned ? 'text-gray-400' : 'text-white'
                                                            }`}>
                                                            {employee.name}
                                                        </span>
                                                        {isAlreadyAssigned && (
                                                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                                                Already assigned
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={`text-xs ${
                                                                isAlreadyAssigned ? 'text-gray-400' : 'text-gray-500'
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
                    </div>

                    <div className="flex gap-3 pt-2 px-6">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-all font-semibold text-sm"
                        />
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                            disabled={loading || selectedEmployees.length === 0}
                        >
                            {loading ? 'Assigning...' : `Assign ${selectedEmployees.length} Employee(s)`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignEmployeesModal;
