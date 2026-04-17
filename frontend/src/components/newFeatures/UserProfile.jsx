import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { User, Phone, FileText, Save, LayoutDashboard, Settings } from 'lucide-react';
import api from '../../api';
import { validatePhone } from '../../utils/validators';

export default function UserProfile() {
    const [profile, setProfile] = useState({ full_name: '', bio: '', phone_number: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/api/addons/profile');
            if (res.data) {
                setProfile({
                    full_name: res.data.full_name || '',
                    bio: res.data.bio || '',
                    phone_number: res.data.phone_number || ''
                });
            }
        } catch (err) {
            toast.error('Failed to load profile details');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (profile.phone_number && !validatePhone(profile.phone_number)) {
            toast.error('Invalid phone number format');
            return;
        }

        setSaving(true);
        try {
            await api.put('/api/addons/profile', profile);
            toast.success('Profile updated successfully');
        } catch (err) {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-3xl mx-auto mt-8"
        >
            <div className="glass-panel p-8 rounded-2xl border border-gray-800">
                <div className="mb-8 pb-4 border-b border-gray-800">
                    <div className="flex items-center gap-3 mb-2">
                        <User className="text-brand-400" size={28} />
                        <h2 className="text-2xl font-bold text-white">Identity Profile</h2>
                    </div>
                    <p className="text-sm text-gray-400 pl-10">Manage your secure cryptographic identity, contact methods, and biometric metadata used for voter authentication.</p>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Operative Designation (Full Name)</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-400" size={18} />
                                <input
                                    type="text"
                                    value={profile.full_name}
                                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 outline-none"
                                    placeholder="Jane Doe"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Secure Comms Line (Phone)</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-400" size={18} />
                                <input
                                    type="text"
                                    value={profile.phone_number}
                                    onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 outline-none"
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold tracking-wider text-gray-500 uppercase mb-2">Encrypted Bio File</label>
                        <div className="relative group">
                            <FileText className="absolute left-4 top-4 text-gray-400 group-focus-within:text-brand-400" size={18} />
                            <textarea
                                value={profile.bio}
                                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                rows="4"
                                className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 outline-none resize-none"
                                placeholder="Details about this operative..."
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-600 to-emerald-600 hover:from-brand-500 hover:to-emerald-500 text-white rounded-xl font-semibold shadow-lg transition-all"
                        >
                            {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save size={18} />}
                            {saving ? 'Encrypting...' : 'Commit Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
}
