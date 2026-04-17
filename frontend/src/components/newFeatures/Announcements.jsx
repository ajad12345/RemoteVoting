import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Megaphone, Plus, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('is_admin') === 'true');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await api.get('/addons/announcements');
      setAnnouncements(res.data);
    } catch (_err) {
      toast.error('Failed to load announcements.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addons/announcements', { title: newTitle, content: newContent });
      setNewTitle('');
      setNewContent('');
      toast.success('Announcement published successfully.');
      fetchAnnouncements();
    } catch (_err) {
      toast.error('Failed to publish announcement.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto mt-6 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-brand-500/20 rounded-xl">
          <Megaphone className="text-brand-400 w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Official Announcements</h2>
          <p className="text-gray-400 text-sm">System updates and election news</p>
        </div>
      </div>

      {isAdmin && (
        <div className="glass-panel p-6 rounded-2xl mb-8">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Plus size={18}/> New Broadcast</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <input 
              type="text" 
              placeholder="Announcement Title" 
              value={newTitle} 
              onChange={e => setNewTitle(e.target.value)} 
              className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:border-brand-500 outline-none" 
              required 
            />
            <textarea 
              placeholder="Broadcast content..." 
              value={newContent} 
              onChange={e => setNewContent(e.target.value)} 
              className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:border-brand-500 outline-none h-32 resize-none" 
              required
            ></textarea>
            <button type="submit" className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl transition-colors">Publish Broadcast</button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        <AnimatePresence>
          {announcements.map(ann => (
            <motion.div key={ann.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>
              <h3 className="text-xl font-bold text-white mb-2">{ann.title}</h3>
              <p className="text-gray-300 text-sm whitespace-pre-wrap">{ann.content}</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 font-medium">
                <Calendar size={14} />
                {new Date(ann.created_at).toLocaleString()}
              </div>
            </motion.div>
          ))}
          {announcements.length === 0 && (
            <div className="text-center py-12 text-gray-500 glass-panel rounded-2xl border border-dashed border-gray-700/50">
              No official announcements at this time.
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
