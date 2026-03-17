import React, { useEffect, useState, useCallback, useRef } from 'react';
import { attendancesAPI, UPLOADS_URL } from '../api/attendance-api';
import { Attendance } from '../types/attendance';
import { toast } from 'react-toastify';

const AttendancesPage: React.FC = () => {
    const [records, setRecords] = useState<Attendance[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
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

    const loadRecords = useCallback(async (searchTerm?: string, page: number = 1) => {
        if (isLoadingRef.current) return; // Prevent duplicate calls

        isLoadingRef.current = true;
        setLoading(true);

        try {
            const params = {
                page,
                limit: pagination.limit,
                ...(searchTerm && { search: searchTerm })
            };
            const { data } = await attendancesAPI.getAll(params);

            if (data.success && data.data) {
                setRecords(data.data.items);
                setPagination({
                    page: data.data.page,
                    limit: data.data.limit,
                    total: data.data.total,
                    totalPages: data.data.totalPages,
                });
            } else {
                toast.error(data.message || 'Failed to load attendance records.');
            }
        } catch (error) {
            toast.error('Failed to load attendance records.');
        } finally {
            setLoading(false);
            isLoadingRef.current = false;
        }
    }, [pagination.limit]);

    useEffect(() => {
        loadRecords(searchQuery);
    }, [searchQuery]);

    const handlePageChange = (newPage: number) => {
        setPagination(prev => ({ ...prev, page: newPage }));
        loadRecords(searchQuery, newPage);
    };

    const formatDateTime = (iso: string) =>
        new Date(iso).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

    const checkIfLate = (checkTime: string, shiftTime: string) => {
        if (!checkTime || !shiftTime) return false;
        
        const checkDateTime = new Date(checkTime);
        const [hours, minutes] = shiftTime.split(':');
        const shiftDateTime = new Date(checkDateTime);
        shiftDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        // Check if check-in is after shift start time (no grace period)
        return checkDateTime.getTime() > shiftDateTime.getTime();
    };

    const today = pagination.total > 0 ? records.filter(r => new Date(r.check_in_time).toDateString() === new Date().toDateString()).length : 0;

    return (
        <div className="max-w-6xl mx-auto px-4 py-4 sm:py-8">
            <div className="mb-4 sm:mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-white">Attendance Records</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{pagination.total} total records</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="card text-center py-3 sm:py-4">
                    <div className="text-2xl sm:text-3xl font-bold text-indigo-400">{pagination.total}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Total Records</div>
                </div>
                <div className="card text-center py-3 sm:py-4">
                    <div className="text-2xl sm:text-3xl font-bold text-emerald-400">{today}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Today</div>
                </div>
                <div className="card text-center py-3 sm:py-4">
                    <div className="text-2xl sm:text-3xl font-bold text-violet-400">
                        {[...new Set(records.map(r => r.employee_id))].length}
                    </div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Unique Employees</div>
                </div>
            </div>

            <div className="mb-4 sm:mb-5">
                <input type="text" className="input max-w-sm w-full sm:max-w-sm text-sm" placeholder="🔍  Search by employee name or email…" value={search} onChange={e => setSearch(e.target.value)} />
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
                    <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">No records found</h3>
                </div>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-hidden rounded-2xl border border-gray-800">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1450px]">
                            <thead>
                                <tr className="bg-gray-800/50">
                                    <th className="w-16 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">#</th>
                                    <th className="w-48 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Shift</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In Photo</th>
                                    <th className="w-48 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Employee</th>
                                    <th className="w-40 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In Time</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out Photo</th>
                                    <th className="w-40 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out Time</th>
                                    <th className="w-64 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check In Address</th>
                                    <th className="w-64 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Check Out Address</th>
                                    <th className="w-24 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="w-48 px-4 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-800">
                                {records.map((r, i) => (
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
                                                    <img src={`${UPLOADS_URL}/${r.photo_path}`} alt="check-in proof" className="w-12 h-12 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform" />
                                                </a>
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Employee */}
                                        <td className="px-4 py-4">
                                            <div className="text-sm font-semibold text-white">{r.employee?.name || '—'}</div>
                                            <div className="text-xs text-gray-500">{r.employee?.email || ''}</div>
                                        </td>
                                        {/* Check In Time */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check In Time</div>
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
                                                    <img src={`${UPLOADS_URL}/${r.check_out_photo_path}`} alt="check-out proof" className="w-12 h-12 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform" />
                                                </a>
                                            ) : (
                                                <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                            )}
                                        </td>
                                        {/* Check Out Time */}
                                        <td className="px-4 py-4">
                                            <div className="space-y-1">
                                                <div className="text-xs text-gray-500 font-medium">Check Out Time</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-sm font-medium text-rose-300 whitespace-nowrap">{r.check_out_time ? formatDateTime(r.check_out_time) : '—'}</div>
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

                    {/* Mobile Card Layout */}
                    <div className="sm:hidden space-y-3">
                        {records.map((r, i) => (
                            <div key={r.id} className="card p-4 space-y-3">
                                {/* Header */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-gray-500">#{i + 1}</span>
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                        {r.shift?.name || 'General'}
                                    </span>
                                </div>

                                {/* Employee Info */}
                                <div>
                                    <p className="text-sm font-semibold text-white">{r.employee?.name || '—'}</p>
                                    <p className="text-xs text-gray-500">{r.employee?.email || ''}</p>
                                </div>

                                {/* Photos */}
                                <div className="flex gap-3">
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">Check In</p>
                                        {r.photo_path ? (
                                            <a href={`${UPLOADS_URL}/${r.photo_path}`} target="_blank" rel="noreferrer">
                                                <img src={`${UPLOADS_URL}/${r.photo_path}`} alt="check-in proof" className="w-full h-20 object-cover rounded-lg border border-gray-700" />
                                            </a>
                                        ) : (
                                            <div className="w-full h-20 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-sm">📷</div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-gray-500 mb-1">Check Out</p>
                                        {r.check_out_photo_path ? (
                                            <a href={`${UPLOADS_URL}/${r.check_out_photo_path}`} target="_blank" rel="noreferrer">
                                                <img src={`${UPLOADS_URL}/${r.check_out_photo_path}`} alt="check-out proof" className="w-full h-20 object-cover rounded-lg border border-gray-700" />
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

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6 flex-wrap">
                    <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="px-3 py-2 sm:px-4 sm:py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs sm:text-sm"
                    >
                        Previous
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pageNum => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg font-semibold transition-all text-xs sm:text-sm ${pageNum === pagination.page
                                    ? 'bg-indigo-500 text-white'
                                    : 'border border-gray-700 text-gray-300 hover:bg-gray-800'
                                    }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        className="px-3 py-2 sm:px-4 sm:py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-xs sm:text-sm"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default AttendancesPage;
