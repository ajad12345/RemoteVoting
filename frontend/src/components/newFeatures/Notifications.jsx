import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Bell, CheckCircle2 } from 'lucide-react';
import api from '../../api';

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const res = await api.get('/api/addons/notifications');
                setNotifications(res.data);
            } catch (err) {
                toast.error('Failed to load secure messages.');
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, []);

    const markAsRead = async () => {
        try {
            await api.post('/api/addons/notifications/read');
            setNotifications(notifications.map(n => ({ ...n, is_read: true })));
            toast.success('All messages marked as acknowledged.');
        } catch (err) {
            toast.error('Failed to acknowledge messages.');
        }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 mt-8 max-w-4xl mx-auto shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full mix-blend-color-dodge filter blur-3xl opacity-10"></div>

            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800 relative z-10">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="relative">
                            <Bell className="text-brand-400" size={24} />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                                </span>
                            )}
                        </div>
                        <h2 className="text-xl font-bold text-white">Secure Bulletins</h2>
                    </div>
                    <p className="text-xs text-gray-400 pl-9">Encrypted, account-specific alerts regarding session integrity, isolation events, and registration.</p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAsRead}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 rounded-lg transition-colors"
                    >
                        <CheckCircle2 size={16} /> Mark All Read
                    </button>
                )}
            </div>

            <div className="min-h-[300px] relative z-10">
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-gray-500">
                        <Bell size={48} className="mb-4 opacity-20" />
                        <p>No new secure bulletins.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {notifications.map((notif) => (
                                <motion.div
                                    key={notif.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`p-4 rounded-xl border flex items-start gap-4 transition-all hover:translate-x-1 ${notif.is_read
                                            ? 'bg-gray-900 border-gray-800 opacity-70'
                                            : 'bg-brand-900/10 border-brand-500/30 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
                                        }`}
                                >
                                    <div className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${notif.is_read ? 'bg-gray-600' : 'bg-brand-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'}`}></div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className={`font-semibold ${notif.is_read ? 'text-gray-400' : 'text-white'}`}>{notif.title}</h4>
                                            <span className="text-xs text-gray-500 shrink-0 ml-4">
                                                {new Date(notif.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-400 leading-relaxed">{notif.message}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
