import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

const onboardingSteps = [
  {
    id: 'welcome',
    title: 'Welcome to Your Productivity Hub',
    content: 'This is your all-in-one system for managing time, goals, habits, and personal growth. Let\'s explore how each component works together to boost your productivity.',
    image: '🚀',
    color: 'bg-gradient-to-br from-teal-500 to-blue-600'
  },
  {
    id: 'dashboard',
    title: 'Dashboard: Your Daily Command Center',
    content: 'The dashboard shows your current activity, countdown to next block, daily completion progress, and weekly goals. It\'s designed to give you instant awareness of your day\'s progress.',
    image: '📊',
    color: 'bg-gradient-to-br from-blue-500 to-purple-600',
    features: [
      'Current Activity: Shows what you should be doing right now',
      'Countdown Timer: Real-time countdown to your next scheduled block',
      'Daily Completion: Tracks your schedule progress and daily habits',
      'Weekly Goals: Visual progress on your key weekly objectives'
    ]
  },
  {
    id: 'scheduler',
    title: 'Scheduler: Time Block Management',
    content: 'Your schedule adapts based on the day: Bootcamp (Mon-Wed), Growth (Thu-Sat), or Rest (Sun). Each block has specific activities designed for optimal productivity.',
    image: '⏰',
    color: 'bg-gradient-to-br from-purple-500 to-pink-600',
    features: [
      'Bootcamp Days: Intensive coding and technical skill development',
      'Growth Days: Personal development, learning, and creative work',
      'Rest Days: Recovery, planning, and light activities',
      'Smart Alarms: Automatic notifications for block transitions'
    ]
  },
  {
    id: 'daily-completion',
    title: 'Daily Completion: Track Your Progress',
    content: 'Daily completion measures two key metrics: schedule adherence and habit consistency. This helps you maintain both structured productivity and healthy routines.',
    image: '✅',
    color: 'bg-gradient-to-br from-green-500 to-teal-600',
    features: [
      'Schedule Progress: Percentage of time blocks completed',
      'Habit Tracking: Daily completion of your chosen habits',
      'Real-time Updates: Instant feedback on your daily performance',
      'Streak Building: Consistency tracking over time'
    ]
  },
  {
    id: 'weekly-goals',
    title: 'Weekly Goals: Long-term Progress',
    content: 'Weekly goals track your progress across four key areas: GOMYCODE modules, gym sessions, books finished, and portfolio projects. These build your long-term success.',
    image: '🎯',
    color: 'bg-gradient-to-br from-orange-500 to-red-600',
    features: [
      'GOMYCODE Progress: Track your coding bootcamp advancement',
      'Fitness Goals: Monitor gym sessions and physical health',
      'Learning Goals: Books completed and knowledge gained',
      'Portfolio Building: Projects completed and skills demonstrated'
    ]
  },
  {
    id: 'wishlist',
    title: 'Wishlist: Financial Goal Management',
    content: 'Track items you want to purchase while building savings discipline. Each item includes detailed information, price tracking in NGN/USD, and progress visualization.',
    image: '🛍️',
    color: 'bg-gradient-to-br from-pink-500 to-rose-600',
    features: [
      'Price Tracking: Monitor prices in both NGN and USD',
      'Savings Integration: See how close you are to each goal',
      'Detailed Information: Links, descriptions, and notes for each item',
      'Status Management: Active, completed, or archived items'
    ]
  },
  {
    id: 'tracking',
    title: 'Progress Tracking: Multi-dimensional Growth',
    content: 'Track your development across multiple areas: GOMYCODE modules, book reading, project portfolio, and daily habits. Each area has specialized tracking.',
    image: '📈',
    color: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    features: [
      'GOMYCODE Modules: Progress through your coding curriculum',
      'Book Tracker: Reading goals and completion tracking',
      'Project Portfolio: Showcase your completed work',
      'Habit Tracker: Daily consistency in key behaviors'
    ]
  },
  {
    id: 'settings',
    title: 'Settings: Customize Your Experience',
    content: 'Fine-tune your experience with customizable alarms, notification preferences, and schedule management. Make the system work perfectly for your needs.',
    image: '⚙️',
    color: 'bg-gradient-to-br from-gray-600 to-gray-800',
    features: [
      'Alarm Configuration: Set transition and start alarms',
      'Volume Control: Adjust notification sounds',
      'Schedule Editing: Modify time blocks as needed',
      'Notification Preferences: Choose how you\'re alerted'
    ]
  },
  {
    id: 'complete',
    title: 'You\'re All Set!',
    content: 'You now understand how to use every feature of your productivity system. Remember: consistency beats intensity. Start with small wins and build momentum.',
    image: '🎉',
    color: 'bg-gradient-to-br from-teal-500 to-green-600',
    features: [
      'Start Small: Focus on completing today\'s blocks',
      'Track Daily: Check your dashboard every morning',
      'Review Weekly: Assess your progress on Sunday',
      'Adjust as Needed: Modify schedules based on your life'
    ]
  }
];

