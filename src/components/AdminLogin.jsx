import React, { useState } from 'react';
import { Lock, Mail, KeyRound, ArrowLeft, AlertCircle, CheckCircle2, UserPlus, LogIn, Loader2 } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';

export default function AdminLogin({ onBack }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetFormState = () => {
    setError('');
    setInfoMsg('');
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    if (!auth) {
      setError('Firebase Auth is not initialized. Please check your .env file configuration.');
      return;
    }

    try {
      setIsSubmitting(true);
      resetFormState();
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      console.error("Firebase Sign In Error:", err);
      if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        setError('Firebase API Key is invalid or set to a placeholder in .env. Please provide your real API key.');
      } else if (err.code === 'auth/configuration-not-found') {
        setError('Email/Password Authentication is not enabled in Firebase Console. Go to Firebase Console -> Authentication -> Sign-in method and enable Email/Password.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid email or password. Please check your credentials.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again later.');
      } else {
        setError(err.message || 'Failed to sign in. Please check your credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password should be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your password.');
      return;
    }
    if (!auth) {
      setError('Firebase Auth is not initialized. Please check your .env file configuration.');
      return;
    }

    try {
      setIsSubmitting(true);
      resetFormState();
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      // Explicitly sign out so user must manually log in
      await signOut(auth);
      // Switch back to Sign In mode with prefilled email & success message
      setMode('signin');
      setPassword('');
      setConfirmPassword('');
      setInfoMsg('Account created successfully! You can now sign in with your email and password.');
    } catch (err) {
      console.error("Firebase Sign Up Error:", err);
      if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        setError('Firebase API Key is invalid or set to a placeholder in .env. Please provide your real API key.');
      } else if (err.code === 'auth/configuration-not-found') {
        setError('Email/Password Authentication is not enabled in Firebase Console. Go to Firebase Console -> Authentication -> Sign-in method and enable Email/Password.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Please sign in instead.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message || 'Failed to create account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!auth || !googleProvider) {
      setError('Firebase Google Auth is not initialized.');
      return;
    }
    try {
      setIsSubmitting(true);
      resetFormState();
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error("Firebase Google Auth Error:", err);
      if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        setError('Firebase API Key is invalid or set to a placeholder in .env. Please provide your real API key.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing.');
      } else {
        setError(err.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address to receive a password reset link.');
      return;
    }
    if (!auth) {
      setError('Firebase Auth is not initialized.');
      return;
    }

    try {
      setIsSubmitting(true);
      resetFormState();
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg('If an account exists for this email, a password reset link has been sent. Please check your inbox.');
    } catch (err) {
      console.error("Password Reset Error:", err);
      if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        setError('Firebase API Key is invalid or set to a placeholder in .env.');
      } else {
        setInfoMsg('If an account exists for this email, a password reset link has been sent. Please check your inbox.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-900 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200">
        {/* Header Icon & Title */}
        <div className="w-14 h-14 rounded-2xl bg-slate-900 text-amber-400 mx-auto flex items-center justify-center mb-4 shadow-md">
          <Lock className="w-7 h-7" />
        </div>

        <h1 className="text-2xl font-black text-slate-800 text-center mb-1">
          Bhanzu Staff Admin Portal
        </h1>
        <p className="text-xs font-extrabold text-slate-500 text-center mb-6">
          {mode === 'reset'
            ? 'Reset your Admin account password'
            : mode === 'signup'
            ? 'Create a new Admin account'
            : 'Sign in to access question replacement dashboard'}
        </p>

        {/* Configuration Warning Banner if API Key is placeholder */}
        {!isFirebaseConfigured && (
          <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900 space-y-1">
            <div className="font-black flex items-center gap-1.5 text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>Firebase API Key Required</span>
            </div>
            <p className="text-[11px] text-amber-800/90 leading-tight">
              Firebase credentials are set to placeholders in your <code>.env</code> file. Please update <code>VITE_FIREBASE_API_KEY</code> with your real Firebase config key to enable live authentication.
            </p>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-extrabold text-red-600 flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Info Banner */}
        {infoMsg && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800 flex items-start gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Toggle Mode Navigation (Sign In vs Sign Up) */}
        {mode !== 'reset' && (
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                resetFormState();
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signin'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signup');
                resetFormState();
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>
        )}

        {/* MODE 1: PASSWORD RESET FORM */}
        {mode === 'reset' && (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div>
              <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@bhanzu.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl font-black text-xs text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Reset Email...</span>
                </>
              ) : (
                <span>Send Password Reset Email</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signin');
                resetFormState();
              }}
              className="w-full text-xs font-extrabold text-slate-500 hover:text-slate-800 text-center block pt-2"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {/* MODE 2: SIGN IN FORM */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@bhanzu.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-black tracking-wider text-slate-400 uppercase">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    resetFormState();
                  }}
                  className="text-[11px] font-bold text-amber-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl font-black text-xs text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Log In with Email</span>
              )}
            </button>

            <div className="relative my-4 flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[10px] font-extrabold text-slate-400 uppercase absolute">
                OR
              </span>
            </div>

            {/* GOOGLE SIGN IN BUTTON */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-2xl font-extrabold text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 shadow-xs flex items-center justify-center gap-2.5 transition-all active:scale-95 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>

            <p className="text-xs font-extrabold text-slate-500 text-center pt-2">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  resetFormState();
                }}
                className="text-amber-600 font-black hover:underline"
              >
                Sign Up
              </button>
            </p>
          </form>
        )}

        {/* MODE 3: SIGN UP FORM */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
                Admin Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="newadmin@bhanzu.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
                Create Password * (min 6 chars)
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black tracking-wider text-slate-400 uppercase mb-1.5">
                Confirm Password *
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-extrabold text-slate-800 outline-none focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl font-black text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Admin Account</span>
              )}
            </button>

            <div className="relative my-4 flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[10px] font-extrabold text-slate-400 uppercase absolute">
                OR
              </span>
            </div>

            {/* GOOGLE SIGN IN BUTTON */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-2xl font-extrabold text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 shadow-xs flex items-center justify-center gap-2.5 transition-all active:scale-95 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign up with Google</span>
            </button>

            <p className="text-xs font-extrabold text-slate-500 text-center pt-2">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  resetFormState();
                }}
                className="text-amber-600 font-black hover:underline"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Student App</span>
          </button>
        </div>
      </div>
    </div>
  );
}
