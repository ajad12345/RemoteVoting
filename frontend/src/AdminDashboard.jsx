import { useState, useEffect } from 'react';
import api from './api';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, ShieldAlert, ShieldCheck, Cpu, Network, Lock, Zap, Trophy, ServerOff, Plus, Trash2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const SCALES = { scale: 1.02 };

export default function AdminDashboard() {
    const [results, setResults] = useState([]);
    const [logs, setLogs] = useState([]);
    const [voters, setVoters] = useState([]);
    const [stats, setStats] = useState({ totalVotes: 0, blocks: 0, avgSpeed: 0, leadingCandidate: "None" });
    const [isElectionOpen, setIsElectionOpen] = useState(true);
    const [candidates, setCandidates] = useState([]);
    const [newCandidate, setNewCandidate] = useState({ name: '', party: '', color: 'from-blue-500 to-indigo-600', initial: '' });
    const [isToggling, setIsToggling] = useState(false);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 3000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const [resData, logsData, candData, setRes, votersData] = await Promise.all([
                api.get('/admin/results'),
                api.get('/admin/logs'),
                api.get('/candidates'),
                api.get('/settings'),
                api.get('/admin/voters')
            ]);

            const CANDIDATE_NAMES_MAP = {};
            candData.data.forEach(c => CANDIDATE_NAMES_MAP[c.id] = c.name);

            const resMapped = resData.data.map(r => ({ name: CANDIDATE_NAMES_MAP[r.candidate_id] || `Candidate ${r.candidate_id}`, value: r.count }));

            const total = resMapped.reduce((acc, curr) => acc + curr.value, 0);

            let leading = "None";
            let maxVotes = 0;
            resMapped.forEach(r => {
                if (r.value > maxVotes) {
                    maxVotes = r.value;
                    leading = r.name;
                } else if (r.value === maxVotes && maxVotes > 0) {
                    leading = "Tie";
                }
            });

            const mappedWithPerc = resMapped.map(r => ({
                ...r,
                percentage: total > 0 ? ((r.value / total) * 100).toFixed(1) : 0
            }));

            setResults(mappedWithPerc);
            setLogs(logsData.data);
            setVoters(votersData.data);
            setCandidates(candData.data);
            setIsElectionOpen(setRes.data.is_election_open);

            const speeds = logsData.data.filter(l => l.login_speed_ms).map(l => l.login_speed_ms);
            const avg = speeds.length ? (speeds.reduce((a, b) => a + b, 0) / speeds.length) : 0;

            setStats({
                totalVotes: total,
                blocks: logsData.data.filter(l => l.anomaly_score < 0).length,
                avgSpeed: avg,
                leadingCandidate: leading
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleToggleElection = async () => {
        try {
            setIsToggling(true);
            const res = await api.post('/admin/settings/toggle');
            setIsElectionOpen(res.data.is_election_open);
        } catch (e) {
            console.error("Failed to toggle election");
        } finally {
            setIsToggling(false);
        }
    };

    const handleAddCandidate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/candidates', newCandidate);
            setNewCandidate({ name: '', party: '', color: 'from-blue-500 to-indigo-600', initial: '' });
            fetchData();
        } catch (e) {
            console.error("Failed to add candidate");
        }
    };

    const handleDeleteCandidate = async (id) => {
        try {
            await api.delete(`/admin/candidates/${id}`);
            fetchData();
        } catch (e) {
            console.error("Failed to delete candidate");
        }
    };

    const anomalies = logs.filter(l => l.anomaly_score < 0);

    const exportToCSV = (data, filename) => {
        if (!data || !data.length) return;
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(obj => Object.values(obj).map(v => `"${v}"`).join(',')).join('\n');
        const csvContent = `${headers}\n${rows}`;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-gray-900 border border-gray-700/50 p-3 rounded-xl shadow-2xl backdrop-blur-md">
                    <p className="text-gray-400 text-xs font-semibold mb-1">{label || payload[0].payload.name}</p>
                    <p className="text-white font-bold text-sm flex items-center gap-2">
                        Votes: <span className="text-brand-400">{payload[0].value}</span>
                        {payload[0].payload.percentage !== undefined && (
                            <span className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                                {payload[0].payload.percentage}%
                            </span>
                        )}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6 max-w-7xl mx-auto"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Cpu className="text-brand-400" />
                        <h2 className="text-3xl font-extrabold text-white">Command Center</h2>
                    </div>
                    <p className="text-gray-400 font-medium">Monitor live cryptographic tallies, manage authorized candidates, and oversee backend ML anomaly metrics.</p>
                </div>

                <div className="flex items-center gap-3 text-sm">
                    <button
                        onClick={handleToggleElection}
                        disabled={isToggling}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${isToggling ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'} ${isElectionOpen ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'}`}
                    >
                        {isElectionOpen ? (
                            <><ShieldCheck className="w-4 h-4" /> Stop Election</>
                        ) : (
                            <><ServerOff className="w-4 h-4" /> Start Election</>
                        )}
                    </button>
                    <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg font-medium ${isElectionOpen ? 'bg-emerald-900/30 text-emerald-400 border-emerald-800/50' : 'bg-red-900/30 text-red-400 border-red-800/50'}`}>
                        <div className={`w-2 h-2 rounded-full ${isElectionOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></div>
                        System {isElectionOpen ? 'Online' : 'Offline'}
                    </div>
                </div>
            </div>

            {/* Candidate Management Row */}
            <div className="glass-panel p-6 rounded-3xl mt-6 relative overflow-hidden">
                <h3 className="text-xl font-bold text-white mb-4">Candidate Intelligence Control</h3>
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Add Candidate Form */}
                    <div className="flex-1 bg-gray-950/40 p-5 rounded-2xl border border-gray-800/50 backdrop-blur-sm">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Register New Identity</h4>
                        <form onSubmit={handleAddCandidate} className="grid grid-cols-2 gap-4">
                            <input type="text" placeholder="Full Name" required value={newCandidate.name} onChange={e => setNewCandidate({ ...newCandidate, name: e.target.value, initial: e.target.value.charAt(0).toUpperCase() })} className="bg-gray-900/80 border border-gray-700 text-white rounded-lg px-4 py-2 text-sm focus:border-brand-500" />
                            <input type="text" placeholder="Party Affiliation" required value={newCandidate.party} onChange={e => setNewCandidate({ ...newCandidate, party: e.target.value })} className="bg-gray-900/80 border border-gray-700 text-white rounded-lg px-4 py-2 text-sm focus:border-brand-500" />
                            <select value={newCandidate.color} onChange={e => setNewCandidate({ ...newCandidate, color: e.target.value })} className="bg-gray-900/80 border border-gray-700 text-white rounded-lg px-4 py-2 text-sm focus:border-brand-500 appearance-none">
                                <option value="from-blue-500 to-indigo-600">Blue/Indigo</option>
                                <option value="from-emerald-500 to-teal-600">Emerald/Teal</option>
                                <option value="from-amber-500 to-orange-600">Amber/Orange</option>
                                <option value="from-red-500 to-rose-600">Red/Rose</option>
                                <option value="from-purple-500 to-fuchsia-600">Purple/Fuchsia</option>
                            </select>
                            <button type="submit" className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors">
                                <Plus className="w-4 h-4" /> Add Block
                            </button>
                        </form>
                    </div>

                    {/* Active Candidates List */}
                    <div className="flex-1 bg-gray-950/40 p-5 rounded-2xl border border-gray-800/50 backdrop-blur-sm shadow-inner hide-scrollbar overflow-y-auto max-h-[220px]">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Registered Target Entities</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {candidates.map(cand => (
                                <div key={cand.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-800/40 border border-gray-700 hover:border-gray-500 transition-colors group">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold bg-gradient-to-br ${cand.color} shrink-0`}>
                                            {cand.initial}
                                        </div>
                                        <div className="truncate">
                                            <p className="text-sm font-bold text-white truncate">{cand.name}</p>
                                            <p className="text-xs text-gray-400 truncate">{cand.party}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => handleDeleteCandidate(cand.id)} className="text-red-500/50 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100 shrink-0">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Stat Row (Bento) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Trophy className="w-32 h-32 absolute -top-10 -right-10" /></div>
                    <div className="relative z-10 flex flex-col h-full">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Current Leading</h3>
                        <div className="text-3xl font-extrabold text-white mt-auto truncate" title={stats.leadingCandidate}>{stats.leadingCandidate}</div>
                    </div>
                </motion.div>

                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Lock className="w-32 h-32 absolute -top-10 -right-10" /></div>
                    <div className="relative z-10 flex flex-col h-full">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Encrypted Vault</h3>
                        <div className="text-4xl font-extrabold text-white mt-auto">{stats.totalVotes} <span className="text-lg text-brand-400 font-normal">cast</span></div>
                    </div>
                </motion.div>

                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity text-red-500"><ShieldAlert className="w-32 h-32 absolute -top-10 -right-10" /></div>
                    <div className="relative z-10 flex flex-col h-full">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">ML Auto-Blocks</h3>
                        <div className="text-4xl font-extrabold text-white mt-auto">{stats.blocks} <span className="text-lg text-red-400 font-normal">threats mitigated</span></div>
                    </div>
                </motion.div>

                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Zap className="w-32 h-32 absolute -top-10 -right-10" /></div>
                    <div className="relative z-10 flex flex-col h-full">
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Avg Access Ping</h3>
                        <div className="text-4xl font-extrabold text-white mt-auto">{stats.avgSpeed.toFixed(0)}<span className="text-lg text-emerald-400 font-normal">ms</span></div>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Results Chart */}
                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center min-h-[400px]">
                    <h3 className="text-lg font-bold text-white w-full border-b border-gray-700/50 pb-4 mb-4">Vote Distribution Metrics</h3>
                    <div className="w-full h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={results} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                <Bar dataKey="value" name="Votes" radius={[4, 4, 0, 0]} maxBarSize={60}>
                                    {results.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Security Anomalies Chart */}
                <motion.div whileHover={SCALES} className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center min-h-[400px]">
                    <h3 className="text-lg font-bold text-white w-full border-b border-gray-700/50 pb-4 mb-4">Isolation Forest Vector Analysis</h3>
                    <div className="w-full h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={logs.slice(0, 15).reverse()} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <XAxis dataKey="ip_address" stroke="#6b7280" fontSize={10} tickFormatter={(val) => `...${val.split('.').pop()}`} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                <Bar dataKey="anomaly_score" name="Anomaly Score" radius={[4, 4, 4, 4]} maxBarSize={40}>
                                    {logs.slice(0, 15).reverse().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.anomaly_score < 0 ? '#ef4444' : '#10b981'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Access Logs Table */}
            <div className="glass-panel rounded-3xl overflow-hidden mt-6">
                <div className="p-6 border-b border-gray-800 bg-gray-950/20 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                            <Network className="text-brand-400 w-5 h-5" /> Substation Traffic Logs
                        </h3>
                        <p className="text-xs text-gray-400">Immutable Access Logs: Real-time telemetry routed through Isolation Forest anomaly detection to automatically halt fraud.</p>
                    </div>
                    <button onClick={() => exportToCSV(logs, 'security_logs.csv')} className="flex items-center gap-2 text-xs bg-gray-800 hover:bg-gray-700 text-white py-1.5 px-3 rounded-lg transition-colors border border-gray-600">
                        <Download size={14} /> Export CSV
                    </button>
                </div>

                {anomalies.length > 0 && (
                    <div className="mx-6 mt-6 mb-2 p-4 bg-red-950/30 border border-red-900/50 rounded-2xl flex items-center gap-4 relative overflow-hidden backdrop-blur-sm">
                        <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                        <ShieldAlert className="text-red-500 w-8 h-8 shrink-0" />
                        <div>
                            <h4 className="text-red-400 font-bold">Threat Protocol Engaged</h4>
                            <p className="text-sm text-gray-400">ML isolation forest actively blocking {anomalies.length} anomalous signatures.</p>
                        </div>
                    </div>
                )}

                <div className="p-6 overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-300">
                        <thead className="text-xs uppercase bg-gray-900/50 text-gray-500 font-semibold rounded-lg tracking-wider">
                            <tr>
                                <th className="px-5 py-4 rounded-l-lg">Node IP</th>
                                <th className="px-5 py-4">Event Protocol</th>
                                <th className="px-5 py-4">Latency</th>
                                <th className="px-5 py-4">Freq Hash</th>
                                <th className="px-5 py-4">Vector Score</th>
                                <th className="px-5 py-4 rounded-r-lg">Auth Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                            <AnimatePresence>
                                {logs.slice(0, 8).map((log, i) => {
                                    const isAnomaly = log.anomaly_score < 0;
                                    return (
                                        <motion.tr
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            key={log.id}
                                            className="hover:bg-gray-800/30 transition-colors"
                                        >
                                            <td className="px-5 py-4 font-mono text-xs font-semibold text-brand-300">{log.ip_address}</td>
                                            <td className="px-5 py-4 text-gray-400">{log.action}</td>
                                            <td className="px-5 py-4 text-gray-400">{log.login_speed_ms?.toFixed(0)}ms</td>
                                            <td className="px-5 py-4 text-gray-100 font-mono text-xs">{log.frequency_count}x/min</td>
                                            <td className={`px-5 py-4 font-mono text-xs font-bold ${isAnomaly ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {log.anomaly_score?.toFixed(3)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {isAnomaly ?
                                                    <span className="bg-red-950/50 text-red-500 py-1 px-2.5 rounded-lg text-[10px] uppercase tracking-widest font-bold border border-red-900/50 flex flex-row items-center gap-1.5 w-max"><ShieldAlert size={12} /> Denied</span> :
                                                    <span className="bg-emerald-950/50 text-emerald-500 py-1 px-2.5 rounded-lg text-[10px] uppercase tracking-widest font-bold border border-emerald-900/50 flex flex-row items-center gap-1.5 w-max"><ShieldCheck size={12} /> Granted</span>
                                                }
                                            </td>
                                        </motion.tr>
                                    )
                                })}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Voted Voters Table */}
            <div className="glass-panel rounded-3xl overflow-hidden mt-6">
                <div className="p-6 border-b border-gray-800 bg-gray-950/20 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <ShieldCheck className="text-emerald-400 w-5 h-5" /> Voted Voter Details
                    </h3>
                    <button onClick={() => exportToCSV(voters, 'voter_audit.csv')} className="flex items-center gap-2 text-xs bg-gray-800 hover:bg-gray-700 text-white py-1.5 px-3 rounded-lg transition-colors border border-gray-600">
                        <Download size={14} /> Export CSV
                    </button>
                </div>
                <div className="p-6 overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-300">
                        <thead className="text-xs uppercase bg-gray-900/50 text-gray-500 font-semibold rounded-lg tracking-wider">
                            <tr>
                                <th className="px-5 py-4 rounded-l-lg">Voter Alias</th>
                                <th className="px-5 py-4">D.O.B</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 rounded-r-lg">Receipt Hash (SHA-256)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                            <AnimatePresence>
                                {voters.map((voter, i) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        key={i}
                                        className="hover:bg-gray-800/30 transition-colors"
                                    >
                                        <td className="px-5 py-4 font-mono text-sm font-semibold text-brand-300">{voter.username}</td>
                                        <td className="px-5 py-4 text-gray-400">{voter.date_of_birth}</td>
                                        <td className="px-5 py-4">
                                            <span className="bg-emerald-950/50 text-emerald-500 py-1 px-2.5 rounded-lg text-[10px] uppercase tracking-widest font-bold border border-emerald-900/50 flex flex-row items-center gap-1.5 w-max">
                                                <ShieldCheck size={12} /> Voted
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-gray-400 font-mono text-xs truncate max-w-[200px]" title={voter.receipt_hash}>
                                            {voter.receipt_hash}
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                    {voters.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            No active voters have cast their votes yet.
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
