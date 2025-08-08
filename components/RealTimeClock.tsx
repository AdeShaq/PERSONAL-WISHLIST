import React, { useState, useEffect } from 'react';

const RealTimeClock: React.FC = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    // Update the time every second
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    // Cleanup the interval on component unmount
    return () => clearInterval(timer);
  }, []);

  // Format the date and time
  const formattedDate = currentDateTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const formattedTime = currentDateTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 text-center mb-8">
      <h2 className="text-xl font-bold text-teal-300 mb-4">Current Date & Time</h2>
      <div className="space-y-2">
        <p className="text-4xl md:text-5xl font-extrabold text-white tracking-wider">{formattedTime}</p>
        <p className="text-lg md:text-xl text-gray-300">{formattedDate}</p>
      </div>
    </div>
  );
};

export default RealTimeClock;
