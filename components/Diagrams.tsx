
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Activity, Cpu, BarChart2, Info, HelpCircle, Zap } from 'lucide-react';

// Reusable Tooltip Component for elegance
const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
  <div className="group relative flex items-center">
    {children}
    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-3 py-2 bg-stone-900 text-white text-[10px] leading-tight rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-stone-700">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-stone-900" />
    </div>
  </div>
);

// --- SURFACE CODE DIAGRAM ---
export const SurfaceCodeDiagram: React.FC = () => {
  const [errors, setErrors] = useState<number[]>([]);
  
  const adjacency: Record<number, number[]> = {
    0: [0, 1],
    1: [0, 2],
    2: [1, 3],
    3: [2, 3],
    4: [0, 1, 2, 3], 
  };

  const stabCoords: Record<number, {x: number, y: number}> = {
    0: {x: 50, y: 20},
    1: {x: 20, y: 50},
    2: {x: 80, y: 50},
    3: {x: 50, y: 80},
  };
  const dataCoords: Record<number, {x: number, y: number}> = {
    0: {x: 20, y: 20},
    1: {x: 80, y: 20},
    4: {x: 50, y: 50},
    2: {x: 20, y: 80},
    3: {x: 80, y: 80},
  };

  const toggleError = (id: number) => {
    setErrors(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);
  };

  const resetErrors = () => {
    setErrors([]);
  };

  const activeStabilizers = [0, 1, 2, 3].filter(stabId => {
    let errorCount = 0;
    Object.entries(adjacency).forEach(([dataId, stabs]) => {
        if (errors.includes(parseInt(dataId)) && stabs.includes(stabId)) {
            errorCount++;
        }
    });
    return errorCount % 2 !== 0;
  });

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-xl shadow-sm border border-stone-200 my-8 relative">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="font-serif text-xl text-stone-800">Interactive: Surface Code Detection</h3>
        <Tooltip text="A topological error correction code.">
          <Info size={16} className="text-stone-300 hover:text-stone-500 cursor-help" />
        </Tooltip>
      </div>
      
      <div className="bg-stone-50 border border-stone-100 p-4 rounded-lg mb-6 text-sm text-stone-600 leading-relaxed max-w-md">
        <p className="mb-2">
          This grid represents a small patch of a quantum surface code. Physical <strong>data qubits</strong> (circles) are prone to noise-induced flips. 
        </p>
        <p>
          <strong>Stabilizers</strong> (squares) measure local parity to detect these flips without destroying the quantum information.
        </p>
        <div className="mt-3 flex items-start gap-2 text-nobel-gold font-medium">
          <HelpCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span>Click any data qubit below to simulate an error and watch the syndrome light up.</span>
        </div>
      </div>
      
      <div className="relative w-64 h-64 bg-[#F5F4F0] rounded-lg border border-stone-200 p-4 flex flex-wrap justify-between content-between relative group">
         {/* Propagation Layer (SVG) */}
         <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            {/* Draw connections for all data qubits, highlight if errored */}
            {Object.entries(adjacency).map(([dataIdStr, stabs]) => {
              const dataId = parseInt(dataIdStr);
              const isErrored = errors.includes(dataId);
              const start = dataCoords[dataId];
              
              return stabs.map(stabId => {
                const end = stabCoords[stabId];
                return (
                  <g key={`conn-${dataId}-${stabId}`}>
                    {/* Base faint connection */}
                    <line 
                      x1={start.x} y1={start.y} 
                      x2={end.x} y2={end.y} 
                      stroke="#E5E7EB" strokeWidth="1" 
                    />
                    {/* Animated propagation path */}
                    <AnimatePresence>
                      {isErrored && (
                        <motion.line
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          exit={{ opacity: 0 }}
                          x1={start.x} y1={start.y} 
                          x2={end.x} y2={end.y} 
                          stroke={stabId % 2 === 0 ? "#3B82F6" : "#EF4444"} // Blue for Z, Red for X
                          strokeWidth="2"
                          strokeDasharray="4 2"
                          filter="url(#glow)"
                        >
                          <animate attributeName="stroke-dashoffset" from="20" to="0" dur="1s" repeatCount="indefinite" />
                        </motion.line>
                      )}
                    </AnimatePresence>
                  </g>
                );
              });
            })}
         </svg>

         {/* Stabilizers */}
         {[
             {id: 0, x: '50%', y: '20%', type: 'Z', color: 'bg-blue-500', desc: 'Z-Stabilizer: Detects X-bit flips'},
             {id: 1, x: '20%', y: '50%', type: 'X', color: 'bg-red-500', desc: 'X-Stabilizer: Detects Z-phase flips'},
             {id: 2, x: '80%', y: '50%', type: 'X', color: 'bg-red-500', desc: 'X-Stabilizer: Detects Z-phase flips'},
             {id: 3, x: '50%', y: '80%', type: 'Z', color: 'bg-blue-500', desc: 'Z-Stabilizer: Detects X-bit flips'},
         ].map(stab => (
             <div key={`stab-cont-${stab.id}`} className="absolute -ml-5 -mt-5" style={{ left: `${stabCoords[stab.id].x}%`, top: `${stabCoords[stab.id].y}%` }}>
                <Tooltip text={stab.desc}>
                  <motion.div
                      className={`w-10 h-10 flex items-center justify-center text-white text-xs font-bold rounded-sm shadow-sm transition-all duration-300 cursor-help ${activeStabilizers.includes(stab.id) ? stab.color + ' opacity-100 scale-110 ring-4 ring-offset-2 ring-stone-200' : 'bg-stone-300 opacity-40'}`}
                  >
                      {stab.type}
                  </motion.div>
                </Tooltip>
             </div>
         ))}

         {/* Data Qubits */}
         {[
             {id: 0, x: '20%', y: '20%'}, {id: 1, x: '80%', y: '20%'},
             {id: 4, x: '50%', y: '50%'}, 
             {id: 2, x: '20%', y: '80%'}, {id: 3, x: '80%', y: '80%'},
         ].map(q => (
             <div key={`data-cont-${q.id}`} className="absolute -ml-4 -mt-4 z-10" style={{ left: `${dataCoords[q.id].x}%`, top: `${dataCoords[q.id].y}%` }}>
                <Tooltip text="Data Qubit: Holds computational state">
                  <button
                      onClick={() => toggleError(q.id)}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${errors.includes(q.id) ? 'bg-stone-800 border-stone-900 text-nobel-gold shadow-lg' : 'bg-white border-stone-300 hover:border-stone-500'}`}
                  >
                      {errors.includes(q.id) && <Activity size={14} className="animate-pulse" />}
                  </button>
                </Tooltip>
             </div>
         ))}
      </div>

      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-4 text-xs font-mono text-stone-500">
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-stone-800"></div> Error</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-blue-500"></div> Z-Check</div>
            <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-red-500"></div> X-Check</div>
        </div>

        <button 
          onClick={resetErrors}
          disabled={errors.length === 0}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all duration-300 border ${
            errors.length > 0 
              ? 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200 hover:text-stone-900' 
              : 'bg-stone-50 text-stone-300 border-stone-100 cursor-not-allowed'
          }`}
        >
          <RotateCcw size={14} />
          RESET SIMULATION
        </button>
      </div>
      
      <div className="mt-4 h-6 text-sm font-serif italic text-stone-600">
        {errors.length === 0 ? "System is stable." : `Detected ${activeStabilizers.length} parity violations.`}
      </div>
    </div>
  );
};

// --- TRANSFORMER DECODER DIAGRAM ---
export const TransformerDecoderDiagram: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
        setStep(s => (s + 1) % 4);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const getStageDescription = () => {
    switch(step) {
      case 0: return "The input: spatial-temporal patterns of detected parity violations.";
      case 1: 
      case 2: return "The neural engine: identifying correlations between hardware-specific noise.";
      case 3: return "The solution: predicting which physical correction restores the qubit state.";
      default: return "";
    }
  };

  return (
    <div className="flex flex-col items-center p-8 bg-[#F5F4F0] rounded-xl border border-stone-200 my-8">
      <h3 className="font-serif text-xl mb-4 text-stone-900">AlphaQubit Architecture</h3>
      <p className="text-sm text-stone-600 mb-6 text-center max-w-md">
        A neural pipeline designed to decode information over multiple quantum measurement cycles.
      </p>

      <div className="relative w-full max-w-lg h-64 bg-white rounded-lg shadow-inner overflow-hidden mb-6 border border-stone-200 flex items-center justify-center gap-8 p-4">
        
        {/* Input Stage */}
        <div className="flex flex-col items-center gap-2">
            <Tooltip text="Raw syndrome history from the processor">
              <div className={`w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-colors duration-500 cursor-help ${step === 0 ? 'border-nobel-gold bg-nobel-gold/10' : 'border-stone-200 bg-stone-50'}`}>
                  <div className="grid grid-cols-3 gap-1">
                      {[...Array(9)].map((_, i) => <div key={i} className={`w-2 h-2 rounded-full ${Math.random() > 0.7 ? 'bg-stone-800' : 'bg-stone-300'}`}></div>)}
                  </div>
              </div>
            </Tooltip>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Syndrome</span>
        </div>

        {/* Arrows */}
        <motion.div animate={{ opacity: step >= 1 ? 1 : 0.3, x: step >= 1 ? 0 : -5 }} className="text-stone-400">→</motion.div>

        {/* Transformer Stage */}
        <div className="flex flex-col items-center gap-2">
            <Tooltip text="Multi-head attention & Recurrent memory blocks">
              <div className={`w-24 h-24 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-colors duration-500 relative overflow-hidden cursor-help ${step === 1 || step === 2 ? 'border-stone-800 bg-stone-900 text-white' : 'border-stone-200 bg-stone-50'}`}>
                  <Cpu size={24} className={step === 1 || step === 2 ? 'text-nobel-gold animate-pulse' : 'text-stone-300'} />
                  {step === 1 && (
                      <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-full h-[1px] bg-nobel-gold absolute top-1/3 animate-ping"></div>
                          <div className="w-full h-[1px] bg-nobel-gold absolute top-2/3 animate-ping delay-75"></div>
                      </div>
                  )}
              </div>
            </Tooltip>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Transformer</span>
        </div>

        {/* Arrows */}
        <motion.div animate={{ opacity: step >= 3 ? 1 : 0.3, x: step >= 3 ? 0 : -5 }} className="text-stone-400">→</motion.div>

        {/* Output Stage */}
        <div className="flex flex-col items-center gap-2">
            <Tooltip text="Logical error classification & correction output">
              <div className={`w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-colors duration-500 cursor-help ${step === 3 ? 'border-green-500 bg-green-50' : 'border-stone-200 bg-stone-50'}`}>
                  {step === 3 ? (
                      <span className="text-2xl font-serif text-green-600">X</span>
                  ) : (
                      <span className="text-2xl font-serif text-stone-300">?</span>
                  )}
              </div>
            </Tooltip>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Correction</span>
        </div>

      </div>

      <div className="h-12 text-center px-4">
        <p className="text-xs font-serif italic text-stone-500 transition-all duration-500">
          {getStageDescription()}
        </p>
      </div>

      <div className="flex gap-2 mt-4">
          {[0, 1, 2, 3].map(s => (
              <div key={s} className={`h-1 rounded-full transition-all duration-300 ${step === s ? 'w-8 bg-nobel-gold' : 'w-2 bg-stone-300'}`}></div>
          ))}
      </div>
    </div>
  );
};

