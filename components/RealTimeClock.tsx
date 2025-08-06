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
      <h2 className="text-xl font-bold text-teal-300">Current Date & Time</h2>
      <p className="text-3xl font-extrabold text-white mt-2">{formattedTime}</p>
      <p className="text-lg text-gray-400 mt-1">{formattedDate}</p>
    </div>
  );
};

export default RealTimeClock;
