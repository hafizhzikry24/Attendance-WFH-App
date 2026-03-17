import React, { useEffect, useState } from 'react';
import { attendanceAPI, UPLOADS_URL } from '../api';
import { Attendance } from '../types';

const HistoryPage: React.FC = () => {
    const [records, setRecords] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        attendanceAPI.getMyAttendances()
            .then(({ data }) => {
                if (data.success) {
                    setRecords(data.data);
                } else {
                    setError(data.message || 'Failed to load attendance history.');
                }
            })
            .catch(() => setError('Failed to load attendance history.'))
            .finally(() => setLoading(false));
    }, []);

    const formatDateTime = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
        });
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

            {error && (
                <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                    ⚠️ {error}
                </div>
            )}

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
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-800/50">
                                    {['#', 'Check In Photo', 'Check In', 'Check Out Photo', 'Check Out', 'Check In Address', 'Check Out Address', 'Status', 'Notes'].map(h => (
                                        <th key={h} className="px-3 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-800">
                                {recordsArray.map((r, i) => (
                                    <tr key={r.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-3 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                        {/* Check In Photo */}
                                        <td className="px-3 py-4">
                                            {r.photo_path ? (
                                                <a href={`${UPLOADS_URL}/${r.photo_path}`} target="_blank" rel="noreferrer">
                                                    <img
                                                        src={`${UPLOADS_URL}/${r.photo_path}`}
                                                        alt="check-in proof"
                                                        className="w-10 h-10 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform"
                                                    />
                                                </a>
                                            ) : (
                                                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Check In Time */}
                                        <td className="px-3 py-4 text-sm text-gray-200">
                                            <div className="font-medium text-indigo-300">In: {formatDateTime(r.check_in_time)}</div>
                                        </td>
                                        {/* Check Out Photo */}
                                        <td className="px-3 py-4">
                                            {r.check_out_photo_path ? (
                                                <a href={`${UPLOADS_URL}/${r.check_out_photo_path}`} target="_blank" rel="noreferrer">
                                                    <img
                                                        src={`${UPLOADS_URL}/${r.check_out_photo_path}`}
                                                        alt="check-out proof"
                                                        className="w-10 h-10 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform"
                                                    />
                                                </a>
                                            ) : (
                                                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Check Out Time */}
                                        <td className="px-3 py-4 text-sm text-gray-200">
                                            <div className="text-rose-300">Out: {formatDateTime(r.check_out_time)}</div>
                                        </td>
                                        {/* Check In Address */}
                                        <td className="px-3 py-4 text-sm text-gray-400 max-w-xs">
                                            <div className="truncate" title={r.address || ''}>
                                                📍 {r.address || '—'}
                                            </div>
                                        </td>
                                        {/* Check Out Address */}
                                        <td className="px-3 py-4 text-sm text-gray-400 max-w-xs">
                                            <div className="truncate" title={r.check_out_address || ''}>
                                                📍 {r.check_out_address || '—'}
                                            </div>
                                        </td>
                                        {/* Status */}
                                        <td className="px-3 py-4">
                                            <span className="badge bg-emerald-500/15 text-emerald-400">{r.status || 'WFH'}</span>
                                        </td>
                                        {/* Notes */}
                                        <td className="px-3 py-4 text-sm text-gray-400 max-w-xs truncate">
                                            {r.check_out_notes || r.notes || '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card Layout */}
                    <div className="sm:hidden space-y-3">
                        {recordsArray.map((r, i) => (
                            <div key={r.id} className="card p-4 space-y-3">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-gray-500">#{i + 1}</span>
                                    <span className="badge bg-emerald-500/15 text-emerald-400 text-xs">{r.status || 'WFH'}</span>
                                </div>

                                {/* Photos */}
                                <div className="flex gap-3">
                                    <div className="flex-1">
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
                                    <div className="flex-1">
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
                                        <p className="text-indigo-300 font-medium">{formatDateTime(r.check_in_time)}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500">Check Out</p>
                                        <p className="text-rose-300 font-medium">{formatDateTime(r.check_out_time)}</p>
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
