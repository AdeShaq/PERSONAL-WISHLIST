import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface LoadingScreenProps {
  onComplete: () => void;
}

const motivationalQuotes = [
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "Your time is limited, so don't waste it living someone else's life.",
  "Success is not how high you have climbed, but how you make a positive difference to the world.",
  "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
  "The only limit to our realization of tomorrow will be our doubts of today.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "It does not matter how slowly you go as long as you do not stop.",
  "Keep Moving Forward. Keep Pushing",
  "The Lord is your Strength, You will not Fail, Fall or Falter. Now GO!!",
  "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  "Your limitation—it's only your imagination.",
  "The only person you are destined to become is the person you decide to be.",
  "JUST DO IT",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Dream it. Wish it. Do it.",
  "YES YOU CAN!!! YES YOU!!",
  "Success doesn’t just find you. You have to go out and get it.",
  "The harder you work for something, the greater you'll feel when you achieve it.",
  "Don't stop when you're tired. Stop when you're done.",
  "Wake up with determination. Go to bed with satisfaction.",
  "Do something today that your future self will thank you for.",
  "Little things make big days.",
  "It's going to be hard, but hard does not mean impossible.",
  "Don't wait for opportunity. Create it.",
  "Sometimes we win, sometimes we learn.",
  "The best way to predict the future is to create it.",
  "You are capable of more than you know.",
];

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const loadingScreenRef = useRef<HTMLDivElement>(null);
  const welcomeTextRef = useRef<HTMLHeadingElement>(null);
  const quoteTextRef = useRef<HTMLParagraphElement>(null);

  const [currentQuote, setCurrentQuote] = useState('');

  useEffect(() => {
    // Select a random quote on component mount
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setCurrentQuote(motivationalQuotes[randomIndex]);

    // GSAP animation sequence
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    // Animate welcome text
    tl.fromTo(welcomeTextRef.current, { opacity: 0, y: 50, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 1.2 })
      .to(welcomeTextRef.current, { opacity: 0, y: -50, duration: 0.8, delay: 1 }, "+=1.5") // Fade out welcome text after a delay

      // Animate quote text
      .fromTo(quoteTextRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, delay: -1.5 }) // Appear while welcome text fades
      .to(quoteTextRef.current, { opacity: 0, y: -30, duration: 0.8, delay: 1 }, "+=1.5") // Fade out quote text

      // Fade out the entire loading screen
      .to(loadingScreenRef.current, { opacity: 0, duration: 1, onComplete: onComplete, delay: -0.5 }); // Ensure it fades out after quote

  }, [onComplete]);

  return (
    <div
      ref={loadingScreenRef}
      className="fixed inset-0 z-[100] bg-gray-900 flex flex-col items-center justify-center text-white font-poppins"
    >
      <h1 ref={welcomeTextRef} className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-teal-300 mb-6">
        Welcome Back!
      </h1>
      <p ref={quoteTextRef} className="text-lg sm:text-xl text-gray-400 max-w-2xl text-center px-4">
        "{currentQuote}"
      </p>
    </div>
  );
};

export default LoadingScreen;

