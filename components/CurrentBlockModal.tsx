import React, { useRef, useEffect } from 'react';
import { TimeBlock } from '../types';
import { gsap } from 'gsap';

interface CurrentBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: TimeBlock | null;
  onMarkComplete?: (blockId: string) => void;
}

const CurrentBlockModal: React.FC<CurrentBlockModalProps> = ({ isOpen, onClose, block, onMarkComplete }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Ensure refs are not null before animating
      if (backdropRef.current && modalRef.current) { // Added explicit null check here
        gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
        gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
      }
      document.body.style.overflow = 'hidden';
    } else {
      // Animate out and then close
      if (modalRef.current && backdropRef.current) {
        gsap.to([modalRef.current, backdropRef.current], {
          opacity: 0,
          duration: 0.2,
          onComplete: () => {
            document.body.style.overflow = 'auto';
          }
        });
      } else {
        // If refs are null, just close immediately and reset overflow
        document.body.style.overflow = 'auto';
      }
    }
  }, [isOpen]);

  if (!isOpen || !block) return null;

  const formatTime12Hour = (time24hr: string) => {
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const categoryColors: Record<string, string> = {
    'Coding': 'bg-blue-600',
    'Creative': 'bg-purple-600',
    'Fitness': 'bg-green-600',
    'Personal Growth': 'bg-orange-600',
    'Routine': 'bg-gray-600',
  };


  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-70 modal-backdrop"
      onClick={onClose} // Close on backdrop click
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-2xl transform transition-all duration-300 ease-out max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Activity Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors duration-200"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Block Title */}
          <div>
            <h3 className="text-xl font-bold text-white mb-2">{block.title}</h3>
            <div className="flex items-center space-x-3">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${categoryColors[block.category] || 'bg-gray-500'}`}>
                {block.category}
              </span>
              <span className="text-gray-300 text-sm">
                {formatTime12Hour(block.startTime)} - {formatTime12Hour(block.endTime)}
              </span>
              {block.isCompleted && (
                <div className="flex items-center text-green-400">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs font-semibold">Completed</span>
                </div>
              )}
            </div>
          </div>

          {/* What to do during this block */}
          {block.description && (
            <div className="bg-gray-700/50 rounded-lg p-4">
              <h4 className="text-lg font-semibold text-teal-300 mb-3">What to focus on:</h4>
              <p className="text-gray-300 leading-relaxed">{block.description}</p>
            </div>
          )}

          {/* Tips based on category */}
          <div className="bg-gray-700/30 rounded-lg p-4">
            <h4 className="text-lg font-semibold text-orange-300 mb-3">💡 Tips for success:</h4>
            <div className="text-gray-300 text-sm space-y-2">
              {block.category === 'Coding' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Eliminate distractions - close social media and unnecessary tabs</li>
                  <li>Use the Pomodoro technique: 25 minutes focused work, 5 minute break</li>
                  <li>Keep a notebook handy to jot down questions or ideas</li>
                  <li>Test your code frequently and commit changes regularly</li>
                </ul>
              )}
              {block.category === 'Fitness' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Warm up properly to prevent injury</li>
                  <li>Focus on form over speed or weight</li>
                  <li>Stay hydrated throughout your workout</li>
                  <li>Listen to your body and rest when needed</li>
                </ul>
              )}
              {block.category === 'Creative' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Start with rough sketches or wireframes</li>
                  <li>Don't aim for perfection in the first iteration</li>
                  <li>Gather inspiration but avoid copying directly</li>
                  <li>Take breaks to let ideas marinate</li>
                </ul>
              )}
              {block.category === 'Personal Growth' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Find a quiet, comfortable space</li>
                  <li>Be present and mindful during this time</li>
                  <li>Reflect on your progress and goals</li>
                  <li>Practice gratitude for what you have</li>
                </ul>
              )}
              {block.category === 'Routine' && (
                <ul className="list-disc list-inside space-y-1">
                  <li>Use this time to recharge and reset</li>
                  <li>Prepare for the next activity</li>
                  <li>Stay mindful even during routine tasks</li>
                  <li>Use transition time to mentally switch gears</li>
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          {onMarkComplete && !block.isCompleted && (
            <button
              onClick={() => {
                onMarkComplete(block.id);
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors duration-300 flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Mark Complete
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors duration-300"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
};

export default CurrentBlockModal;
