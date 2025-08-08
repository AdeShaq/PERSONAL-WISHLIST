import React, { useRef, useEffect } from 'react';
import { TimeBlock } from '../types';
import { gsap } from 'gsap';

interface CurrentBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: TimeBlock | null;
}

const CurrentBlockModal: React.FC<CurrentBlockModalProps> = ({ isOpen, onClose, block }) => {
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
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md transform transition-all duration-300 ease-out"
        onClick={e => e.stopPropagation()} // Prevent closing when clicking inside the modal
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Current Activity</h2>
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

        <div className="space-y-4">
          <p className="text-gray-300">
            <span className="font-semibold">Block Title:</span> {block.title}
          </p>
          <p className="text-gray-300">
            <span className="font-semibold">Category:</span>{' '}
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${categoryColors[block.category] || 'bg-gray-500'}`}>
              {block.category}
            </span>
          </p>
          <p className="text-gray-300">
            <span className="font-semibold">Time:</span> {formatTime12Hour(block.startTime)} - {formatTime12Hour(block.endTime)}
          </p>
          {block.description && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-gray-400 leading-relaxed">{block.description}</p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors duration-300"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
};

export default CurrentBlockModal;
