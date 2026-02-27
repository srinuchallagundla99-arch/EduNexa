import React, { useState, useRef } from 'react';
import { Search, BookOpen, Video, Image as ImageIcon, Loader2, Sparkles, ArrowRight, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

interface VideoData {
  id: string;
  title: string;
  embedUrl: string;
}

interface ImageData {
  url: string;
  title: string;
}

interface SearchResult {
  explanation: string;
  videos: VideoData[];
  images: ImageData[];
}

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to fetch results');
      }

      const data = await response.json();
      setResult(data);
      
      // Scroll to results after a short delay to allow rendering
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <header className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-72 h-72 bg-emerald-50 rounded-full blur-3xl opacity-50" />
        
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">EduNexa</span>
          </div>
          <div className="hidden sm:flex gap-6 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">How it works</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Subjects</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">About</a>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
              Smart Learning <span className="text-indigo-600">Simplified</span>
            </h1>
            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Ask any question and get AI-powered explanations, educational videos, and visual aids—all in one place.
            </p>
          </motion.div>

          <motion.form 
            onSubmit={handleSearch}
            className="relative max-w-2xl mx-auto"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What would you like to learn today?"
                className="block w-full pl-14 pr-32 py-5 bg-white border-2 border-slate-200 rounded-2xl text-lg focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all shadow-xl shadow-slate-200/50 outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2.5 bottom-2.5 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-indigo-200"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Sparkles className="w-5 h-5" /> Ask</>}
              </button>
            </div>
          </motion.form>
        </div>
      </header>

      {/* Results Section */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-8 flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="font-bold">!</span>
              </div>
              <p>{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div 
              ref={resultsRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-12"
            >
              {/* AI Explanation */}
              <section className="bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="text-indigo-600 w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">AI Explanation</h2>
                </div>
                <div className="markdown-body prose prose-slate max-w-none text-slate-700 text-lg">
                  <ReactMarkdown>{result.explanation}</ReactMarkdown>
                </div>
              </section>

              {/* Videos Section */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Video className="text-emerald-600 w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Educational Videos</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {result.videos.map((video, idx) => (
                    <motion.div 
                      key={video.id + idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group"
                    >
                      <div className="aspect-video relative">
                        <iframe
                          src={video.embedUrl}
                          title={video.title}
                          className="absolute inset-0 w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-slate-800 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                          {video.title}
                        </h3>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Images Section */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <ImageIcon className="text-amber-600 w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">Visual Aids</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {result.images.map((image, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative rounded-2xl overflow-hidden aspect-square shadow-sm border border-slate-100 group cursor-pointer"
                    >
                      <img 
                        src={image.url} 
                        alt={image.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <p className="text-white text-sm font-medium line-clamp-2">{image.title}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {!result && !loading && !error && (
            <div className="py-20 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <GraduationCap className="text-slate-400 w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">Ready to learn?</h3>
              <p className="text-slate-500">Enter a topic above to start your journey.</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">EduNexa</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 EduNexa AI. Empowering students through intelligent learning.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-indigo-600 transition-colors"><ArrowRight className="w-5 h-5" /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
