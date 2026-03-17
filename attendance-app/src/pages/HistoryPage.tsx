import React, { useEffect, useState } from 'react';
import { attendanceAPI, UPLOADS_URL } from '../api';
import { Attendance } from '../types';
import { toast } from 'react-toastify';

const HistoryPage: React.FC = () => {
    const [records, setRecords] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        attendanceAPI.getMyAttendances()
            .then(({ data }) => {
                if (data.success) {
                    setRecords(data.data);
                } else {
                    toast.error(data.message || 'Failed to load attendance history.');
                }
            })
            .catch(() => toast.error('Failed to load attendance history.'))
            .finally(() => setLoading(false));
    }, []);

    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
        });
    };

    const checkIfLate = (checkTime: string, shiftTime: string) => {
        if (!checkTime || !shiftTime) return false;
        
        const checkDateTime = new Date(checkTime);
        const [hours, minutes] = shiftTime.split(':');
        const shiftDateTime = new Date(checkDateTime);
        shiftDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        // Check if check-in is after shift start time (no grace period)
        return checkDateTime.getTime() > shiftDateTime.getTime();
    };

    const now = new Date();
    const recordsArray = Array.isArray(records) ? records : [];
    const thisMonth = recordsArray.filter(r => {
        const d = new Date(r.check_in_time);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    return (
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
            <div className="mb-4 sm:mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-white">Attendance History</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">A complete record of your WFH check-ins.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="card text-center py-3 sm:py-4">
                    <div className="text-2xl sm:text-3xl font-bold text-indigo-400">{records.length}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Total attendance</div>
                </div>
                <div className="card text-center py-3 sm:py-4">
                    <div className="text-2xl sm:text-3xl font-bold text-emerald-400">{thisMonth}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">This Month</div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-12 sm:py-16">
                    <svg className="animate-spin h-6 w-6 sm:h-8 sm:w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                </div>
            ) : records.length === 0 ? (
                <div className="text-center py-12 sm:py-16 text-gray-500">
                    <div className="text-4xl sm:text-5xl mb-4">📭</div>
                    <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">No attendance records yet</h3>
                    <p className="text-xs sm:text-sm">Submit your first check-in to see it here.</p>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-hidden rounded-2xl border border-gray-800">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1250px]">
                            <thead>
                                <tr className="bg-gray-800/50">
                                    <th className="w-16 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">#</th>
                                    <th className="w-48 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Shift</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In Photo</th>
                                    <th className="w-40 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out Photo</th>
                                    <th className="w-40 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out</th>
                                    <th className="w-64 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In Address</th>
                                    <th className="w-64 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out Address</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="w-48 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-800">
                                {recordsArray.map((r, i) => (
                                    <tr key={r.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-4 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                        {/* Shift */}
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                                    {r.shift?.name || 'General'}
                                                </span>
                                            </div>
                                        </td>
                                        {/* Check In Photo */}
                                        <td className="px-4 py-4">
                                            {r.photo_path ? (
                                                <a href={`${UPLOADS_URL}/${r.photo_path}`} target="_blank" rel="noreferrer">
                                                    <img
                                                        src={`${UPLOADS_URL}/${r.photo_path}`}
                                                        alt="check-in proof"
                                                        className="w-12 h-12 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform"
                                                    />
                                                </a>
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Check In Time */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check In</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-sm font-medium text-indigo-300 whitespace-nowrap">{formatDateTime(r.check_in_time)}</div>
                                                    {r.shift?.check_in_time && checkIfLate(r.check_in_time, r.shift.check_in_time) && (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                            Late
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        {/* Check Out Photo */}
                                        <td className="px-4 py-4">
                                            {r.check_out_photo_path ? (
                                                <a href={`${UPLOADS_URL}/${r.check_out_photo_path}`} target="_blank" rel="noreferrer">
                                                    <img
                                                        src={`${UPLOADS_URL}/${r.check_out_photo_path}`}
                                                        alt="check-out proof"
                                                        className="w-12 h-12 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform"
                                                    />
                                                </a>
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Check Out Time */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check Out</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-sm font-medium text-rose-300 whitespace-nowrap">{formatDateTime(r.check_out_time)}</div>
                                                    {r.check_out_time && r.shift?.check_out_time && checkIfLate(r.check_out_time, r.shift.check_out_time) && (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                            Late
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        {/* Check In Address */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check In Address</div>
                                                <div className="text-sm text-gray-400 break-words" title={r.address || ''}>
                                                    📍 {r.address || '—'}
                                                </div>
                                            </div>
                                        </td>
                                        {/* Check Out Address */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check Out Address</div>
                                                <div className="text-sm text-gray-400 break-words" title={r.check_out_address || ''}>
                                                    📍 {r.check_out_address || '—'}
                                                </div>
                                            </div>
                                        </td>
                                        {/* Status */}
                                        <td className="px-4 py-4">
                                            <span className="badge bg-emerald-500/15 text-emerald-400">{r.status || 'WFH'}</span>
                                        </td>
                                        {/* Notes */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Notes</div>
                                                <div className="text-sm text-gray-400 break-words">
                                                    {r.check_out_notes || r.notes || '—'}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    </div>

                    {/* Mobile Cards */}
                    <div className="sm:hidden space-y-4">
                        {recordsArray.map((r, i) => (
                            <div key={r.id} className="card p-4 space-y-3">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500 font-semibold">#{i + 1}</span>
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                        {r.shift?.name || 'General'}
                                    </span>
                                </div>

                                {/* Photos */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Check In</p>
                                        {r.photo_path ? (
                                            <a href={`${UPLOADS_URL}/${r.photo_path}`} target="_blank" rel="noreferrer">
                                                <img
                                                    src={`${UPLOADS_URL}/${r.photo_path}`}
                                                    alt="check-in proof"
                                                    className="w-full h-20 object-cover rounded-lg border border-gray-700"
                                                />
                                            </a>
                                        ) : (
                                            <div className="w-full h-20 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Check Out</p>
                                        {r.check_out_photo_path ? (
                                            <a href={`${UPLOADS_URL}/${r.check_out_photo_path}`} target="_blank" rel="noreferrer">
                                                <img
                                                    src={`${UPLOADS_URL}/${r.check_out_photo_path}`}
                                                    alt="check-out proof"
                                                    className="w-full h-20 object-cover rounded-lg border border-gray-700"
                                                />
                                            </a>
                                        ) : (
                                            <div className="w-full h-20 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                        )}
                                    </div>
                                </div>

                                {/* Times */}
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <p className="text-gray-500">Check In</p>
                                        <div className="flex items-center gap-2">
                                            <p className="text-indigo-300 font-medium">{formatDateTime(r.check_in_time)}</p>
                                            {r.shift?.check_in_time && checkIfLate(r.check_in_time, r.shift.check_in_time) && (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                    Late
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Check Out</p>
                                        <div className="flex items-center gap-2">
                                            <p className="text-rose-300 font-medium">{r.check_out_time ? formatDateTime(r.check_out_time) : '—'}</p>
                                            {r.check_out_time && r.shift?.check_out_time && checkIfLate(r.check_out_time, r.shift.check_out_time) && (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                    Late
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Addresses */}
                                <div className="space-y-2">
                                    <div>
                                        <p className="text-xs text-gray-500">Check In Address</p>
                                        <p className="text-xs text-gray-400 truncate">{r.address || '—'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Check Out Address</p>
                                        <p className="text-xs text-gray-400 truncate">{r.check_out_address || '—'}</p>
                                    </div>
                                </div>

                                {/* Notes */}
                                {(r.check_out_notes || r.notes) && (
                                    <div>
                                        <p className="text-xs text-gray-500">Notes</p>
                                        <p className="text-xs text-gray-400">{r.check_out_notes || r.notes}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default HistoryPage;
