import React, { useMemo } from 'react';
import { KEYS, OCTAVES_TO_DISPLAY, START_OCTAVE } from '../constants';

interface PianoProps {
  activeNotes: string[]; // e.g. ["C", "E", "G"]
  rootNote?: string;
}

const Piano: React.FC<PianoProps> = ({ activeNotes, rootNote }) => {
  // Normalize active notes for comparison (remove octave numbers if present in input, though usually we just get note names)
  const normalizedActiveNotes = useMemo(() => {
    return activeNotes.map(n => n.replace(/[0-9]/g, '').toUpperCase());
  }, [activeNotes]);

  const fullKeys = useMemo(() => {
    const keys = [];
    for (let i = 0; i < OCTAVES_TO_DISPLAY; i++) {
      const octave = START_OCTAVE + i;
      KEYS.forEach((key) => {
        keys.push({ ...key, octave, id: `${key.name}${octave}` });
      });
    }
    // Add one final C to complete the range visually
    keys.push({ name: 'C', type: 'white', octave: START_OCTAVE + OCTAVES_TO_DISPLAY, id: `C${START_OCTAVE + OCTAVES_TO_DISPLAY}` });
    return keys;
  }, []);

  const isNoteActive = (noteName: string) => {
    return normalizedActiveNotes.includes(noteName.toUpperCase());
  };

  const isRoot = (noteName: string) => {
    return rootNote && noteName.toUpperCase() === rootNote.replace(/[0-9]/g, '').toUpperCase();
  };

  return (
    <div className="relative h-48 sm:h-64 w-full bg-slate-800 rounded-xl shadow-2xl overflow-x-auto overflow-y-hidden border border-slate-700 select-none flex justify-center p-4">
      <div className="relative flex h-full">
        {fullKeys.map((key) => {
            if (key.type === 'white') {
                return (
                    <Key 
                        key={key.id}
                        note={key.name}
                        type="white"
                        isActive={isNoteActive(key.name)}
                        isRoot={isRoot(key.name)}
                    />
                );
            }
            return null; 
        })}
        {/* Render Black Keys Absolutely positioned over the white keys */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex">
           {/* We need to mimic the white key flow to position black keys correctly. 
               This is a simplified strategy: We know the sequence.
               A white key has a specific width. A black key sits between specific white keys.
           */}
           {fullKeys.map((key, index) => {
             if (key.type === 'black') {
               // Calculate offset based on previous white keys.
               // Simply put: Count how many white keys came before this black key in the full list
               // Then adjust slightly.
               // A better CSS Grid or Flex approach:
               // White keys are flex items. Black keys are placed in a container with specific left margins.
               // However, for this simplified "flex" piano, we can use a known visual hack or specific spacing.
               
               // Let's use a smarter specific-component approach below.
               return null;
             }
             return null;
           })}
        </div>
        
        {/* 
          Better approach for Mixed Flex/Absolute Piano:
          Render a container for every "slot". 
          But Piano keys are uneven. E-F and B-C have no black key.
          
          Let's use the classic HTML/CSS Piano trick:
          One flex container for White keys.
          Black keys are children of the White keys (or positioned absolutely relative to the container).
          
          Let's retry the render structure for robustness.
        */}
      </div>
      
      {/* Robust Piano Rendering */}
      <div className="relative flex">
         {fullKeys.filter(k => k.type === 'white').map((key, idx) => {
            // Check if this white key should have a black key to its right
            // C, D, F, G, A have black keys to their right.
            // E, B do not.
            const hasBlackKey = ['C', 'D', 'F', 'G', 'A'].includes(key.name);
            const blackKeyName = key.name + '#';
            const isActiveWhite = isNoteActive(key.name);
            const isRootWhite = isRoot(key.name);
            const isActiveBlack = isNoteActive(blackKeyName);
            const isRootBlack = isRoot(blackKeyName);

            return (
                <div key={key.id} className="relative">
                    <div 
                        className={`
                            w-10 sm:w-14 h-40 sm:h-56 border border-slate-400 rounded-b-md mx-[1px]
                            flex items-end justify-center pb-2 transition-colors duration-200
                            ${isActiveWhite ? (isRootWhite ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)]' : 'bg-indigo-300') : 'bg-white hover:bg-slate-100'}
                        `}
                    >
                         <span className={`text-xs font-bold ${isActiveWhite ? 'text-white' : 'text-slate-500'}`}>{key.name}</span>
                    </div>
                    {hasBlackKey && (
                        <div 
                            className={`
                                absolute z-10 top-0 -right-3 sm:-right-4 w-6 sm:w-8 h-24 sm:h-36 
                                rounded-b-md border border-slate-900
                                flex items-end justify-center pb-2 transition-colors duration-200
                                ${isActiveBlack ? (isRootBlack ? 'bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.8)]' : 'bg-indigo-400') : 'bg-slate-900 hover:bg-slate-800'}
                            `}
                        >
                            {isActiveBlack && <span className="text-[10px] text-white font-bold">{blackKeyName}</span>}
                        </div>
                    )}
                </div>
            );
         })}
      </div>

    </div>
  );
};

// Helper sub-component not strictly needed if we map inline, but kept structure clean.
const Key: React.FC<{note: string, type: 'white' | 'black', isActive: boolean, isRoot: boolean}> = ({ note, isActive, isRoot }) => {
    return <div>{/* Placeholder for cleaner extraction if needed later */}</div>
}

export default Piano;
