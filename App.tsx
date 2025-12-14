import React, { useState, useEffect } from 'react';
import { ChatSession } from '@google/genai';
import { getTheoryAnalysis, createChatSession } from './services/geminiService';
import Piano from './components/Piano';
import ChatInterface from './components/ChatInterface';
import ImageGenerator from './components/ImageGenerator';
import { TheoryData } from './types';

const App: React.FC = () => {
  const [theoryPrompt, setTheoryPrompt] = useState('');
  const [theoryData, setTheoryData] = useState<TheoryData | null>(null);
  const [loadingTheory, setLoadingTheory] = useState(false);
  const [chatSession, setChatSession] = useState<ChatSession | null>(null);
  
  // Navigation state (for mobile mostly, or tabbed view on smaller screens)
  const [activeTab, setActiveTab] = useState<'visualize' | 'art'>('visualize');

  useEffect(() => {
    // Initialize chat session once on mount
    setChatSession(createChatSession());
  }, []);

  const handleTheorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!theoryPrompt.trim()) return;

    setLoadingTheory(true);
    try {
      const data = await getTheoryAnalysis(theoryPrompt);
      setTheoryData(data);
    } catch (error) {
      console.error(error);
      alert('Could not analyze request. Please try again.');
    } finally {
      setLoadingTheory(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
             </div>
             <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">HarmonyAI</h1>
          </div>
          
          <div className="flex gap-2">
              <button 
                onClick={() => setActiveTab('visualize')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'visualize' ? 'bg-slate-800 text-indigo-400 border border-slate-700' : 'text-slate-400 hover:text-slate-200'}`}
              >
                  Studio
              </button>
              <button 
                onClick={() => setActiveTab('art')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'art' ? 'bg-slate-800 text-pink-400 border border-slate-700' : 'text-slate-400 hover:text-slate-200'}`}
              >
                  Art Gen
              </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Col: Interactive Area */}
        <div className={`${activeTab === 'visualize' ? 'block' : 'hidden lg:block'} lg:col-span-8 flex flex-col gap-6`}>
            
            {/* Visualizer Card */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl p-6 flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold text-slate-100">Theory Visualizer</h2>
                    <p className="text-sm text-slate-400">Ask for any scale or chord to see it on the piano.</p>
                </div>

                {/* Input Area */}
                <form onSubmit={handleTheorySubmit} className="relative">
                    <input 
                        type="text" 
                        value={theoryPrompt}
                        onChange={(e) => setTheoryPrompt(e.target.value)}
                        placeholder="e.g., 'C Mixolydian', 'F# Minor 7', 'Eb Major Triad'"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-4 pr-12 text-lg text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-inner"
                    />
                    <button 
                        type="submit" 
                        disabled={loadingTheory || !theoryPrompt}
                        className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg px-4 flex items-center justify-center transition-all"
                    >
                        {loadingTheory ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        )}
                    </button>
                </form>

                {/* Piano Display */}
                <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col items-center justify-center min-h-[300px]">
                    {theoryData ? (
                        <div className="w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                             <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">{theoryData.name}</h3>
                                    <p className="text-indigo-400 font-medium">{theoryData.notes.join(' - ')}</p>
                                </div>
                                <span className="bg-slate-800 px-3 py-1 rounded-full text-xs uppercase tracking-widest text-slate-400 border border-slate-700">
                                    {theoryData.type}
                                </span>
                             </div>
                             
                             <Piano activeNotes={theoryData.notes} rootNote={theoryData.root} />

                             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                                <p className="text-slate-300 italic">"{theoryData.description}"</p>
                             </div>
                        </div>
                    ) : (
                        <div className="text-center text-slate-600 flex flex-col items-center gap-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                            </svg>
                            <p>Enter a scale or chord above to visualize it.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area (Visible below on mobile, or bottom left on desktop) */}
            <div className="flex-1 min-h-[400px]">
                <ChatInterface chatSession={chatSession} />
            </div>
        </div>

        {/* Right Col: Image Gen (Or Toggleable on mobile) */}
        <div className={`${activeTab === 'art' ? 'block' : 'hidden lg:block'} lg:col-span-4 h-full`}>
            <ImageGenerator />
        </div>
      </main>
    </div>
  );
};

export default App;
