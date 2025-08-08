import React, { useState, useEffect, useCallback } from 'react';

interface CountdownProps {
  targetDate: "2025-10-31T00:00:00";
}

const Countdown: React.FC<CountdownProps> = ({ targetDate }) => {
  // useCallback memoizes the function, preventing unnecessary re-creations
  const calculateTimeLeft = useCallback(() => {
    // Convert targetDate string to a Date object and get its timestamp
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft: { days?: number; hours?: number; minutes?: number; seconds?: number } = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    } else {
      // Set all values to 0 if the target date has passed
      timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return timeLeft;
  }, [targetDate]); // Recalculate only if targetDate changes

  // Initialize timeLeft state
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
  const [hasCountdownStarted, setHasCountdownStarted] = useState(false);

  useEffect(() => {
    // Set up an interval to update the countdown every second
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      // If all time units are zero, clear the interval
      if (Object.values(newTimeLeft).every(val => val === 0)) {
        clearInterval(timer);
      }
    }, 1000);

    // Cleanup function: clear the interval when the component unmounts
    return () => clearInterval(timer);
  }, [calculateTimeLeft]); // Re-run effect if calculateTimeLeft changes (due to targetDate)

  // Helper function to render each time unit block
  const renderTimeUnit = (label: string, value: number = 0) => (
    <div className="flex flex-col items-center justify-center bg-gray-800/50 p-4 rounded-lg w-24 h-24 border border-gray-700">
      <span className="text-4xl font-bold text-teal-300">{String(value).padStart(2, '0')}</span>
      <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-1">{label}</span>
    </div>
  );

  return (
    <div className="flex justify-center items-center gap-2 md:gap-4 my-8 md:my-12">
      {renderTimeUnit('Days', timeLeft.days)}
      {renderTimeUnit('Hours', timeLeft.hours)}
      {renderTimeUnit('Minutes', timeLeft.minutes)}
      {renderTimeUnit('Seconds', timeLeft.seconds)}
    </div>
  );
};

export default Countdown;