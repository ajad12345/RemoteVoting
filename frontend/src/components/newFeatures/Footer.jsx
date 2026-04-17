import React from 'react';
import { ShieldAlert, Github, Twitter, Lock } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="w-full mt-auto py-8 border-t border-gray-800 bg-gray-950/80 backdrop-blur-md relative z-20">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center border border-gray-800">
                            <ShieldAlert className="text-brand-500 w-4 h-4" />
                        </div>
                        <span className="font-semibold text-gray-300">Secure IntelliVote</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Lock size={14} className="text-emerald-500" />
                            <span>AES-256 Encrypted</span>
                        </div>
                        <div className="h-4 w-px bg-gray-800"></div>
                        <div className="flex gap-4">
                            <a href="#" className="text-gray-500 hover:text-white transition-colors"><Github size={18} /></a>
                            <a href="#" className="text-gray-500 hover:text-white transition-colors"><Twitter size={18} /></a>
                        </div>
                    </div>
                </div>
                <div className="mt-8 text-center text-xs text-gray-600">
                    &copy; {new Date().getFullYear()} Secure IntelliVote Systems. All rights reserved. Do not distribute without clearance.
                </div>
            </div>
        </footer>
    );
}
