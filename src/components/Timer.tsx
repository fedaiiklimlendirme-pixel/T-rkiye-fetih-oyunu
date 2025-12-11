import { useState, useEffect } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const TIMER_OPTIONS = [15, 30, 60];

export default function Timer() {
  const [selectedTime, setSelectedTime] = useState<number>(30);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let interval: number | undefined;

    if (isRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  const handleStart = () => {
    if (timeLeft === 0) {
      setTimeLeft(selectedTime);
    }
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(selectedTime);
  };

  const handleTimeSelect = (time: number) => {
    setSelectedTime(time);
    setTimeLeft(time);
    setIsRunning(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      {!isRunning && (
        <div className="fixed right-6 z-20 bg-white rounded-xl shadow-lg p-2" style={{ top: '90px', width: '110px' }}>
          <div className="flex gap-1 mb-1.5 justify-center">
            {TIMER_OPTIONS.map((time) => (
              <button
                key={time}
                onClick={() => handleTimeSelect(time)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                  selectedTime === time
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {time}s
              </button>
            ))}
          </div>

          <div className="text-center mb-1.5">
            <div className="text-xl font-bold text-gray-800">
              {formatTime(timeLeft)}
            </div>
          </div>

          <div className="flex gap-1 justify-center">
            <button
              onClick={handleStart}
              className="flex items-center gap-0.5 px-2 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-[10px] font-semibold"
            >
              <Play size={10} />
              Başlat
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-0.5 px-2 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-[10px] font-semibold"
            >
              <RotateCcw size={10} />
              Sıfırla
            </button>
          </div>
        </div>
      )}

      {isRunning && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-3xl shadow-2xl p-12">
          <div className="text-center">
            <div className="text-8xl font-bold text-gray-800 mb-6">
              {formatTime(timeLeft)}
            </div>

            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-8 py-4 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors text-lg font-semibold mx-auto"
            >
              <RotateCcw size={24} />
              Sıfırla
            </button>
          </div>
        </div>
      )}
    </>
  );
}
