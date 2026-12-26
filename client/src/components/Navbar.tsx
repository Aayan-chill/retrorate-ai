import React from 'react';
import { useAuth, signOutUser } from '../hooks/useAuth';
import { DEMO_MODE, REPO_URL } from '../config';

const Navbar: React.FC = () => {
    const { user } = useAuth();

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo / Brand */}
                        <div className="flex-shrink-0">
                            <span className="text-xl font-bold text-gray-900 tracking-tight">
                                Retro Rate
                            </span>
                        </div>

                        {/* Right Side - Buttons */}
                        <div className="flex items-center gap-3">
                            {DEMO_MODE && (
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                    Demo
                                </span>
                            )}
                            <a
                                href={REPO_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2 text-sm font-semibold rounded-full transition-all duration-200 ease-out
                                    bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg active:scale-95"
                            >
                                View code
                            </a>

                            {user && (
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-gray-500 hidden sm:block truncate max-w-[150px]">
                                        {user.email}
                                    </span>
                                    <button
                                        onClick={() => signOutUser()}
                                        className="px-5 py-2 text-sm font-semibold rounded-full 
                                            transition-all duration-200 ease-out
                                            bg-transparent text-gray-700 border border-gray-200
                                            hover:bg-gray-50 hover:border-gray-300
                                            active:scale-95"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
};

export default Navbar;
