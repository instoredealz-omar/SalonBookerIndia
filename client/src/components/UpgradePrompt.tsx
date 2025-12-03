import React, { useState } from "react";
import { Timer, Box, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function UpgradePrompt() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-md mx-auto p-4">
      {/* Outer container matching the dark theme in screenshot */}
      <div className="bg-[#111318] border border-[#252830] rounded-xl overflow-hidden font-sans text-slate-200 shadow-2xl">
        
        {/* Header Section */}
        <div className="px-4 py-3 flex items-center gap-2 border-b border-[#252830] bg-[#15171e]">
          <Timer className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-400">1 minute of work</span>
          <div className="ml-auto">
             {/* Chevron down or similar if needed, screenshot shows chevron down */}
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4 bg-[#111318]">
          <p className="text-sm text-slate-200 mb-4 leading-relaxed font-medium">
            Consider upgrading to full-stack for data persistence and backend features
          </p>

          <div className="flex gap-3">
            <Button 
              variant="ghost" 
              className="flex-1 bg-[#1d2029] hover:bg-[#2a2e3b] text-slate-300 hover:text-white border border-[#2b2f3a] h-9 text-sm font-medium rounded-md"
              onClick={() => setIsVisible(false)}
            >
              Dismiss
            </Button>
            <Button 
              className="flex-[2] bg-[#0079F2] hover:bg-[#006be0] text-white h-9 text-sm font-medium rounded-md flex items-center justify-center gap-2"
            >
              <Box className="w-4 h-4" />
              Convert to App
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