// --- PERFORMANCE CHART ---
export const PerformanceMetricDiagram: React.FC = () => {
    const [distance, setDistance] = useState<3 | 5 | 11>(5);
    const [hoveredBar, setHoveredBar] = useState<'mwpm' | 'alpha' | null>(null);
    
    const data = {
        3: { mwpm: 3.5, alpha: 2.9 },
        5: { mwpm: 3.6, alpha: 2.75 },
        11: { mwpm: 0.0041, alpha: 0.0009 } 
    };

    const currentData = data[distance];
    const maxVal = Math.max(currentData.mwpm, currentData.alpha) * 1.25;
    
    const formatValue = (val: number) => {
        if (val < 0.01) return val.toFixed(4) + '%';
        return val.toFixed(2) + '%';
    }

    const annotations = useMemo(() => {
        const insights = {
            3: {
                mwpm: "Struggles with basic noise correlations even at this low code distance.",
                alpha: "Accurately models small-scale noise distributions from the start."
            },
            5: {
                mwpm: "Scaling shows improvement but is limited by simplified noise assumptions.",
                alpha: "Demonstrates superior scaling by learning hardware-specific error biases."
            },
            11: {
                mwpm: "Performance begins to floor due to unhandled complex crosstalk effects.",
                alpha: "Suppresses errors to near-zero (4.5x improvement), reaching fault-tolerant regimes."
            }
        };
        return insights[distance];
    }, [distance]);

    return (
        <div className="flex flex-col md:flex-row gap-8 items-center p-8 bg-stone-900 text-stone-100 rounded-xl my-8 border border-stone-800 shadow-lg relative overflow-hidden">
            <div className="flex-1 min-w-[240px]">
                <h3 className="font-serif text-xl mb-2 text-nobel-gold">Performance vs Standard</h3>
                <p className="text-stone-400 text-sm mb-4 leading-relaxed">
                    AlphaQubit consistently achieves lower logical error rates (LER) than the standard Minimum-Weight Perfect Matching (MWPM) decoder.
                </p>
                
                {/* Definition Box */}
                <div className="bg-stone-800/50 border border-stone-700 p-4 rounded-lg mb-6 text-xs text-stone-300 leading-relaxed group relative">
                  <div className="flex items-center gap-2 text-nobel-gold mb-1 font-bold">
                    <Tooltip text="LER = Errors remaining after decoding">
                      <div className="flex items-center gap-2 cursor-help">
                        <Info size={14} /> 
                        <span>WHAT IS LER?</span>
                      </div>
                    </Tooltip>
                  </div>
                  <p>
                    <strong>Logical Error Rate</strong> measures the probability of a computational error occurring after all correction steps. To build a useful quantum computer, we need decoders that drive this rate as close to zero as possible.
                  </p>
                </div>

                <div className="flex gap-2 mt-6">
                    {[3, 5, 11].map((d) => (
                        <button 
                            key={d}
                            onClick={() => setDistance(d as any)} 
                            className={`px-3 py-1.5 rounded text-sm font-medium transition-all duration-200 border ${
                              distance === d 
                                ? 'bg-nobel-gold text-stone-900 border-nobel-gold shadow-[0_0_15px_rgba(197,160,89,0.4)] scale-105 z-10' 
                                : 'bg-transparent text-stone-400 border-stone-700 hover:border-stone-500 hover:text-stone-200'
                            }`}
                        >
                            Distance {d}
                        </button>
                    ))}
                </div>
                <div className="mt-6 font-mono text-[10px] text-stone-500 flex items-center gap-2">
                    <BarChart2 size={14} className="text-nobel-gold" /> 
                    <span>LOGICAL ERROR RATE (LOWER IS BETTER)</span>
                </div>
            </div>
            
            <div className="relative w-64 h-72 bg-stone-800/50 rounded-xl border border-stone-700/50 p-6 flex justify-around items-end">
                <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none opacity-10">
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                </div>

                {/* Dynamic Annotation Bubble */}
                <AnimatePresence>
                  {hoveredBar && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 10 }}
                      className="absolute top-4 left-4 right-4 bg-stone-900/95 border border-stone-700 p-3 rounded-lg z-20 shadow-2xl backdrop-blur-md"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Zap size={12} className={hoveredBar === 'alpha' ? 'text-nobel-gold' : 'text-stone-500'} />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-stone-300">
                          {hoveredBar === 'alpha' ? 'AlphaQubit Insight' : 'Standard Decoder'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400 leading-relaxed font-serif italic">
                        {annotations[hoveredBar]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* MWPM Bar */}
                <div 
                  className="w-20 flex flex-col justify-end items-center h-full z-10"
                  onMouseEnter={() => setHoveredBar('mwpm')}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                    <div className="flex-1 w-full flex items-end justify-center relative mb-3">
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={distance + 'mwpm'}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute -top-5 w-full text-center text-[10px] font-mono text-stone-400 font-bold bg-stone-900/90 py-1 px-1 rounded backdrop-blur-sm border border-stone-700/50 shadow-sm whitespace-nowrap"
                            >
                                {formatValue(currentData.mwpm)}
                            </motion.div>
                        </AnimatePresence>
                        <motion.div 
                            className={`w-full bg-stone-600 rounded-t-md border-t border-x border-stone-500/30 cursor-help transition-all duration-300 ${hoveredBar === 'mwpm' ? 'brightness-125' : 'brightness-100 opacity-60'}`}
                            initial={{ height: 0, scaleY: 0.8 }}
                            animate={{ 
                                height: `${(currentData.mwpm / maxVal) * 100}%`,
                                scaleY: [0.95, 1.05, 1],
                                filter: ["brightness(1)", "brightness(1.5)", "brightness(1)"]
                            }}
                            key={`mwpm-bar-${distance}`}
                            transition={{ 
                                height: { type: "spring", stiffness: 120, damping: 18 },
                                scaleY: { duration: 0.3, ease: "easeOut" },
                                filter: { duration: 0.4 }
                            }}
                        />
                    </div>
                    <div className="h-6 flex items-center text-[10px] font-bold text-stone-500 uppercase tracking-wider">Standard</div>
                </div>

                {/* AlphaQubit Bar */}
                <div 
                  className="w-20 flex flex-col justify-end items-center h-full z-10"
                  onMouseEnter={() => setHoveredBar('alpha')}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                     <div className="flex-1 w-full flex items-end justify-center relative mb-3">
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={distance + 'alpha'}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute -top-5 w-full text-center text-[10px] font-mono text-nobel-gold font-bold bg-stone-900/90 py-1 px-1 rounded backdrop-blur-sm border border-nobel-gold/30 shadow-sm whitespace-nowrap"
                            >
                                {formatValue(currentData.alpha)}
                            </motion.div>
                        </AnimatePresence>
                        <motion.div 
                            className={`w-full bg-nobel-gold rounded-t-md shadow-[0_0_20px_rgba(197,160,89,0.25)] relative overflow-hidden cursor-help transition-all duration-300 ${hoveredBar === 'alpha' ? 'scale-x-105' : 'opacity-80'}`}
                            initial={{ height: 0, scaleY: 0.8 }}
                            animate={{ 
                                height: Math.max(1, (currentData.alpha / maxVal) * 100) + '%',
                                scaleY: [0.95, 1.1, 1],
                                filter: ["brightness(1)", "brightness(1.8)", "brightness(1)"]
                            }}
                            key={`alpha-bar-${distance}`}
                            transition={{ 
                                height: { type: "spring", stiffness: 100, damping: 14, delay: 0.05 },
                                scaleY: { duration: 0.4, ease: "easeOut", delay: 0.05 },
                                filter: { duration: 0.5, delay: 0.05 }
                            }}
                        >
                            <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: [0, 0.5, 0] }}
                                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                                  className="absolute inset-0 bg-white"
                            />
                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
                        </motion.div>
                    </div>
                     <div className="h-6 flex items-center text-[10px] font-bold text-nobel-gold uppercase tracking-wider">AlphaQubit</div>
                </div>
            </div>
        </div>
    )
}
