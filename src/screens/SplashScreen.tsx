import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setPulse(true);
    const timer = setTimeout(() => {
      onFinish();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 bg-[#0B0B0B] z-50 flex flex-col items-center justify-center p-6 select-none font-poppins relative overflow-hidden">
      {/* Background radial orange glow */}
      <div className="absolute w-[360px] h-[360px] rounded-full bg-[#F26A0A] opacity-[0.08] blur-[100px] pointer-events-none" />

      {/* Main Logo & Scanner Animation */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Animated circular scanning pulse */}
        <div className="relative w-28 h-28 flex items-center justify-center mb-6">
          <div
            className={`absolute inset-0 rounded-full border-2 border-[#F26A0A]/30 transition-all duration-1000 ${
              pulse ? 'scale-125 opacity-0' : 'scale-75 opacity-100'
            }`}
          />
          <div className="w-20 h-20 rounded-[22px] bg-gradient-to-tr from-[#F26A0A] to-[#8F350B] flex items-center justify-center shadow-orange-glow relative overflow-hidden">
            {/* Subtle scanning laser line inside logo */}
            <div className="scanner-laser" />
            
            {/* Minimal App Icon: Sized Barcode with Snap Lens */}
            <svg
              className="w-10 h-10 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="8" x2="7" y2="16" />
              <line x1="10" y1="8" x2="10" y2="16" />
              <line x1="14" y1="8" x2="14" y2="16" />
              <line x1="17" y1="8" x2="17" y2="16" />
            </svg>
          </div>
        </div>

        {/* App Title */}
        <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F5F5] font-poppins">
          SNAP<span className="text-[#F26A0A]">SNACK</span>
        </h1>

        <p className="text-xs tracking-wider uppercase font-semibold text-[#929292] mt-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#F26A0A]" />
          Personalized Food Health Intelligence
        </p>
      </div>

      {/* Subtle bottom loading bar */}
      <div className="absolute bottom-12 w-36 h-1 bg-[#202020] rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#F26A0A] to-[#FFA25B] rounded-full w-full animate-[scanLine_2s_ease-in-out_infinite]" />
      </div>
    </div>
  );
};
