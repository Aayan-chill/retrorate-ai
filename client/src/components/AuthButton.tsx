import React, { useState } from 'react';
import { auth, hasFirebase } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useAuth, signOutUser } from '../hooks/useAuth';

const provider = new GoogleAuthProvider();

const AuthButton: React.FC = () => {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const signInWithGoogle = async () => {
    if (!hasFirebase) {
      setError('Auth is not enabled for this deployment.');
      return;
    }
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      setError(e.message || 'Google sign-in failed');
    }
  };

  const signIn = async () => {
    if (!hasFirebase) {
      setError('Auth is not enabled for this deployment.');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e: any) {
      setError(e.message || 'Sign-in failed');
    }
  };

  const register = async () => {
    if (!hasFirebase) {
      setError('Auth is not enabled for this deployment.');
      return;
    }
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e: any) {
      setError(e.message || 'Registration failed');
    }
  };

  if (user)
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-700">{user.email}</span>
        <button onClick={() => signOutUser()} className="px-3 py-1 text-sm border rounded">Sign out</button>
      </div>
    );

  return (
    <div>
      <button onClick={() => setShow(true)} className="px-3 py-1 bg-black text-white rounded">Sign in</button>
      {show && (
        <>
          {/* Backdrop with blur */}
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShow(false)}>
            {/* Modal content */}
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 relative" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setShow(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">×</button>
              <h2 className="text-xl font-semibold mb-4">Sign in</h2>
              {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
              <div className="flex flex-col gap-3">
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="p-2 border rounded" />
                <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" className="p-2 border rounded" />
                <div className="flex gap-2">
                  <button onClick={signIn} className="px-3 py-1 bg-gray-900 text-white rounded">Sign in</button>
                  <button onClick={register} className="px-3 py-1 border rounded">Register</button>
                </div>
                <div className="mt-2">
                  <button onClick={signInWithGoogle} className="px-3 py-1 bg-white border rounded w-full">Sign in with Google</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AuthButton;
