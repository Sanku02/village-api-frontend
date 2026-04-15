import { useState, useEffect } from 'react';
import { Search, MapPin, Loader2, Copy, LogOut, X } from 'lucide-react';

interface Village {
  value: string;
  label: string;
  fullAddress: string;
  hierarchy: {
    village: string;
    subDistrict: string;
    district: string;
    state: string;
    country: string;
  };
}

const HighlightText = ({ text, highlight }: { text: string; highlight: string }) => {
  if (!highlight.trim()) return <span>{text}</span>;
  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text.split(regex);
  return (
    <span>
      {parts.map((part, i) => 
        regex.test(part) ? (
          <span key={i} className="text-blue-600 font-black underline decoration-blue-200 decoration-2 underline-offset-2">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<Village[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);

 const API_KEY = import.meta.env.VITE_API_KEY;
 const API_SECRET = import.meta.env.VITE_API_SECRET;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === "admin@villageapi.com" && password === "password123") {
      setIsAuthenticated(true);
      setAuthError("");
    } else {
      setAuthError("Try admin@villageapi.com / password123");
    }
  };

  const handleExit = () => {
    setIsAuthenticated(false);
    setEmail("");
    setPassword("");
    setSearchTerm("");
    setResults([]);
    setSelectedVillage(null);
  };

  const handleSearch = async (query: string) => {
    if (!query) return;
    setIsLoading(true);
    try {
      const response = await fetch(`https://village-api-backend.onrender.com/v1/autocomplete?q=${query}`, {
        headers: { 'X-API-Key': API_KEY, 'X-API-Secret': API_SECRET }
      });
      const data = await response.json();
      if (data.success) setResults(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.length >= 1) handleSearch(searchTerm);
      else { setResults([]); setIsLoading(false); }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-slate-200">
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="p-4 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-200"><Search className="w-8 h-8 text-white" /></div>
            <h1 className="text-2xl font-bold text-slate-900">Village API Console</h1>
            <p className="text-slate-500 text-sm">Sign in to manage your credentials</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" required placeholder="Email Address" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type="password" required placeholder="Password" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={password} onChange={(e) => setPassword(e.target.value)} />
            {authError && <p className="text-red-500 text-xs text-center">{authError}</p>}
            <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all active:scale-95">Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* HEADER */}
      <header className="max-w-6xl mx-auto bg-slate-900 text-white p-6 rounded-t-2xl flex justify-between items-center shadow-xl">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-blue-500 rounded-lg"><Search className="w-5 h-5 text-white" /></div>
          <h1 className="text-xl font-semibold">Village API <span className="text-slate-400 font-light">Console</span></h1>
        </div>
        <button onClick={handleExit} className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors">
          <LogOut className="w-4 h-4" /><span className="text-sm font-medium">Exit Console</span>
        </button>
      </header>

      {/* MAIN GRID */}
      <main className="max-w-6xl mx-auto bg-white border-x border-b border-slate-200 rounded-b-2xl shadow-sm p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left Side: Credentials */}
        <section className="space-y-6">
          <h2 className="font-bold text-slate-800 flex items-center gap-2"><Copy className="w-5 h-5 text-blue-500" /> API Credentials</h2>
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Public Key</p>
              <div className="flex bg-white border rounded-lg p-2.5 items-center justify-between">
                <code className="text-xs text-slate-600 truncate">{API_KEY}</code>
                <Copy className="w-4 h-4 text-slate-300 cursor-pointer hover:text-blue-500" onClick={() => navigator.clipboard.writeText(API_KEY)} />
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Secret Key</p>
              <div className="flex bg-white border rounded-lg p-2.5 items-center justify-between">
                <code className="text-xs text-slate-600 italic">••••••••••••••••</code>
                <Copy className="w-4 h-4 text-slate-300 cursor-pointer hover:text-blue-500" onClick={() => navigator.clipboard.writeText(API_SECRET)} />
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Explorer */}
        <section className="space-y-6">
          <h2 className="font-bold text-slate-800 flex items-center gap-2"><Search className="w-5 h-5 text-emerald-500" /> Live API Explorer</h2>
          <div className="relative group">
            <Search className="absolute left-3 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500" />
            <input type="text" placeholder="Search village (e.g. Jhepi)..." className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            {isLoading && <Loader2 className="absolute right-3 top-3.5 w-5 h-5 text-blue-500 animate-spin" />}
          </div>

          <div className="h-[350px] overflow-y-auto bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-2">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" /><p className="text-sm">Querying Database...</p>
              </div>
            ) : results.length > 0 ? (
              results.map((v) => (
                <div key={v.value} onClick={() => setSelectedVillage(v)} className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedVillage?.value === v.value ? 'border-blue-500 bg-blue-50 shadow-md scale-[1.02]' : 'bg-white border-slate-100 hover:border-blue-200'}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-bold text-slate-900"><HighlightText text={v.label} highlight={searchTerm} /></p>
                      <p className="text-[10px] text-slate-500 flex items-center mt-1"><MapPin className="w-3 h-3 mr-1" />{v.hierarchy.district}, {v.hierarchy.state}</p>
                    </div>
                    <span className="text-[9px] font-bold bg-white border border-slate-200 px-2 py-0.5 rounded-full text-slate-400">SELECT</span>
                  </div>
                </div>
              ))
            ) : searchTerm.length >= 1 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No results for "{searchTerm}"</div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-300 text-[10px] uppercase font-bold tracking-widest">Start Typing...</div>
            )}
          </div>
        </section>
      </main>

      {/* IDENTITY PROFILE - The "Better Notion" Layout */}
      {selectedVillage && (
        <article className="max-w-6xl mx-auto mt-8 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-500">
          <div className="bg-slate-900 p-5 flex justify-between items-center text-white">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-bold tracking-widest uppercase">Village Identity Profile</span>
            </div>
            <button onClick={() => setSelectedVillage(null)} className="p-2 hover:bg-slate-800 rounded-full transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-2 space-y-10">
              {/* Top Section: Identity */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-100 pb-6">
                <div>
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-2">Verified Village Name</p>
                  <h2 className="text-5xl font-extrabold text-slate-900 tracking-tight">{selectedVillage!.label}</h2>
                </div>
                <div className="mt-6 sm:mt-0">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Official Code</p>
                  <p className="text-2xl font-mono font-bold text-slate-700">{selectedVillage!.value.replace('village_id_', '')}</p>
                </div>
              </div>

              {/* Middle Section: Discovery Path */}
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Administrative Discovery Path</p>
                <nav className="flex flex-wrap items-center gap-3">
                  <span className="px-4 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-100">{selectedVillage!.hierarchy.state}</span>
                  <span className="text-slate-300">/</span>
                  <span className="text-slate-700 text-sm font-bold">{selectedVillage!.hierarchy.district}</span>
                  <span className="text-slate-300">/</span>
                  <span className="text-slate-500 text-sm font-medium italic">{selectedVillage!.hierarchy.subDistrict}</span>
                </nav>
              </div>
            </div>

            {/* Action Panel */}
            <aside className="bg-slate-50 rounded-3xl border border-slate-200 p-6 flex flex-col justify-center gap-4 shadow-inner">
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedVillage!.fullAddress)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-4 bg-white border-2 border-blue-600 text-blue-600 font-bold rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                <MapPin className="w-4 h-4" /><span>View Maps</span>
              </a>
              <button onClick={() => { navigator.clipboard.writeText(selectedVillage!.fullAddress); alert("Copied!"); }} className="flex items-center justify-center gap-2 w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg">
                <Copy className="w-4 h-4" /><span>Copy Address</span>
              </button>
            </aside>
          </div>
          
          <footer className="px-8 py-4 bg-slate-50 border-t flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
            <p>© 2026 LGD Census Optimized Data</p>
            <p className="text-emerald-500">Security Clearance Level: Admin</p>
          </footer>
        </article>
      )}

      <footer className="mt-10 text-center text-[10px] text-slate-400 uppercase tracking-[0.3em]">
        Built with React, Vite & Neon DB • 445,000+ Villages Verified
      </footer>
    </div>
  );
}