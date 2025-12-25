
import React, { useState, useEffect } from 'react';
import { TreeScene } from './components/TreeScene';
import { TreeState } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.CHAOS);
  const [progress, setProgress] = useState(0);

  // Smoothly update progress based on target state
  useEffect(() => {
    let animationFrame: number;
    const target = treeState === TreeState.FORMED ? 1 : 0;
    
    const animate = () => {
      setProgress(prev => {
        const diff = target - prev;
        if (Math.abs(diff) < 0.001) return target;
        return prev + diff * 0.05;
      });
      animationFrame = requestAnimationFrame(animate);
    };
    
    animate();
    return () => cancelAnimationFrame(animationFrame);
  }, [treeState]);

  return (
    <div className="relative w-full h-screen bg-[#01160e] text-[#d4af37] select-none overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <TreeScene progress={progress} />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 flex flex-col justify-between h-full p-8 pointer-events-none">
        
        {/* Top Header */}
        <div className="text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-serif tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f9e27d] to-[#996515] drop-shadow-2xl">
            GRAND LUXURY
          </h1>
          <p className="text-sm md:text-lg tracking-[0.3em] font-light mt-2 text-[#d4af37]/80 uppercase">
            Christmas Tree Experience
          </p>
        </div>

        {/* Center Prompt (Visible during Chaos) */}
        {progress < 0.2 && (
          <div className="flex flex-col items-center justify-center animate-pulse">
             <p className="text-xl md:text-2xl font-light italic mb-4">Awaiting Your Command to Assemble...</p>
          </div>
        )}

        {/* Bottom Controls */}
        <div className="flex flex-col md:flex-row items-end justify-end gap-8 pointer-events-auto">
          {/* Assemble Button */}
          <div className="flex flex-col items-center gap-4">
            <button 
              onClick={() => setTreeState(prev => prev === TreeState.CHAOS ? TreeState.FORMED : TreeState.CHAOS)}
              className={`
                px-12 py-5 rounded-full border-2 text-xl font-bold tracking-widest transition-all duration-500
                ${treeState === TreeState.CHAOS 
                  ? "bg-[#d4af37] text-black border-[#d4af37] hover:scale-110 shadow-[0_0_30px_#d4af37]" 
                  : "bg-transparent text-[#d4af37] border-[#d4af37]/50 hover:bg-[#d4af37]/10"}
              `}
            >
              {treeState === TreeState.CHAOS ? "ASSEMBLE TREE" : "DISASSEMBLE"}
            </button>
            <p className="text-[10px] uppercase tracking-widest text-[#d4af37]/40">
              Double position interpolation system active
            </p>
          </div>
        </div>
      </div>

      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-32 h-32 border-t-4 border-l-4 border-[#d4af37]/20 pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-32 h-32 border-t-4 border-r-4 border-[#d4af37]/20 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 border-b-4 border-l-4 border-[#d4af37]/20 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b-4 border-r-4 border-[#d4af37]/20 pointer-events-none"></div>
    </div>
  );
};

export default App;
