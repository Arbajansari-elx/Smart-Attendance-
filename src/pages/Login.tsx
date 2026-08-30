import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '@/store';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function Login() {
  const [loading, setLoading] = useState(false);
  const { user, showToast } = useAppContext();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      await signInWithPopup(auth, provider);
      showToast('Login process started...', 'info');
      // Navigation will be handled by the useEffect above once auth state updates
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        showToast('Action required: Please enable "Google" in your Firebase Authentication Console!', 'error');
      } else if (error.code !== 'auth/popup-closed-by-user') {
        showToast(error.message, 'error');
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-black p-4 font-sans text-zinc-100 overflow-hidden relative">
      {/* Subtle ambient light for glass effect */}
      <div className="absolute top-[-15%] left-[20%] w-[50%] h-[50%] rounded-full bg-orange-600/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-15%] right-[20%] w-[50%] h-[50%] rounded-full bg-orange-900/20 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-sm space-y-8 relative z-10">
        
        <div className="text-center space-y-3 mb-8 relative">
          <div className="mx-auto h-20 w-20 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl flex items-center justify-center mb-6 shadow-2xl">
            <ShieldCheck className="h-10 w-10 text-orange-500 drop-shadow-[0_0_15px_rgba(249,115,22,0.4)]" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-semibold tracking-wide text-white drop-shadow-sm">Class Attendance</h1>
          <p className="text-xs font-medium text-orange-400 uppercase tracking-widest">Electronics Engineering</p>
        </div>
        
        <div className="bg-zinc-900/40 backdrop-blur-3xl border border-white/10 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden relative">
          
          {/* subtle inner highlight */}
          <div className="absolute inset-0 rounded-[2rem] border border-white/5 pointer-events-none"></div>

          <div className="px-6 py-5 border-b border-white/10 bg-white/5 text-center relative z-10">
            <h2 className="font-semibold text-zinc-300 text-xs uppercase tracking-widest">SECURE CR PORTAL</h2>
          </div>
          
          <div className="p-8 flex flex-col items-center relative z-10">
            
            <p className="text-sm text-zinc-400 mb-8 text-center leading-relaxed">
              Please sign in using an authorized Google account.
            </p>

            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex justify-center items-center gap-3 bg-white/10 border border-white/10 text-white py-4 px-4 rounded-2xl font-semibold text-sm tracking-wide hover:bg-white/20 transition-all shadow-lg backdrop-blur-md disabled:opacity-50 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-white/70" />
              ) : (
                <svg viewBox="0 0 24 24" className="w-5 h-5 opacity-90">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              {loading ? 'Authenticating...' : 'Sign in with Google'}
            </button>
            
          </div>
          <div className="bg-black/20 px-6 py-4 border-t border-white/5 text-center relative z-10">
            <p className="text-[10px] font-medium text-zinc-500 uppercase tracking-[0.2em]">Authorized access only</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center justify-center gap-1.5 z-10">
        <a 
          href="https://arbajansari.vercel.app/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="relative flex items-center justify-center text-[10px] font-bold text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-700 backdrop-blur-sm px-4 py-1.5 rounded-full transition-all tracking-wider shadow-sm"
        >
          {/* Blinking Red Border for "Live" effect */}
          <div className="absolute inset-0 border border-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)] pointer-events-none"></div>
          <span className="relative z-10 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
            POWERED BY ELX
          </span>
        </a>
        <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em]">
          &copy; All rights reserved
        </p>
      </div>
    </div>
  );
}
