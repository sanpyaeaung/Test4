'use client'

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, RefreshCw, Share2, Copy, Menu, X, Star } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { INITIAL_JOKES, CATEGORIES, Joke } from '@/lib/jokes-data';

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

export default function JokeCity() {
  const [jokes, setJokes] = useState<Joke[]>(INITIAL_JOKES);
  const [selectedCategory, setSelectedCategory] = useState("အားလုံး");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredJokes = selectedCategory === "အားလုံး" 
    ? jokes 
    : jokes.filter(j => j.category === selectedCategory);

  const generateJoke = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const prompt = `Tell me a short, funny Burmese joke (ဟာသ). 
      If a category is selected: ${selectedCategory !== "အားလုံး" ? selectedCategory : "General"}.
      Output only the joke content in Myanmar Unicode. No extra text. Do not include titles or category names.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const newJokeText = response.text;
      if (newJokeText) {
        const newJoke: Joke = {
          id: Date.now().toString(),
          content: newJokeText.trim(),
          category: selectedCategory !== "အားလုံး" ? selectedCategory : "အသစ်စက်စက်",
        };
        setJokes(prev => [newJoke, ...prev]);
      }
    } catch (err) {
      console.error(err);
      setError("AI နဲ့ ဟာသထုတ်ရာမှာ အမှားအယွင်းရှိသွားပါတယ်။ ခဏကြာမှ ပြန်ကြိုးစားပေးပါ။");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-[#FF6321] text-black font-sans selection:bg-black selection:text-[#FF6321]">
      {/* Mobile Header */}
      <header className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center bg-[#FF6321] border-b border-black/20">
        <div className="flex items-center space-x-2">
          <Smile className="w-8 h-8 fill-current" />
          <h1 className="text-2xl font-black italic uppercase tracking-tighter">ဟာသ မြို့တော်</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 border border-black rounded-full hover:bg-black hover:text-[#FF6321] transition-colors cursor-pointer">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/90 backdrop-blur-md text-[#FF6321] p-12 flex flex-col justify-center"
          >
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <p className="text-xs uppercase tracking-widest opacity-50 font-bold mb-4">ကဏ္ဍများ</p>
              {CATEGORIES.map((cat, idx) => (
                <motion.button
                  key={cat}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setIsSidebarOpen(false);
                  }}
                  className={`text-5xl md:text-7xl font-black text-left block transition-all hover:translate-x-4 cursor-pointer w-full ${selectedCategory === cat ? 'opacity-100 italic' : 'opacity-30 hover:opacity-100'}`}
                >
                  {cat}
                </motion.button>
              ))}
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="mt-12 text-sm font-bold uppercase tracking-widest border border-[#FF6321] px-6 py-2 rounded-full hover:bg-[#FF6321] hover:text-black transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="pt-32 pb-24 px-6 max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-start"
          >
            <span className="text-xs font-bold uppercase tracking-widest mb-2 border border-black px-2 py-0.5 rounded-full">
              နေ့စဉ် ဟာသ
            </span>
            <h2 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter uppercase mb-6">
              ရယ်မော <br /> ပျော်ရွှင် <br /> <span className="italic opacity-50">နေ့တစ်နေ့</span>
            </h2>
            <button 
              onClick={generateJoke}
              disabled={isLoading}
              className="group flex items-center space-x-4 bg-black text-[#FF6321] px-8 py-5 rounded-full hover:scale-105 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
              <span className="text-xl font-bold uppercase tracking-tight">
                {isLoading ? 'ဟာသရှာဖွေနေဆဲ...' : 'ဟာသ တစ်ခု တောင်းမယ်'}
              </span>
            </button>
            {error && <p className="mt-4 text-sm font-bold text-black bg-white/20 p-2 rounded">{error}</p>}
          </motion.div>
        </div>

        {/* Jokes List */}
        <div className="space-y-12">
          <div className="flex justify-between items-end border-b border-black pb-4 mb-8">
            <h3 className="text-2xl font-black uppercase tracking-tight">စုစည်းမှု ({selectedCategory})</h3>
            <span className="text-xs font-bold opacity-70 italic">နောက်ဆုံးရ ဟာသများ</span>
          </div>

          <div className="relative space-y-12">
            <AnimatePresence mode="popLayout">
              {filteredJokes.map((joke) => (
                <motion.div
                  key={joke.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative bg-[#fff] border-2 border-black p-8 rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                >
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-xs font-black uppercase tracking-widest bg-black text-white px-3 py-1 rounded-full">
                      {joke.category}
                    </span>
                    <div className="flex space-x-2">
                      <button onClick={() => copyToClipboard(joke.content)} className="p-2 hover:bg-black/5 rounded-full transition-colors cursor-pointer" title="Copy">
                        <Copy className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-black/5 rounded-full transition-colors cursor-pointer" title="Share">
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-2xl md:text-3xl font-medium leading-relaxed whitespace-pre-wrap">
                    {joke.content}
                  </p>

                  <div className="absolute -bottom-4 -right-4 bg-black text-[#FF6321] p-3 rounded-2xl rotate-12 group-hover:rotate-0 transition-transform">
                    <Star className="w-6 h-6 fill-current" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-12 text-center border-t border-black/10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-40">
          Created with ❤️ for more laughs
        </p>
      </footer>
    </div>
  );
}
