import React from 'react';
import { ShiftStatus } from '../types/shift';

interface SelectActionStepProps {
    shiftStatus: ShiftStatus | null;
    onSelectAction: (type: 'checkin' | 'checkout') => void;
    formatTime: (date: Date) => string;
    formatDate: (date: Date) => string;
    now: Date;
}

const SelectActionStep: React.FC<SelectActionStepProps> = ({
    shiftStatus,
    onSelectAction,
    formatTime,
    formatDate,
    now
}) => {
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
                        {shiftStatus.shift.name}: {shiftStatus.shift.check_in_time} - {shiftStatus.shift.check_out_time}
                    </p>
                )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {/* Clock In */}
                <button
                    onClick={() => onSelectAction('checkin')}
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
                    onClick={() => onSelectAction('checkout')}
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
                    {shiftStatus.message}
                </div>
            )}
        </div>
    );
};

export default SelectActionStep;
