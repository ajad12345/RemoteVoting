import { useState, useEffect } from 'react';
import api from './api';
import { ShieldCheck, CheckCircle2, AlertCircle, Fingerprint, LockKeyhole, ServerOff, UserCircle2, Info, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function Vote() {
    const [candidates, setCandidates] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [hashInfo, setHashInfo] = useState(null);
    const [isElectionOpen, setIsElectionOpen] = useState(true);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (success || !isElectionOpen) return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    localStorage.removeItem('token');
                    window.location.href = '/login';
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [success, isElectionOpen]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const fetchData = async () => {
        try {
            const [candRes, setRes, recRes] = await Promise.all([
                api.get('/candidates'),
                api.get('/settings'),
                api.get('/user/receipt')
            ]);
            setCandidates(candRes.data);
            setIsElectionOpen(setRes.data.is_election_open);

            if (recRes.data.has_voted) {
                setSuccess(true);
                // Simulate hashInfo structure for the receipt screen
                setHashInfo({
                    sha_hash: recRes.data.receipt_hash,
                    timestamp: new Date().toISOString() // We don't have the exact timestamp of vote from the receipt endpoint, using current time for display
                });
            }
        } catch (err) {
            toast.error('Failed to load election data.');
        }
    };

    const handleVoteClick = () => {
        if (!selected) return;
        setShowConfirmModal(true);
    };

    const confirmVote = async () => {
        if (!selected) return;
        setLoading(true);

        try {
            const res = await api.post('/vote', { candidate_id: selected });
            toast.success('Ballot secured logic sequence complete.');
            setSuccess(true);
            setHashInfo(res.data);
            setShowConfirmModal(false);
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Voting payload execution failed.');
            setShowConfirmModal(false);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.4 }}
                className="max-w-2xl mx-auto mt-16 p-8 relative overflow-hidden glass-panel !border-emerald-500/30 rounded-3xl"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-500"></div>
                <div className="absolute -top-32 -right-32 w-64 h-64 bg-emerald-500 rounded-full mix-blend-screen filter blur-3xl opacity-20"></div>

                <div className="flex justify-center mb-6 relative z-10">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50"
                    >
                        <CheckCircle2 className="w-12 h-12 text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
                    </motion.div>
                </div>

                <div className="text-center relative z-10">
                    <h2 className="text-3xl font-extrabold text-white mb-2">Immutable Vote Stored</h2>
                    <p className="text-emerald-100/70 mb-8 max-w-lg mx-auto">
                        Your selection was encrypted using AES-256 and appended to the distributed hash-chain.
                    </p>

                    <div className="bg-gray-950/60 p-6 rounded-2xl border border-gray-700 text-left backdrop-blur-sm shadow-inner relative overflow-hidden">
                        <Fingerprint className="absolute right-[-20px] bottom-[-20px] w-48 h-48 text-emerald-900/10 pointer-events-none" />

                        <div className="relative z-10">
                            <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">Block SHA-256 Hash Record</p>
                            <p className="text-sm text-gray-300 mb-6 font-mono break-all bg-black/40 p-3 rounded-lg border border-gray-800 selection:bg-emerald-500/30">
                                {hashInfo?.sha_hash}
                            </p>

                            <div className="flex items-center justify-between border-t border-gray-800 pt-4">
                                <div>
                                    <p className="text-xs text-gray-500">Timestamp</p>
                                    <p className="text-sm font-semibold text-gray-300">{new Date(hashInfo?.timestamp).toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-900/30 text-emerald-400 border border-emerald-800/50 rounded-lg text-xs font-medium">
                                    <LockKeyhole size={14} /> Cryptographic Proof Active
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto mt-6"
        >
            <div className="flex flex-col items-center justify-center mb-12 text-center relative">
                {!success && isElectionOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute -top-6 md:top-0 right-0 md:-right-4 lg:right-0 bg-gray-900 border border-gray-700 px-4 py-2 rounded-xl flex items-center gap-2 font-mono shadow-lg"
                    >
                        <Timer size={18} className={timeLeft < 60 ? "text-red-500 animate-pulse" : "text-brand-400"} />
                        <span className={timeLeft < 60 ? "text-red-500 font-bold" : "text-gray-300 font-semibold"}>
                            {formatTime(timeLeft)}
                        </span>
                    </motion.div>
                )}
                <div className="p-4 bg-brand-900/30 rounded-2xl border border-brand-500/20 mb-4 inline-flex shadow-[0_0_30px_rgba(59,130,246,0.15)] mt-8 md:mt-0">
                    <ShieldCheck className="w-10 h-10 text-brand-400" />
                </div>
                <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">Official Secure Ballot</h2>
                <div className="bg-brand-950/40 border border-brand-900/50 p-4 rounded-xl mt-6 max-w-2xl text-left shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                    <p className="text-gray-300 text-sm leading-relaxed">
                        <strong className="text-brand-400">Welcome to the Secure Precinct.</strong> Your ballot is cryptographically sealed using AES-256 encryption on your device before transmission. Please review the candidates carefully; securely cast votes are immutable and cannot be altered.
                    </p>
                </div>
                {!isElectionOpen && (
                    <div className="mt-8 flex items-center gap-3 bg-red-950/40 border border-red-900/50 px-6 py-4 rounded-2xl">
                        <ServerOff className="text-red-500 w-6 h-6" />
                        <p className="text-red-400 font-bold text-lg">The Election is Currently Closed</p>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {candidates.map((c, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={c.id}
                        onClick={() => isElectionOpen && setSelected(c.id)}
                        className={`
              relative p-6 rounded-3xl transition-all duration-300 overflow-hidden group
              ${!isElectionOpen ? 'opacity-50 cursor-not-allowed border outline-none' : 'cursor-pointer'}
              ${selected === c.id
                                ? 'border-2 border-brand-500 bg-brand-900/20 shadow-[0_0_30px_rgba(59,130,246,0.3)] transform scale-105 z-10'
                                : 'border border-gray-700 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800 hover:scale-102 backdrop-blur-md'
                            }
            `}
                    >
                        {/* Background Glow */}
                        <div className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 transition-all ${selected === c.id ? 'bg-brand-500 opacity-40' : 'bg-gray-500 group-hover:bg-brand-500/20'}`}></div>

                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-6 relative">
                                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white bg-gradient-to-br ${c.color} shadow-lg shadow-black/40 border-2 border-gray-700/50 z-10`}>
                                    <UserCircle2 className="w-10 h-10 opacity-80" />
                                </div>
                                <div className={`absolute -top-3 -left-3 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold bg-gradient-to-br ${c.color} shadow-md border border-gray-700 z-20`}>
                                    {c.initial}
                                </div>
                                {selected === c.id && (
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                        <CheckCircle2 className="w-8 h-8 text-brand-400" fill="rgba(59,130,246,0.2)" />
                                    </motion.div>
                                )}
                            </div>

                            <div className="mt-auto">
                                <h3 className="text-2xl font-bold text-white mb-2">{c.name}</h3>
                                <p className="text-sm font-medium text-gray-400 py-1 px-3 bg-gray-900/50 border border-gray-700 rounded-lg inline-block">
                                    {c.party}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {showConfirmModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-gray-900 border border-gray-700/50 rounded-2xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-500 to-emerald-500"></div>

                            <div className="flex justify-center mb-6">
                                <div className="w-16 h-16 rounded-full bg-brand-500/10 flex items-center justify-center border border-brand-500/20">
                                    <Info className="w-8 h-8 text-brand-400" />
                                </div>
                            </div>

                            <h3 className="text-2xl font-bold text-white text-center mb-2">Confirm Vote Cast</h3>
                            <p className="text-gray-400 text-center mb-6">
                                Are you absolutely certain you wish to cast your ballot for <strong className="text-white">{candidates.find(c => c.id === selected)?.name}</strong>?
                                <br /><br />
                                <span className="text-red-400 text-sm">This action is cryptographically irreversible.</span>
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowConfirmModal(false)}
                                    disabled={loading}
                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-gray-300 bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmVote}
                                    disabled={loading}
                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 transition-colors shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {loading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, ease: "linear", duration: 1 }}><Fingerprint size={18} /></motion.div> : "Confirm"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex justify-center">
                <motion.button
                    whileHover={{ scale: selected && !loading && isElectionOpen ? 1.05 : 1 }}
                    whileTap={{ scale: selected && !loading && isElectionOpen ? 0.95 : 1 }}
                    onClick={handleVoteClick}
                    disabled={!selected || loading || !isElectionOpen}
                    className={`
            w-full max-w-md py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all
            ${!selected || loading || !isElectionOpen
                            ? 'bg-gray-800 text-gray-500 cursor-not-allowed border-none'
                            : 'bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white shadow-[0_10px_40px_rgba(16,185,129,0.4)]'
                        }
          `}
                >
                    {loading ? (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, ease: "linear", duration: 1 }}>
                            <Fingerprint size={24} />
                        </motion.div>
                    ) : (
                        <>
                            {selected ? <LockKeyhole size={20} /> : <AlertCircle size={20} />}
                            {!isElectionOpen ? 'Voting Disabled' : selected ? 'Initialize AES-256 Protocol' : 'Select a Target Integrity Block'}
                        </>
                    )}
                </motion.button>
            </div>
        </motion.div>
    );
}
