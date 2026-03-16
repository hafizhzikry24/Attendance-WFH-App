import React, { useEffect, useState } from 'react';
import { 
    AttendanceShift, 
    CreateAttendanceShiftDto, 
    UpdateAttendanceShiftDto 
} from '../types/attendance-shift';

interface AttendanceShiftModalProps {
    show: boolean;
    onClose: () => void;
    onSave: (shift: CreateAttendanceShiftDto | UpdateAttendanceShiftDto) => void;
    editTarget?: AttendanceShift | null;
    loading?: boolean;
}

const AttendanceShiftModal: React.FC<AttendanceShiftModalProps> = ({
    show,
    onClose,
    onSave,
    editTarget,
    loading = false,
}) => {
    const [formData, setFormData] = useState<CreateAttendanceShiftDto>({
        name: '',
        check_in_time: '',
        check_out_time: '',
        start_date: '',
        end_date: '',
    });

    const [errors, setErrors] = useState<Partial<CreateAttendanceShiftDto>>({});

    useEffect(() => {
        if (editTarget) {
            setFormData({
                name: editTarget.name,
                check_in_time: editTarget.check_in_time,
                check_out_time: editTarget.check_out_time,
                start_date: editTarget.start_date,
                end_date: editTarget.end_date,
            });
        } else {
            setFormData({
                name: '',
                check_in_time: '',
                check_out_time: '',
                start_date: '',
                end_date: '',
            });
        }
        setErrors({});
    }, [editTarget, show]);

    const validateForm = (): boolean => {
        const newErrors: Partial<CreateAttendanceShiftDto> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Shift name is required';
        }

        if (!formData.check_in_time) {
            newErrors.check_in_time = 'Check in time is required';
        } else if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.check_in_time)) {
            newErrors.check_in_time = 'Invalid time format (use HH:MM)';
        }

        if (!formData.check_out_time) {
            newErrors.check_out_time = 'Check out time is required';
        } else if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.check_out_time)) {
            newErrors.check_out_time = 'Invalid time format (use HH:MM)';
        }

        if (!formData.start_date) {
            newErrors.start_date = 'Start date is required';
        }

        if (!formData.end_date) {
            newErrors.end_date = 'End date is required';
        } else if (formData.start_date && new Date(formData.end_date) < new Date(formData.start_date)) {
            newErrors.end_date = 'End date must be after start date';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSave(formData);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name as keyof CreateAttendanceShiftDto]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                    <h2 className="text-lg font-bold text-white">
                        {editTarget ? 'Edit Attendance Shift' : 'Create Attendance Shift'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-xl transition-colors">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Shift Name *</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="input"
                            placeholder="e.g., Morning Shift"
                        />
                        {errors.name && (
                            <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Check In Time *</label>
                        <input
                            type="time"
                            name="check_in_time"
                            value={formData.check_in_time}
                            onChange={handleChange}
                            className="input"
                        />
                        {errors.check_in_time && (
                            <p className="text-red-500 text-sm mt-1">{errors.check_in_time}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Check Out Time *</label>
                        <input
                            type="time"
                            name="check_out_time"
                            value={formData.check_out_time}
                            onChange={handleChange}
                            className="input"
                        />
                        {errors.check_out_time && (
                            <p className="text-red-500 text-sm mt-1">{errors.check_out_time}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Start Date *</label>
                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                                className="input"
                            />
                            {errors.start_date && (
                                <p className="text-red-500 text-sm mt-1">{errors.start_date}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">End Date *</label>
                            <input
                                type="date"
                                name="end_date"
                                value={formData.end_date}
                                onChange={handleChange}
                                className="input"
                            />
                            {errors.end_date && (
                                <p className="text-red-500 text-sm mt-1">{errors.end_date}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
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
                            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:transform-none" 
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : (editTarget ? 'Update Shift' : 'Create Shift')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AttendanceShiftModal;
