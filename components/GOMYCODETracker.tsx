import React, { useState, useEffect, useMemo, useRef } from 'react';
import { GOMYCODEModule } from '../types';
import { gsap } from 'gsap';

interface GOMYCODETrackerProps {
  modules: GOMYCODEModule[];
  onToggleModule: (id: string) => void;
}

const GOMYCODETracker: React.FC<GOMYCODETrackerProps> = ({ modules, onToggleModule }) => {
  const progressBarRef = useRef<HTMLDivElement>(null);

  const completedModules = useMemo(() => modules.filter(module => module.progress === 100).length, [modules]);
  const totalModules = modules.length;
  const progressPercentage = totalModules > 0 ? (completedModules / totalModules) * 100 : 0;

  useEffect(() => {
    if (progressBarRef.current) {
      gsap.to(progressBarRef.current, {
        width: `${progressPercentage}%`,
        duration: 0.8,
        ease: "power2.out"
      });
    }
  }, [progressPercentage]);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">GOMYCODE Curriculum Tracker</h3>
      
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-300">Overall Progress</span>
          <span className="text-sm font-bold text-teal-300">{progressPercentage.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-4">
          <div
            ref={progressBarRef}
            className="bg-gradient-to-r from-blue-500 to-teal-500 h-4 rounded-full"
            style={{ width: '0%' }}
          ></div>
        </div>
      </div>

      {/* Modules Checklist */}
      <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
        {modules.length > 0 ? (
          modules.map(module => (
            <div
              key={module.id}
              className="flex items-center bg-gray-700/50 p-3 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors duration-200"
              onClick={() => onToggleModule(module.id)}
            >
              <input
                type="checkbox"
                checked={module.progress === 100}
                onChange={() => onToggleModule(module.id)}
                className="form-checkbox h-5 w-5 text-teal-500 bg-gray-600 border-gray-500 rounded focus:ring-teal-400"
              />
              <span className={`ml-3 text-lg font-medium ${module.progress === 100 ? 'line-through text-gray-400' : 'text-white'}`}>
                {module.name}
              </span>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-400 py-8">No GOMYCODE modules defined yet.</p>
        )}
      </div>
    </div>
  );
};

export default GOMYCODETracker;
