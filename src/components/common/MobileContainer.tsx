import React, { useState } from 'react';
import { Smartphone, Monitor } from 'lucide-react';

interface MobileContainerProps {
  children: React.ReactNode;
}

export const MobileContainer: React.FC<MobileContainerProps> = ({ children }) => {
  const [deviceFrame, setDeviceFrame] = useState<boolean>(true);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] flex flex-col items-center justify-center p-0 md:py-6 md:px-4 font-poppins relative overflow-x-hidden selection:bg-[#F26A0A] selection:text-white">
      {/* Background ambient warm orange lighting */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#F26A0A] opacity-[0.06] blur-[140px] pointer-events-none rounded-full" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[300px] bg-[#8F350B] opacity-[0.04] blur-[120px] pointer-events-none rounded-full" />

      {/* Frame Switcher for Desktop Preview */}
      <div className="hidden md:flex items-center gap-2 mb-3 bg-[#171717] px-3 py-1.5 rounded-full border border-[#2A2A2A] text-xs text-[#929292] z-50 shadow-lg">
        <span className="font-medium text-[#F5F5F5]">Preview View:</span>
        <button
          onClick={() => setDeviceFrame(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all ${
            deviceFrame
              ? 'bg-[#F26A0A] text-white shadow-sm font-medium'
              : 'hover:text-[#F5F5F5]'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Mobile Frame
        </button>
        <button
          onClick={() => setDeviceFrame(false)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all ${
            !deviceFrame
              ? 'bg-[#F26A0A] text-white shadow-sm font-medium'
              : 'hover:text-[#F5F5F5]'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          Full Width
        </button>
      </div>

      {/* Main Container */}
      <div
        className={`w-full relative transition-all duration-300 flex flex-col ${
          deviceFrame
            ? 'max-w-[430px] min-h-[915px] max-h-[92vh] md:rounded-[44px] md:border-[7px] md:border-[#242424] md:shadow-[0_20px_70px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] overflow-hidden'
            : 'max-w-2xl min-h-screen md:rounded-3xl md:border md:border-[#2A2A2A]'
        } bg-[#101010]`}
      >
        {/* Mobile Top Speaker/Dynamic Island Mockup for Frame View */}
        {deviceFrame && (
          <div className="hidden md:flex justify-between items-center px-7 pt-3.5 pb-1 select-none z-40 bg-[#101010]">
            <span className="text-[13px] font-semibold tracking-tight text-[#F5F5F5]">9:41</span>
            {/* Dynamic Island pill */}
            <div className="w-24 h-5 bg-[#000000] rounded-full border border-[#222222] flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-[#151515] mr-2" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#202020]" />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#F5F5F5]">
              <div className="w-4 h-2.5 border border-[#888] rounded-sm relative flex items-center p-0.5">
                <div className="w-full h-full bg-[#F5F5F5] rounded-xs" />
              </div>
            </div>
          </div>
        )}

        {/* Inner Scrollable Screen Content */}
        <div className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative">
          {children}
        </div>
      </div>
    </div>
  );
};
