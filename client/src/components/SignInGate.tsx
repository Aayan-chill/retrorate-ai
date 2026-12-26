import React, { useState } from 'react';
import { signInWithGoogle, hasFirebase } from '../lib/firebase';
import AuthButton from './AuthButton';

const SignInGate: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

    const handleGoogle = async () => {
      setError(null);
      if (!hasFirebase) {
        setError('Auth is not configured for this deployment.');
        return;
      }
      setLoading(true);
      try {
        await signInWithGoogle();
      } catch (e: any) {
        setError(e?.message || 'Google sign-in failed');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900 p-6">
        <div className="max-w-xl w-full bg-gray-800/90 backdrop-blur-sm rounded-2xl p-8 text-center shadow-xl border border-gray-700">
          <h1 className="text-3xl font-bold mb-2 text-white">Sign in to Retro Rate</h1>
          <p className="text-gray-300 mb-6">You need to sign in to use the app and redeem scans. Signing in with Google is recommended.</p>

          {error && <div className="text-red-600 mb-4">{error}</div>}

          <div className="flex flex-col gap-3 items-center">
            <button onClick={handleGoogle} disabled={loading} className="px-6 py-3 rounded-md bg-white border shadow-sm flex items-center gap-3">
              <svg className="w-6 h-6" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg">
                <path fill="#4285F4" d="M533.5 278.4c0-18.6-1.7-36.5-4.9-53.9H272v102.1h146.9c-6.3 34.3-25 63.3-53.3 82.7v68h86.1c50.4-46.6 81.8-114.8 81.8-198.9z"/>
                <path fill="#34A853" d="M272 544.3c72.9 0 134.1-24.1 178.8-65.4l-86.1-68c-24 16.1-54.5 25.6-92.7 25.6-71.2 0-131.6-48-153.1-112.6h-90.6v70.9C79.3 480.1 168.2 544.3 272 544.3z"/>
                <path fill="#FBBC05" d="M118.9 328.9c-10.7-31.6-10.7-65.7 0-97.3v-70.9h-90.6c-39.4 77.9-39.4 169.5 0 247.4l90.6-79.2z"/>
                <path fill="#EA4335" d="M272 107.5c39.6-.6 77.3 14.4 106.2 41.5l79.7-79.7C405.8 21.3 345.7 0 272 0 168.2 0 79.3 64.2 28.9 160.7l90.6 70.9C140.4 155.5 200.8 107.5 272 107.5z"/>
              </svg>
              <span className="font-semibold">Sign in with Google</span>
            </button>

            <div className="text-sm text-gray-400 mt-2">or</div>

            <div className="w-full">
              <AuthButton />
            </div>

            <div className="text-xs text-gray-400 mt-4">We track scans to manage your account. Your email will be used to associate scans with your account.</div>
          </div>
        </div>
      </div>
    );
  };

  export default SignInGate;
