import React, { useState } from 'react';
import { ImageSize } from '../types';
import { generateMusicImage } from '../services/geminiService';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setImageUrl(null);

    try {
      const url = await generateMusicImage(prompt, size);
      setImageUrl(url);
    } catch (err) {
      setError("Failed to generate image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-xl overflow-hidden flex flex-col h-full">
        <div className="p-4 bg-slate-900 border-b border-slate-700 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="font-semibold text-slate-100">AI Art Studio</h3>
        </div>

        <div className="p-4 flex flex-col gap-4 overflow-y-auto">
            <form onSubmit={handleGenerate} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Prompt</label>
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="E.g., A surreal painting of a jazz saxophone solo in space..."
                        className="bg-slate-900 border border-slate-600 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-pink-500 focus:outline-none resize-none h-24"
                    />
                </div>
                
                <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Quality</label>
                    <div className="flex gap-2">
                        {Object.values(ImageSize).map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setSize(s)}
                                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                                    size === s 
                                    ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/20' 
                                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={loading || !prompt}
                    className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-bold shadow-lg transform transition active:scale-[0.98] flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating...
                        </>
                    ) : (
                        'Generate Artwork'
                    )}
                </button>
            </form>

            {error && (
                <div className="p-3 bg-red-900/30 border border-red-500/50 text-red-200 text-sm rounded-lg">
                    {error}
                </div>
            )}

            {imageUrl && (
                <div className="animate-in fade-in zoom-in duration-500 rounded-lg overflow-hidden border border-slate-600 shadow-2xl relative group">
                    <img src={imageUrl} alt="Generated Art" className="w-full h-auto object-cover" />
                    <a 
                        href={imageUrl} 
                        download={`harmony-ai-${Date.now()}.png`}
                        className="absolute bottom-2 right-2 bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm transition-opacity opacity-0 group-hover:opacity-100"
                    >
                        Download
                    </a>
                </div>
            )}
        </div>
    </div>
  );
};

export default ImageGenerator;
