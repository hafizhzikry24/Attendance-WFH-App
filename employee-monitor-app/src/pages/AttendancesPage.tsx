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

    const today = pagination.total > 0 ? records.filter(r => new Date(r.check_in_time).toDateString() === new Date().toDateString()).length : 0;

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Attendance Records</h1>
                <p className="text-gray-400 text-sm mt-1">{pagination.total} total records</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="card text-center">
                    <div className="text-3xl font-bold text-indigo-400">{pagination.total}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Total Records</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-emerald-400">{today}</div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Today</div>
                </div>
                <div className="card text-center">
                    <div className="text-3xl font-bold text-violet-400">
                        {[...new Set(records.map(r => r.employee_id))].length}
                    </div>
                    <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-1">Unique Employees</div>
                </div>
            </div>

            <div className="mb-5">
                <input type="text" className="input max-w-sm" placeholder="🔍  Search by employee name or email…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <svg className="animate-spin h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                </div>
            ) : records.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                    <div className="text-5xl mb-4">📭</div>
                    <h3 className="text-white font-semibold mb-1">No records found</h3>
                </div>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-gray-800">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-800/50">
                                {['#', 'Photo', 'Employee', 'Date & Time', 'Status', 'Notes'].map(h => (
                                    <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-gray-900 divide-y divide-gray-800">
                            {records.map((r, i) => (
                                <tr key={r.id} className="hover:bg-gray-800/30 transition-colors">
                                    <td className="px-5 py-4 text-sm text-gray-500 font-semibold">{i + 1}</td>
                                    <td className="px-5 py-4">
                                        {r.photo_path ? (
                                            <a href={`${UPLOADS_URL}/${r.photo_path}`} target="_blank" rel="noreferrer">
                                                <img src={`${UPLOADS_URL}/${r.photo_path}`} alt="proof" className="w-12 h-12 object-cover rounded-lg border border-gray-700 hover:scale-110 transition-transform" />
                                            </a>
                                        ) : (
                                            <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-gray-500 text-xl">📷</div>
                                        )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="text-sm font-semibold text-white">{r.employee?.name || '—'}</div>
                                        <div className="text-xs text-gray-500">{r.employee?.email || ''}</div>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-200">{formatDateTime(r.check_in_time)}</td>
                                    <td className="px-5 py-4">
                                        <span className="badge bg-emerald-500/15 text-emerald-400">{r.status || 'WFH'}</span>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-400 max-w-xs truncate">{r.notes || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        Previous
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(pageNum => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-10 h-10 rounded-lg font-semibold transition-all ${pageNum === pagination.page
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
                        className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default AttendancesPage;
