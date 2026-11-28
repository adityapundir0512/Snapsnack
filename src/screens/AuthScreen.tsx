import React, { useState } from 'react';
import { authService } from '../services/authService';
import { ArrowRight, Lock, Mail, User, ShieldCheck } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (isNewUser: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotMode) {
      setResetSent(true);
      setTimeout(() => {
        setForgotMode(false);
        setResetSent(false);
      }, 2500);
      return;
    }

    if (isSignUp) {
      if (!name.trim() || !email.trim() || !password) return;
      authService.signUp(name.trim(), email.trim(), password);
      onAuthSuccess(true); // new user goes to onboarding
    } else {
      if (!email.trim() || !password) return;
      authService.signIn(email.trim(), password);
      onAuthSuccess(false); // existing user
    }
  };

  const handleGoogleAuth = () => {
    authService.signInWithGoogle();
    onAuthSuccess(false);
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-6 bg-[#101010] text-[#F5F5F5] font-poppins relative">
      {/* Top subtle glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 bg-[#F26A0A] opacity-[0.09] blur-[90px] pointer-events-none rounded-full" />

      {/* Top Header */}
      <div className="pt-8 pb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#F26A0A] to-[#8F350B] flex items-center justify-center shadow-orange-glow-sm mb-4">
          <svg
            className="w-6 h-6 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
            <line x1="10" y1="9" x2="10" y2="15" />
            <line x1="14" y1="9" x2="14" y2="15" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
          {forgotMode
            ? 'Reset Password'
            : isSignUp
            ? 'Create Your Account'
            : 'Welcome Back'}
        </h1>
        <p className="text-xs text-[#929292] mt-1 leading-relaxed">
          {forgotMode
            ? 'Enter your email to receive recovery instructions.'
            : isSignUp
            ? 'Scan packaged foods to instantly check health suitability for your body.'
            : 'Log in to access your personalized health scores and scan history.'}
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-[#171717] rounded-[24px] border border-[#2E2E2E] p-5 shadow-card-subtle my-auto">
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {isSignUp && !forgotMode && (
            <div>
              <label className="block text-[#CCCCCC] font-medium mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#202020] border border-[#333] rounded-xl pl-10 pr-3.5 py-3 text-[#F5F5F5] placeholder-[#666] focus:border-[#F26A0A] focus:outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[#CCCCCC] font-medium mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#202020] border border-[#333] rounded-xl pl-10 pr-3.5 py-3 text-[#F5F5F5] placeholder-[#666] focus:border-[#F26A0A] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {!forgotMode && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[#CCCCCC] font-medium">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-[11px] text-[#F26A0A] hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#202020] border border-[#333] rounded-xl pl-10 pr-3.5 py-3 text-[#F5F5F5] placeholder-[#666] focus:border-[#F26A0A] focus:outline-none transition-colors"
                />
              </div>
            </div>
          )}

          {resetSent && (
            <div className="p-3 bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-xl text-[#4ADE80] text-[11px] text-center">
              Password reset link has been dispatched to your email!
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-btn bg-[#F26A0A] hover:bg-[#FF8A3D] text-white font-semibold text-xs tracking-wide shadow-orange-glow active:scale-98 transition-all flex items-center justify-center gap-2 mt-2"
          >
            <span>
              {forgotMode
                ? 'Send Reset Link'
                : isSignUp
                ? 'Continue to Onboarding'
                : 'Log In'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {!forgotMode && (
          <>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#2A2A2A]" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-semibold text-[#666]">
                <span className="bg-[#171717] px-2">or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleAuth}
              className="w-full py-3 rounded-btn bg-[#202020] border border-[#333] hover:bg-[#282828] text-[#F5F5F5] font-medium text-xs flex items-center justify-center gap-2.5 transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2-6.4-4.8L1.9 16.4C3.7 20.2 7.5 23 12 23z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </>
        )}
      </div>

      {/* Bottom Switcher */}
      <div className="pt-4 text-center text-xs text-[#929292]">
        {forgotMode ? (
          <button
            onClick={() => setForgotMode(false)}
            className="text-[#F26A0A] font-medium hover:underline"
          >
            Back to Sign In
          </button>
        ) : isSignUp ? (
          <span>
            Already have an account?{' '}
            <button
              onClick={() => setIsSignUp(false)}
              className="text-[#F26A0A] font-semibold hover:underline ml-1"
            >
              Log In
            </button>
          </span>
        ) : (
          <span>
            Don't have an account?{' '}
            <button
              onClick={() => setIsSignUp(true)}
              className="text-[#F26A0A] font-semibold hover:underline ml-1"
            >
              Sign Up
            </button>
          </span>
        )}
      </div>
    </div>
  );
};
