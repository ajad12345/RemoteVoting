import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Users, Vote as VoteIcon, Database, Activity } from 'lucide-react';
import api from '../../api';

export default function DashboardStats() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/api/addons/dashboard/stats');
                setStats(res.data);
            } catch (err) {
                toast.error('Failed to load dashboard statistics');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <div className="animate-pulse flex gap-4 mt-6">
            <div className="h-24 bg-gray-800 rounded-xl flex-1"></div>
            <div className="h-24 bg-gray-800 rounded-xl flex-1"></div>
            <div className="h-24 bg-gray-800 rounded-xl flex-1"></div>
            <div className="h-24 bg-gray-800 rounded-xl flex-1"></div>
        </div>;
    }

    if (!stats) return null;

    const statCards = [
        { label: 'Total Registered Operatives', value: stats.total_users, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { label: 'Votes Cryptographically Cast', value: stats.total_votes, icon: VoteIcon, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        { label: 'Active Candidates', value: stats.active_candidates, icon: Database, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        { label: 'Total System Activities', value: stats.recent_activity_count, icon: Activity, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 mb-8">
            {statCards.map((card, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-gray-800/50 hover:border-gray-700 transition"
                >
                    <div className="space-y-1">
                        <p className="text-gray-400 text-sm font-medium">{card.label}</p>
                        <p className="text-3xl font-bold text-white">{card.value}</p>
                    </div>
                    <div className={`p-4 rounded-xl ${card.bg}`}>
                        <card.icon className={`${card.color}`} size={24} />
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
