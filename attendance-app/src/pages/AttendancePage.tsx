import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { attendanceAPI } from '../api';
import CameraModal from '../components/CameraModal';

// Fix for default marker icon in Leaflet + React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper component to update map center
const ChangeView = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    map.setView(center);
    return null;
};

interface ShiftStatus {
    hasShift: boolean;
    shift?: {
        name: string;
        check_in_time: string;
        check_out_time: string;
        start_date: string;
        end_date: string;
    };
    message: string;
    canCheckIn: boolean;
    canCheckOut: boolean;
    alreadyCheckedIn?: boolean;
    alreadyCheckedOut?: boolean;
}

type Step = 'select' | 'location' | 'photo';
type ActionType = 'checkin' | 'checkout';

const AttendancePage: React.FC = () => {
    // Step state
    const [step, setStep] = useState<Step>('select');
    const [action, setAction] = useState<ActionType>('checkin');

    // Shift
    const [shiftStatus, setShiftStatus] = useState<ShiftStatus | null>(null);
    const [loadingStatus, setLoadingStatus] = useState(true);

    // Location
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [address, setAddress] = useState<string>('');
    const [locLoading, setLocLoading] = useState(false);
    const [locError, setLocError] = useState('');

    // Photo
    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [notes, setNotes] = useState('');
    const [showCamera, setShowCamera] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    // Submit
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    // Live clock
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    useEffect(() => {
        loadShiftStatus();
    }, []);

    const loadShiftStatus = async () => {
        try {
            setLoadingStatus(true);
            const { data } = await attendanceAPI.getShiftStatus();
            if (data.success) {
                console.log('Shift status loaded:', data.data);
                setShiftStatus(data.data);
            }
        } catch {
            setError('Failed to load shift status');
        } finally {
            setLoadingStatus(false);
        }
    };

    // ── Step 1 → Step 2: resolve location ──────────────────────────────────
    const handleSelectAction = (type: ActionType) => {
        setAction(type);
        setStep('location');
        detectLocation();
    };

    const detectLocation = () => {
        setLocLoading(true);
        setLocError('');
        if (!navigator.geolocation) {
            setLocError('Geolocation is not supported by your browser.');
            setLocLoading(false);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                setLatitude(lat);
                setLongitude(lon);
                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
                        { headers: { 'User-Agent': 'AttendanceApp/1.0' } }
                    );
                    const json = await res.json();
                    setAddress(json.display_name || 'Address not found');
                } catch {
                    setAddress('Failed to fetch address');
                }
                setLocLoading(false);
            },
            (err) => {
                setLocError('Could not get location: ' + err.message);
                setLocLoading(false);
            },
            { enableHighAccuracy: true, timeout: 15000 }
        );
    };

    // ── Step 3: Photo ───────────────────────────────────────────────────────
    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setPhoto(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleCameraCapture = (file: File) => {
        setPhoto(file);
        setPreview(URL.createObjectURL(file));
    };

    // ── Submit ──────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (!photo) { setError('Please provide a photo.'); return; }
        setError(''); setSuccess(''); setLoading(true);
        try {
            const formData = new FormData();
            formData.append('photo', photo);
            formData.append('check_in_time', now.toISOString());
            formData.append('notes', notes);
            formData.append('status', 'WFH');
            formData.append('is_check_out', action === 'checkout' ? 'true' : 'false');
            
            if (action === 'checkout') {
                // Use checkout-specific fields for checkout action
                if (latitude !== null) formData.append('check_out_latitude', String(latitude));
                if (longitude !== null) formData.append('check_out_longitude', String(longitude));
                if (notes) formData.append('check_out_notes', notes);
            } else {
                // Use regular fields for check-in action
                if (latitude !== null) formData.append('latitude', String(latitude));
                if (longitude !== null) formData.append('longitude', String(longitude));
            }

            // Debug logging
            console.log('Submitting attendance:', {
                action,
                check_in_time: now.toISOString(),
                is_check_out: action === 'checkout' ? 'true' : 'false',
                latitude: action === 'checkout' ? undefined : latitude,
                longitude: action === 'checkout' ? undefined : longitude,
                check_out_latitude: action === 'checkout' ? latitude : undefined,
                check_out_longitude: action === 'checkout' ? longitude : undefined,
                notes: action === 'checkout' ? undefined : notes,
                check_out_notes: action === 'checkout' ? notes : undefined
            });

            await attendanceAPI.create(formData);
            setSuccess(action === 'checkin' ? '✅ Checked in successfully!' : '✅ Checked out successfully!');
            setPhoto(null); setPreview(null); setNotes('');
            if (fileRef.current) fileRef.current.value = '';
            setStep('select');
            await loadShiftStatus();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Submission failed.');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (d: Date) =>
        d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const formatDate = (d: Date) =>
        d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    // ── Loading ─────────────────────────────────────────────────────────────
    if (loadingStatus) {
        return (
            <div className="flex justify-center items-center py-24">
                <svg className="animate-spin h-8 w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // STEP 1: SELECT ACTION
    // ══════════════════════════════════════════════════════════════════════
    if (step === 'select') {
        return (
            <div className="max-w-3xl mx-auto px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Attendance</h1>
                    <p className="text-gray-400 text-xs sm:text-sm mt-1">{formatDate(now)}</p>
                </div>

                {/* Live clock */}
                <div className="card text-center py-4 sm:py-6">
                    <p className="text-3xl sm:text-5xl font-bold text-white tracking-tight">{formatTime(now)}</p>
                    {shiftStatus?.shift && (
                        <p className="text-xs sm:text-sm text-gray-400 mt-2 px-2">
                            <span className="block sm:inline">Shift: <span className="text-indigo-300 font-semibold">{shiftStatus.shift.name}</span></span>
                            <span className="hidden sm:inline"> &nbsp;·&nbsp;{shiftStatus.shift.check_in_time} – {shiftStatus.shift.check_out_time}</span>
                            <span className="sm:hidden block text-xs mt-1">{shiftStatus.shift.check_in_time} – {shiftStatus.shift.check_out_time}</span>
                        </p>
                    )}
                </div>

                {/* Alerts */}
                {success && (
                    <div className="px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-sm">
                        {success}
                    </div>
                )}
                {error && (
                    <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                        ⚠️ {error}
                    </div>
                )}

                {/* Clock In / Clock Out buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {/* Clock In */}
                    <button
                        onClick={() => handleSelectAction('checkin')}
                        disabled={!shiftStatus?.canCheckIn || shiftStatus?.alreadyCheckedIn}
                        className={`card flex flex-col items-center gap-2 sm:gap-3 py-6 sm:py-8 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${shiftStatus?.alreadyCheckedIn
                            ? 'border-emerald-500/50 bg-emerald-500/5'
                            : 'hover:border-indigo-500/50'
                            }`}
                    >
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-xl sm:text-2xl ${shiftStatus?.alreadyCheckedIn ? 'bg-emerald-500/20' : 'bg-indigo-500/20'
                            }`}>
                            {shiftStatus?.alreadyCheckedIn ? '✅' : '🟢'}
                        </div>
                        <div className="text-center">
                            <p className="text-white font-semibold text-sm sm:text-base">Clock In</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {shiftStatus?.alreadyCheckedIn ? 'Already done' : (shiftStatus?.canCheckIn ? 'Available' : 'Not yet')}
                            </p>
                        </div>
                    </button>

                    {/* Clock Out */}
                    <button
                        onClick={() => handleSelectAction('checkout')}
                        disabled={!shiftStatus?.canCheckOut || shiftStatus?.alreadyCheckedOut}
                        className={`card flex flex-col items-center gap-2 sm:gap-3 py-6 sm:py-8 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${shiftStatus?.alreadyCheckedOut
                            ? 'border-emerald-500/50 bg-emerald-500/5'
                            : 'hover:border-rose-500/50'
                            }`}
                    >
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-xl sm:text-2xl ${shiftStatus?.alreadyCheckedOut ? 'bg-emerald-500/20' : 'bg-rose-500/20'
                            }`}>
                            {shiftStatus?.alreadyCheckedOut ? '✅' : '🔴'}
                        </div>
                        <div className="text-center">
                            <p className="text-white font-semibold text-sm sm:text-base">Clock Out</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {shiftStatus?.alreadyCheckedOut ? 'Already done' : (shiftStatus?.canCheckOut ? 'Available' : 'Clock in first')}
                            </p>
                        </div>
                    </button>
                </div>

                {/* Shift message */}
                {shiftStatus && (
                    <div className={`px-4 py-3 rounded-xl border text-sm ${shiftStatus.canCheckIn || shiftStatus.canCheckOut
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        }`}>
                        ℹ️ {shiftStatus.message}
                    </div>
                )}
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // STEP 2: LOCATION
    // ══════════════════════════════════════════════════════════════════════
    if (step === 'location') {
        const position: [number, number] = latitude && longitude ? [latitude, longitude] : [0, 0];

        return (
            <div className="max-w-3xl mx-auto px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
                {/* Back header */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setStep('select')}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                    >
                        ←
                    </button>
                    <div>
                        <h1 className="text-lg sm:text-xl font-bold text-white">
                            {action === 'checkin' ? 'Clock In' : 'Clock Out'} — Location
                        </h1>
                        <p className="text-gray-400 text-xs">
                            Verifying location for <span className="text-indigo-400 font-semibold">{action === 'checkin' ? 'Check-In' : 'Check-Out'}</span>
                        </p>
                    </div>
                </div>

                {/* Leaflet Map */}
                <div className="card h-64 sm:h-72 overflow-hidden relative p-0 border-0">
                    {locLoading ? (
                        <div className="absolute inset-0 z-10 bg-gray-900/50 flex flex-col items-center justify-center gap-3 text-white">
                            <svg className="animate-spin h-6 w-6 sm:h-8 sm:w-8 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            <p className="text-xs sm:text-sm">Locating…</p>
                        </div>
                    ) : null}

                    {latitude && longitude ? (
                        <MapContainer
                            center={position}
                            zoom={15}
                            scrollWheelZoom={false}
                            style={{ height: '100%', width: '100%' }}
                        >
                            <ChangeView center={position} />
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={position} />
                        </MapContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gray-800 text-gray-500 italic text-xs sm:text-sm">
                            {locError ? 'Location Error' : 'Waiting for location…'}
                        </div>
                    )}
                </div>

                {/* Location card */}
                <div className="card space-y-4">
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        📍 Current Location
                    </label>

                    {locLoading ? (
                        <div className="flex flex-col items-center gap-2 py-4 text-gray-400">
                            <p className="text-xs sm:text-sm animate-pulse">Detecting your location…</p>
                        </div>
                    ) : locError ? (
                        <div className="space-y-3">
                            <p className="text-red-400 text-xs sm:text-sm">⚠️ {locError}</p>
                            <button
                                onClick={detectLocation}
                                className="text-xs text-indigo-400 hover:text-indigo-300 underline"
                            >
                                Try again
                            </button>
                        </div>
                    ) : address ? (
                        <div className="space-y-3">
                            {/* Address */}
                            <div className="bg-gray-800/40 rounded-xl px-3 sm:px-4 py-3">
                                <p className="text-xs text-gray-500 mb-1">Address</p>
                                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">{address}</p>
                            </div>
                            <button
                                onClick={detectLocation}
                                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                            >
                                🔄 Refresh location
                            </button>
                        </div>
                    ) : null}
                </div>

                {/* Next button */}
                <button
                    onClick={() => setStep('photo')}
                    disabled={locLoading || !!locError || !address}
                    className="btn-success w-full py-3 sm:py-4 text-sm sm:text-base font-medium"
                >
                    Next →
                </button>
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // STEP 3: PHOTO
    // ══════════════════════════════════════════════════════════════════════
    return (
        <div className="max-w-3xl mx-auto px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
            {/* Back header */}
            <div className="flex items-center gap-3">
                <button
                    onClick={() => setStep('location')}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                >
                    ←
                </button>
                <div>
                    <h1 className="text-lg sm:text-xl font-bold text-white">
                        {action === 'checkin' ? 'Clock In' : 'Clock Out'} — Photo
                    </h1>
                    <p className="text-gray-400 text-xs">Take a selfie or upload a photo</p>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                    ⚠️ {error}
                </div>
            )}

            <div className="card space-y-4 sm:space-y-5">
                {/* Live timestamp */}
                <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-xs sm:text-sm font-semibold">
                    🕐 {formatTime(now)}
                </div>

                {/* Camera button (primary) */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                        📷 Photo Evidence (Required)
                    </label>

                    {/* Preview */}
                    {preview ? (
                        <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500">
                            <img src={preview} alt="Preview" className="w-full max-h-48 sm:max-h-64 object-cover block" />
                            <button
                                type="button"
                                onClick={() => { setPhoto(null); setPreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                    ) : (
                        /* Camera CTA */
                        <button
                            type="button"
                            onClick={() => setShowCamera(true)}
                            className="w-full py-8 sm:py-10 rounded-2xl border-2 border-dashed border-indigo-500/60 hover:border-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 transition-all duration-200 flex flex-col items-center gap-3 text-indigo-400"
                        >
                            <span className="text-4xl sm:text-5xl">📸</span>
                            <span className="font-semibold text-xs sm:text-sm">Open Camera</span>
                            <span className="text-xs text-gray-500">Tap to take a selfie</span>
                        </button>
                    )}

                    {/* Alternative: File upload */}
                    <div className="mt-3 flex items-center gap-3">
                        <div className="flex-1 h-px bg-gray-800" />
                        <span className="text-xs text-gray-600">or</span>
                        <div className="flex-1 h-px bg-gray-800" />
                    </div>

                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="mt-3 w-full py-3 rounded-xl border border-gray-700 hover:border-gray-500 bg-gray-800/40 hover:bg-gray-800/70 text-gray-400 hover:text-gray-200 text-sm font-medium transition-all flex items-center justify-center gap-2"
                    >
                        📁 Upload from Gallery
                    </button>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </div>

                {/* Notes */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                        📝 Notes (Optional)
                    </label>
                    <textarea
                        className="input resize-none text-sm"
                        rows={3}
                        placeholder="e.g. Working from home office…"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                {/* Submit */}
                <button
                    onClick={handleSubmit}
                    disabled={loading || !photo}
                    className={`w-full flex items-center justify-center gap-2 py-3 sm:py-4 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base ${action === 'checkin'
                        ? 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700'
                        : 'bg-rose-600 hover:bg-rose-500 active:bg-rose-700'
                        }`}
                >
                    {loading ? (
                        <svg className="animate-spin h-4 w-4 sm:h-5 sm:w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                    ) : (action === 'checkin' ? '✅' : '🔴')}
                    {loading ? 'Submitting…' : (action === 'checkin' ? 'Submit Clock In' : 'Submit Clock Out')}
                </button>
            </div>

            {/* Camera Modal */}
            {showCamera && (
                <CameraModal
                    onCapture={handleCameraCapture}
                    onClose={() => setShowCamera(false)}
                />
            )}
        </div>
    );
};

export default AttendancePage;