const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isScrollable, setIsScrollable] = useState(false);
  const [isScrolledToBottom, setIsScrolledToBottom] = useState(false);
  const [isScrolledFromTop, setIsScrolledFromTop] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      gsap.fromTo(modalRef.current, 
        { opacity: 0, scale: 0.8, y: 50 },
        { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
    }
  }, [isOpen]);

  // Check if content is scrollable and handle scroll events
  useEffect(() => {
    const checkScrollable = () => {
      if (scrollContainerRef.current) {
        const { scrollHeight, clientHeight, scrollTop } = scrollContainerRef.current;
        setIsScrollable(scrollHeight > clientHeight);
        setIsScrolledToBottom(scrollTop + clientHeight >= scrollHeight - 5);
        setIsScrolledFromTop(scrollTop > 10);
      }
    };

    const handleScroll = () => {
      checkScrollable();
    };

    if (scrollContainerRef.current) {
      scrollContainerRef.current.addEventListener('scroll', handleScroll);
      // Check initially and after content changes
      setTimeout(checkScrollable, 100);
    }

    return () => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.removeEventListener('scroll', handleScroll);
      }
    };
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      gsap.to(contentRef.current, {
        opacity: 0,
        x: -20,
        duration: 0.3,
        onComplete: () => {
          setCurrentStep(currentStep + 1);
          // Reset scroll position
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
          }
          gsap.fromTo(contentRef.current, 
            { opacity: 0, x: 20 },
            { opacity: 1, x: 0, duration: 0.3 }
          );
        }
      });
    } else {
      handleClose();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      gsap.to(contentRef.current, {
        opacity: 0,
        x: 20,
        duration: 0.3,
        onComplete: () => {
          setCurrentStep(currentStep - 1);
          // Reset scroll position
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 0;
          }
          gsap.fromTo(contentRef.current, 
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 0.3 }
          );
        }
      });
    }
  };

  const handleClose = () => {
    gsap.to(modalRef.current, {
      opacity: 0,
      scale: 0.8,
      y: 50,
      duration: 0.3,
      onComplete: () => {
        onComplete();
        onClose();
      }
    });
  };

  const handleSkip = () => {
    handleClose();
  };

  const step = onboardingSteps[currentStep];
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black bg-opacity-80">
      <div 
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Progress Bar */}
        <div className="h-2 bg-gray-700 flex-shrink-0">
          <div 
            className="h-full bg-gradient-to-r from-teal-500 to-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Header */}
        <div className={`${step.color} p-6 text-white flex-shrink-0`}>
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold">{step.title}</h2>
            <button
              onClick={handleSkip}
              className="text-white hover:text-gray-200 transition-colors"
            >
              Skip Tour
            </button>
          </div>
          <div className="mt-2 text-sm opacity-90">
            Step {currentStep + 1} of {onboardingSteps.length}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 relative overflow-hidden min-h-0">
          {/* Top Scroll Indicator */}
          {isScrollable && isScrolledFromTop && (
            <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-gray-800 to-transparent pointer-events-none flex items-start justify-center pt-1 z-10">
              <div className="text-gray-400 text-xs animate-pulse flex items-center">
                <svg className="w-4 h-4 mr-1 transform rotate-180" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Scroll up
              </div>
            </div>
          )}
          
          <div 
            ref={scrollContainerRef}
            className="h-full overflow-y-auto custom-scrollbar px-6 py-6"
          >
            <div ref={contentRef} className="min-h-0">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">{step.image}</div>
                <p className="text-lg text-gray-300 leading-relaxed">{step.content}</p>
              </div>

              {step.features && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-white mb-3">Key Features:</h3>
                  {step.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-teal-400 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-gray-300">{feature}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Scroll Indicator */}
          {isScrollable && !isScrolledToBottom && (
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-gray-800 to-transparent pointer-events-none flex items-end justify-center pb-2">
              <div className="text-gray-400 text-xs animate-pulse flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Scroll for more
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="px-6 py-4 flex justify-between items-center flex-shrink-0 border-t border-gray-700 bg-gray-800">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          <div className="flex space-x-2">
            {onboardingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentStep ? 'bg-teal-500' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
          >
            {currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal;
