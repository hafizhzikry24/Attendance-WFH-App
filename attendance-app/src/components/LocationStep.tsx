import React from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import ChangeView from './ChangeView';

// Fix for default marker icon in Leaflet + React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LocationStepProps {
    latitude: number | null;
    longitude: number | null;
    address: string;
    locLoading: boolean;
    locError: string;
    onDetectLocation: () => void;
    onNext: () => void;
    onBack: () => void;
    action: 'checkin' | 'checkout';
}

const LocationStep: React.FC<LocationStepProps> = ({
    latitude,
    longitude,
    address,
    locLoading,
    locError,
    onDetectLocation,
    onNext,
    onBack,
    action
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
                        {action === 'checkin' ? 'Clock In' : 'Clock Out'} — Location
                    </h1>
                    <p className="text-gray-400 text-xs">Confirm your current location</p>
                </div>
            </div>

            <div className="card space-y-4 sm:space-y-5">
                {/* Live timestamp */}
                <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-xs sm:text-sm font-semibold">
                    🕐 {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>

                {/* Map */}
                <div className="w-full h-48 sm:h-64 rounded-xl overflow-hidden border border-gray-700">
                    {latitude && longitude ? (
                        <MapContainer
                            center={[latitude, longitude]}
                            zoom={16}
                            style={{ height: '100%', width: '100%' }}
                            zoomControl={false}
                            attributionControl={false}
                        >
                            <ChangeView center={[latitude, longitude]} />
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            <Marker position={[latitude, longitude]} />
                        </MapContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gray-800 text-gray-500 italic text-xs sm:text-sm">
                            {locError ? 'Location Error' : 'Waiting for location…'}
                        </div>
                    )}
                </div>

                {/* Location info */}
                <div className="space-y-3">
                    {locLoading ? (
                        <div className="flex flex-col items-center gap-2 py-4 text-gray-400">
                            <svg className="animate-spin h-5 w-5 sm:h-6 sm:w-6 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            <p className="text-xs sm:text-sm animate-pulse">Detecting your location…</p>
                        </div>
                    ) : locError ? (
                        <div className="space-y-3">
                            <p className="text-red-400 text-xs sm:text-sm">⚠️ {locError}</p>
                            <button
                                onClick={onDetectLocation}
                                className="text-xs text-indigo-400 hover:text-indigo-300 underline"
                            >
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="flex items-start gap-2">
                                <span className="text-indigo-400 text-sm">📍</span>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500 font-medium">Current Location</p>
                                    <p className="text-sm text-gray-300 break-words">{address || 'Getting address…'}</p>
                                </div>
                            </div>
                            {latitude && longitude && (
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                    <span>Lat: {latitude.toFixed(6)}</span>
                                    <span>Lng: {longitude.toFixed(6)}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Next button */}
                <button
                    onClick={onNext}
                    disabled={locLoading || !!locError || !address}
                    className="btn-success w-full py-3 sm:py-4 text-sm sm:text-base font-medium"
                >
                    Next →
                </button>
            </div>
        </div>
    );
};

export default LocationStep;
