import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { ShieldAlert, User, Lock, ArrowRight, Network, Calendar, RefreshCw } from 'lucide-react';
import api from './api';

import secureBg from './assets/secure_voting_background.png';

export default function Login({ setToken, setIsAdmin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [dob, setDob] = useState('');
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState('login');
    const [role, setRole] = useState('voter');
    const [blockedShow, setBlockedShow] = useState(false);
    const [captcha, setCaptcha] = useState({ num1: 0, num2: 0, answer: '' });

    useEffect(() => {
        generateCaptcha();
    }, [mode]);

    const generateCaptcha = () => {
        setCaptcha({
            num1: Math.floor(Math.random() * 10) + 1,
            num2: Math.floor(Math.random() * 10) + 1,
            answer: ''
        });
    };

    const calculateAge = (dobString) => {
        const today = new Date();
        const birthDate = new Date(dobString);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (mode === 'register') {
            if (!dob) {
                toast.error('Date of Birth is required.');
                return;
            }
            const age = calculateAge(dob);
            if (age < 18) {
                toast.error('You must be at least 18 years old to register to vote.');
                return;
            }
        }

        if (parseInt(captcha.answer) !== (captcha.num1 + captcha.num2)) {
            toast.error('Invalid CAPTCHA solution. Are you human?');
            generateCaptcha();
            return;
        }

        setLoading(true);

        const startTime = Date.now();
        const loginSpeedMs = Date.now() - startTime + Math.random() * 500;
        const dummyIp = '192.168.1.' + Math.floor(Math.random() * 255);

        try {
            if (mode === 'register') {
                await api.post('/auth/register', { username, password, date_of_birth: dob, is_admin: role === 'admin' });
                toast.success(`Registration successful as ${role === 'admin' ? 'Admin' : 'Voter'}. You may now login.`);
                setMode('login');
            } else {
                const res = await api.post('/auth/login', {
                    username,
                    password,
                    ip_address: dummyIp,
                    login_speed_ms: loginSpeedMs,
                });
                toast.success('Authentication verified. Secure session established.');
                setToken(res.data.access_token);
                setIsAdmin(res.data.is_admin);
            }
        } catch (err) {
            if (err.response?.status === 403 && err.response?.data?.detail?.toLowerCase().includes("blocked")) {
                setBlockedShow(true);
            } else {
                toast.error(err.response?.data?.detail || 'An error occurred during authentication.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full flex justify-center mt-12 mb-12 lg:mt-24">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden flex flex-col md:flex-row relative shadow-[0_0_50px_rgba(16,185,129,0.15)]"
            >
                {/* Left branding panel */}
                <div className="md:w-5/12 p-8 flex flex-col justify-between relative overflow-hidden hidden md:flex">
                    <div
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url(${secureBg})` }}
                    ></div>
                    {/* Dark gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-b from-gray-950/80 via-emerald-950/70 to-gray-950/90 mix-blend-multiply"></div>

                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full mix-blend-color-dodge filter blur-3xl opacity-20 animate-pulse"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-color-dodge filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>

                    <div className="relative z-10 flex items-center gap-3">
                        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
                            <ShieldAlert className="text-brand-100" size={28} />
                        </div>
                    </div>

                    <div className="relative z-10 space-y-4">
                        <h2 className="text-3xl font-extrabold text-white leading-tight">
                            Tamper-proof voting infrastructure.
                        </h2>
                        <p className="text-brand-100/80 text-sm leading-relaxed">
                            Protected by AES-256 encryption, SHA-256 hash chaining, and real-time machine learning anomaly detection.
                        </p>
                    </div>
                </div>

                {/* Right login panel */}
                <div className="md:w-7/12 p-8 md:p-12 relative flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={mode}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <div className="mb-10 text-center md:text-left">
                                <h3 className="text-2xl font-bold text-white mb-2">
                                    {mode === 'login' ? 'Establish Secure Session' : 'Initialize Identity'}
                                </h3>
                                <p className="text-gray-400 text-sm">
                                    {mode === 'login'
                                        ? 'Enter your credentials to access the encrypted voting terminal.'
                                        : 'Register your cryptographic identity profile.'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Username</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-400 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3.5 bg-gray-950/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all outline-none backdrop-blur-sm"
                                            required
                                            placeholder="e.g. jsmith24"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-400 transition-colors" size={18} />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3.5 bg-gray-950/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all outline-none backdrop-blur-sm"
                                            required
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {mode === 'register' && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                        >
                                            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Date of Birth</label>
                                            <div className="relative group">
                                                <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-400 transition-colors" size={18} />
                                                <input
                                                    type="date"
                                                    value={dob}
                                                    onChange={(e) => setDob(e.target.value)}
                                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-950/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all outline-none backdrop-blur-sm [color-scheme:dark]"
                                                    required
                                                />
                                            </div>
                                            <p className="text-[10px] text-gray-500 mt-1.5 ml-1 mb-4">Must be 18 years or older.</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div>
                                    <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2 flex items-center justify-between">
                                        <span>Security Verification (Anti-Bot)</span>
                                        <button type="button" onClick={generateCaptcha} className="text-brand-500 hover:text-brand-400 focus:outline-none">
                                            <RefreshCw size={14} />
                                        </button>
                                    </label>
                                    <div className="flex gap-3">
                                        <div className="flex-1 bg-gray-900 border border-gray-700/50 rounded-xl flex items-center justify-center font-mono text-lg font-bold tracking-widest text-brand-400 select-none backdrop-blur-sm">
                                            {captcha.num1} + {captcha.num2} = ?
                                        </div>
                                        <input
                                            type="text"
                                            value={captcha.answer}
                                            onChange={(e) => setCaptcha({ ...captcha, answer: e.target.value })}
                                            className="w-24 px-4 py-3.5 bg-gray-950/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 outline-none text-center font-bold font-mono"
                                            required
                                            maxLength="3"
                                            placeholder="Sum"
                                        />
                                    </div>
                                </div>

                                {mode === 'register' && (
                                    <div className="flex bg-gray-900/50 p-1.5 rounded-xl border border-gray-700/50 backdrop-blur-sm">
                                        <button
                                            type="button"
                                            onClick={() => setRole('voter')}
                                            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'voter' ? 'bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            Voter Access
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRole('admin')}
                                            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${role === 'admin' ? 'bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            Admin Access
                                        </button>
                                    </div>
                                )}

                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3.5 flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                                >
                                    {loading ? (
                                        <Network className="animate-spin" size={20} />
                                    ) : (
                                        <>
                                            {mode === 'login' ? 'Authenticate' : 'Generate Identity'} <ArrowRight size={18} />
                                        </>
                                    )}
                                </motion.button>
                            </form>

                            <div className="mt-8 pt-6 border-t border-gray-800 text-center">
                                <button
                                    onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                                    className="text-gray-400 hover:text-white transition-colors text-sm font-medium"
                                >
                                    {mode === 'login' ? "New operative? Register here." : "Existing identity? Login here."}
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Blocked Dialog */}
            <AnimatePresence>
                {blockedShow && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-gray-900 border border-red-500/50 rounded-2xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(239,68,68,0.2)] text-center relative"
                        >
                            <div className="mx-auto w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                                <ShieldAlert className="text-red-500" size={32} />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Access Blocked</h2>
                            <p className="text-gray-400 mb-8">
                                Our security systems have detected highly anomalous activity corresponding to bot-like behavior. Your access has been temporarily suspended.
                            </p>
                            <button
                                onClick={() => setBlockedShow(false)}
                                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-colors"
                            >
                                Acknowledge
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
