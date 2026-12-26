import React, { useState, useEffect } from 'react';
import { REPO_URL } from '../config';

const Footer: React.FC = () => {
    const [showBackToTop, setShowBackToTop] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setShowBackToTop(window.scrollY > 400);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative mt-auto">
            {/* Transparent bg with subtle blur so blobs show through */}
            <div className="bg-white/60 backdrop-blur-sm">

                {/* Top Border */}
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                <div className="max-w-7xl mx-auto px-6 py-16">

                    {/* Main Footer Content */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">

                        {/* Brand Section */}
                        <div className="md:col-span-2">
                            <h3 className="text-2xl font-bold text-gray-900 mb-4">Retro Rate</h3>
                            <p className="text-gray-500 max-w-md mb-6 leading-relaxed">
                                A solo project that used AI vision to report on branded and vintage clothing from photos. This site is a demo with sample data.
                            </p>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="text-gray-900 font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-3">
                                <li>
                                    <a href="/" className="text-gray-500 hover:text-gray-900 transition-colors 
                                        hover:translate-x-1 inline-block duration-200">
                                        Home
                                    </a>
                                </li>
                                <li>
                                    <a href="how-it-works.html" target="_blank" rel="noopener noreferrer"
                                        className="text-gray-500 hover:text-gray-900 transition-colors 
                                        hover:translate-x-1 inline-block duration-200">
                                        How It Works
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Legal */}
                        <div>
                            <h4 className="text-gray-900 font-semibold mb-4">About</h4>
                            <ul className="space-y-3">
                                <li>
                                    <a href="privacy.html" target="_blank" rel="noopener noreferrer"
                                        className="text-gray-500 hover:text-gray-900 transition-colors 
                                        hover:translate-x-1 inline-block duration-200">
                                        Privacy
                                    </a>
                                </li>
                                <li>
                                    <a href={REPO_URL} target="_blank" rel="noopener noreferrer"
                                        className="text-gray-500 hover:text-gray-900 transition-colors 
                                        hover:translate-x-1 inline-block duration-200">
                                        Source code
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="pt-8 border-t border-gray-200">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-gray-400 text-sm">
                                © {currentYear} Retro Rate
                            </p>
                            <p className="text-gray-400 text-sm">
                                Made with ❤️ for vintage enthusiasts
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Back to Top Button */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-6 right-6 w-12 h-12 rounded-full 
                    bg-gray-900 shadow-lg shadow-gray-900/20
                    flex items-center justify-center text-white
                    hover:bg-gray-800 hover:scale-110 transition-all duration-300
                    z-50 ${showBackToTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
                aria-label="Back to top"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
            </button>
        </footer>
    );
};

export default Footer;
