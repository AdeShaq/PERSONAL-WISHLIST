import React, { useRef, useEffect } from 'react';
import { ProjectTask, ProjectStatus } from '../types';
import { gsap } from 'gsap';

interface ProjectTaskOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: ProjectTask | null;
  onMoveTask: (updatedTask: ProjectTask) => void; // Changed to accept full ProjectTask
  onDeleteTask: (taskId: string) => void;
}

const ProjectTaskOptionsModal: React.FC<ProjectTaskOptionsModalProps> = ({
  isOpen,
  onClose,
  task,
  onMoveTask,
  onDeleteTask,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (backdropRef.current) {
        gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
      }
      if (modalRef.current) {
        gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
      }
      document.body.style.overflow = 'hidden';
    } else {
      if (modalRef.current && backdropRef.current) {
        gsap.to([modalRef.current, backdropRef.current], { 
          opacity: 0, 
          duration: 0.2, 
          onComplete: () => {
            document.body.style.overflow = 'auto';
          }
        });
      } else {
        document.body.style.overflow = 'auto';
      }
    }
  }, [isOpen]);

  if (!isOpen || !task) return null;

  const handleMove = (newStatus: ProjectStatus) => {
    onMoveTask({ ...task, status: newStatus }); // Pass the full updated task object
    onClose();
  };

  const handleDelete = () => {
    onDeleteTask(task.id);
    onClose();
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-task-options-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 id="project-task-options-modal-title" className="text-xl font-bold text-white">
            Task Options: {task.description.substring(0, 30)}{task.description.length > 30 ? '...' : ''}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          {task.status !== 'in-progress' && (
            <button
              onClick={() => handleMove('in-progress')}
              className="w-full px-6 py-3 bg-yellow-500 text-white font-bold rounded-lg hover:bg-yellow-600 transition-colors duration-300"
            >
              Move to In Progress
            </button>
          )}
          {task.status !== 'completed' && (
            <button
              onClick={() => handleMove('completed')}
              className="w-full px-6 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors duration-300"
            >
              Move to Done
            </button>
          )}
          <button
            onClick={handleDelete}
            className="w-full px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectTaskOptionsModal;
