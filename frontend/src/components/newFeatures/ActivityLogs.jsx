import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Activity, Clock } from 'lucide-react';
import api from '../../api';
import Pagination from '../../utils/Pagination';
import SearchFilter from '../../utils/SearchFilter';

export default function ActivityLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const itemsPerPage = 8;
    const [totalItems, setTotalItems] = useState(0);

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            try {
                // To support pagination with total pages, we might need a backend update, but we will fetch more to guess the total, or handle page by page
                // Simulating total items count here. Ideally, the backend would return `{ items, total }`.
                // With our current basic list endpoint, we'll fetch up to 100 for now to keep the code simple, or handle page skip.
                const skip = (page - 1) * itemsPerPage;
                const limit = itemsPerPage;

                const res = await api.get(`/api/addons/activity?skip=${skip}&limit=${limit}&search=${search}`);
                setLogs(res.data);

                // Fetch next page just to see if there is more or set a pseudo total
                const resNext = await api.get(`/api/addons/activity?skip=${skip + itemsPerPage}&limit=1&search=${search}`);
                if (resNext.data.length > 0) {
                    setTotalItems(page * itemsPerPage + 1); // Mock total to show "Next" page
                } else {
                    setTotalItems(page * itemsPerPage);
                }
            } catch (err) {
                toast.error('Failed to load activity logs.');
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(fetchLogs, 300);
        return () => clearTimeout(debounce);
    }, [page, search]);

    return (
        <div className="glass-panel p-6 rounded-2xl border border-gray-800 mt-8 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 pb-4 border-b border-gray-800 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <Activity className="text-brand-400" size={24} />
                        <h2 className="text-xl font-bold text-white">System Activity Logs</h2>
                    </div>
                    <p className="text-xs text-gray-400 pl-9">A tamper-evident cryptographic log of all read/write actions executed by your security profile, providing total platform transparency.</p>
                </div>
                <SearchFilter placeholder="Search logs..." onSearch={(val) => { setSearch(val); setPage(1); }} />
            </div>

            <div className="min-h-[400px]">
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="text-center text-gray-500 py-12">No activity logs found.</div>
                ) : (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {logs.map((log) => (
                                <motion.div
                                    key={log.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 bg-gray-900/50 rounded-xl border border-gray-800 flex items-start gap-4 hover:border-gray-700 transition"
                                >
                                    <div className="p-2 bg-gray-800 rounded-lg shrink-0 mt-1">
                                        <Clock size={16} className="text-brand-400" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <p className="font-semibold text-gray-200 capitalize">{log.action.replace('_', ' ')}</p>
                                            <span className="text-xs text-gray-500">
                                                {new Date(log.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                        {log.details && <p className="text-sm text-gray-400 mt-1">{log.details}</p>}
                                        {log.ip_address && <p className="text-xs text-gray-500 mt-1">IP: {log.ip_address}</p>}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            <Pagination
                currentPage={page}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                onPageChange={setPage}
            />
        </div>
    );
}
