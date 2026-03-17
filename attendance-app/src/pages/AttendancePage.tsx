import React, { useState, useRef, useEffect } from 'react';
import { attendanceAPI } from '../api';
import SelectActionStep from '../components/SelectActionStep';
import LocationStep from '../components/LocationStep';
import PhotoStep from '../components/PhotoStep';
import { toast } from 'react-toastify';
import { ShiftStatus } from '../types/shift';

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
            toast.error('Failed to load shift status');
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

    const handlePhotoClear = () => {
        if (fileRef.current) fileRef.current.value = '';
        setPhoto(null);
        setPreview(null);
    };

    const handleNotesChange = (value: string) => {
        setNotes(value);
    };

    const handleBackToSelect = () => {
        setStep('select');
    };

    const handleBackToLocation = () => {
        setStep('location');
    };

    const handleShowCamera = () => {
        setShowCamera(true);
    };

    const handleNextToPhoto = () => {
        setStep('photo');
    };

    // ── Submit ──────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (!photo) { 
            toast.error('Please provide a photo.'); 
            return; 
        }
        setLoading(true);
        try {
            const formData = new FormData();
            
            // Always send photo as 'photo' field (backend expects this for both endpoints)
            formData.append('photo', photo);
            
            if (action === 'checkout') {
                // Use checkout-specific fields for checkout action
                formData.append('check_out_latitude', String(latitude));
                formData.append('check_out_longitude', String(longitude));
                formData.append('check_out_notes', notes);
                formData.append('status', 'WFH');
                
                // Use checkout endpoint
                await attendanceAPI.checkout(formData);
            } else {
                // Use regular fields for check-in action
                formData.append('check_in_time', now.toISOString());
                formData.append('notes', notes);
                formData.append('status', 'WFH');
                formData.append('is_check_out', 'false');
                
                if (latitude !== null) formData.append('latitude', String(latitude));
                if (longitude !== null) formData.append('longitude', String(longitude));
                
                // Use regular create endpoint
                await attendanceAPI.create(formData);
            }

            toast.success(action === 'checkin' ? 'Checked in successfully!' : 'Checked out successfully!');
            setPhoto(null); setPreview(null); setNotes('');
            if (fileRef.current) fileRef.current.value = '';
            setStep('select');
            await loadShiftStatus();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Submission failed.');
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
            <SelectActionStep
                shiftStatus={shiftStatus}
                onSelectAction={handleSelectAction}
                formatTime={formatTime}
                formatDate={formatDate}
                now={now}
            />
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // STEP 2: LOCATION
    // ══════════════════════════════════════════════════════════════════════
    if (step === 'location') {
        return (
            <LocationStep
                latitude={latitude}
                longitude={longitude}
                address={address}
                locLoading={locLoading}
                locError={locError}
                onDetectLocation={detectLocation}
                onNext={handleNextToPhoto}
                onBack={handleBackToSelect}
                action={action}
            />
        );
    }

    // ══════════════════════════════════════════════════════════════════════
    // STEP 3: PHOTO
    // ══════════════════════════════════════════════════════════════════════
    return (
        <PhotoStep
            action={action}
            photo={photo}
            preview={preview}
            notes={notes}
            loading={loading}
            showCamera={showCamera}
            onPhotoChange={handlePhotoChange}
            onCameraCapture={handleCameraCapture}
            onCameraClose={() => setShowCamera(false)}
            onNotesChange={handleNotesChange}
            onSubmit={handleSubmit}
            onBack={handleBackToLocation}
            fileRef={fileRef}
            onPhotoClear={handlePhotoClear}
            onShowCamera={handleShowCamera}
        />
    );
};

export default AttendancePage;
