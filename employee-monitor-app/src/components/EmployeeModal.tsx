import React, { useState, useEffect } from 'react';
import { User } from '../types/user'
import { Employee, CreateEmployeeDto } from '../types/employee';

interface Props {
    employee: Employee | null;
    onSave: (dto: CreateEmployeeDto) => Promise<void>;
    onClose: () => void;
}

const empty: CreateEmployeeDto = { name: '', email: '', password: '', phone: '', department: '', position: '' };

const EmployeeModal: React.FC<Props> = ({ employee, onSave, onClose }) => {
    const [form, setForm] = useState<CreateEmployeeDto>(empty);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const isEdit = !!employee;

    useEffect(() => {
        if (employee) {
            setForm({ name: employee.name, email: employee.email, password: '', phone: employee.phone || '', department: employee.department || '', position: employee.position || '' });
        } else {
            setForm(empty);
        }
    }, [employee]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm((prev: CreateEmployeeDto) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const payload = { ...form };
            if (isEdit && !payload.password) delete (payload as any).password;
            await onSave(payload);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save employee.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                    <h2 className="text-lg font-bold text-white">
                        {isEdit ? 'Edit Employee' : 'Add Employee'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-xl transition-colors">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {error && (
                        <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">⚠️ {error}</div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Full Name *</label>
                        <input name="name" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email Address *</label>
                        <input name="email" type="email" className="input" placeholder="john@company.com" value={form.email} onChange={handleChange} required />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                            Password {isEdit ? '(leave blank to keep current)' : '*'}
                        </label>
                        <input name="password" type="password" className="input" placeholder="••••••••" value={form.password} onChange={handleChange} required={!isEdit} minLength={6} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Department</label>
                            <input name="department" className="input" placeholder="Engineering" value={form.department} onChange={handleChange} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Position</label>
                            <input name="position" className="input" placeholder="Software Engineer" value={form.position} onChange={handleChange} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Phone</label>
                        <input name="phone" type='numeric' className="input" placeholder="+62 812 3456 7890" value={form.phone} onChange={handleChange} />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 transition-all font-semibold text-sm">Cancel</button>
                        <button type="submit" className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:transform-none" disabled={loading}>
                            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Employee'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeModal;
