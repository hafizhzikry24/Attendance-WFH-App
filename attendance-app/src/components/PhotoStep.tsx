import React from 'react';
import CameraModal from './CameraModal';

interface PhotoStepProps {
    action: 'checkin' | 'checkout';
    photo: File | null;
    preview: string | null;
    notes: string;
    loading: boolean;
    showCamera: boolean;
    onPhotoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onCameraCapture: (file: File) => void;
    onCameraClose: () => void;
    onNotesChange: (value: string) => void;
    onSubmit: () => void;
    onBack: () => void;
    fileRef: React.RefObject<HTMLInputElement | null>;
    onPhotoClear: () => void;
    onShowCamera: () => void;
}

const PhotoStep: React.FC<PhotoStepProps> = ({
    action,
    photo,
    preview,
    notes,
    loading,
    showCamera,
    onPhotoChange,
    onCameraCapture,
    onCameraClose,
    onNotesChange,
    onSubmit,
    onBack,
    fileRef,
    onPhotoClear,
    onShowCamera
}) => {
    return (
        <div className="max-w-3xl mx-auto px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
            {/* Header */}
            <div className="flex items-center gap-3 sm:gap-4">
                <button
                    onClick={onBack}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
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

            <div className="card space-y-4 sm:space-y-5">
                {/* Live timestamp */}
                <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-xs sm:text-sm font-semibold">
                    🕐 {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>

                {/* Camera button (primary) */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                        📷 Photo Evidence (Required)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="btn-primary cursor-pointer flex items-center justify-center gap-2 py-3 sm:py-4 text-sm sm:text-base font-medium">
                            <span>📸</span>
                            <span>Take Photo</span>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={onPhotoChange}
                                className="hidden"
                            />
                        </label>
                        <button
                            type="button"
                            onClick={onShowCamera}
                            className="btn-secondary flex items-center justify-center gap-2 py-3 sm:py-4 text-sm sm:text-base font-medium"
                        >
                            <span>📷</span>
                            <span>Open Camera</span>
                        </button>
                    </div>
                </div>

                {/* Photo preview */}
                {preview && (
                    <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                            📸 Photo Preview
                        </label>
                        <div className="relative">
                            <img
                                src={preview}
                                alt="Attendance photo"
                                className="w-full h-48 sm:h-64 object-cover rounded-xl border border-gray-700"
                            />
                            <button
                                type="button"
                                onClick={onPhotoClear}
                                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center text-white transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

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
                        onChange={(e) => onNotesChange(e.target.value)}
                    />
                </div>

                {/* Submit */}
                <button
                    onClick={onSubmit}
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
                    onCapture={onCameraCapture}
                    onClose={onCameraClose}
                />
            )}
        </div>
    );
};

export default PhotoStep;
