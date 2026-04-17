import React, { useState } from 'react';
import { HelpCircle, ChevronDown, CheckCircle, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const faqs = [
  { q: "How is my vote secured?", a: "Your vote is encrypted client-side using AES-256 GCM authenticated encryption. The ciphertext is then transmitted and stored in our database, linked by a SHA-256 hash chain to ensure immutability." },
  { q: "Can I change my vote?", a: "No. To maintain complete cryptographic integrity and prevent tampering, once a vote is cast and sealed in the blockchain-like ledger, it cannot be altered." },
  { q: "Why was my access blocked?", a: "Our platform uses a machine-learning Isolation Forest model to detect anomalous activities. If you type too fast, refresh too often, or trigger bot-like patterns, access is temporarily denied." },
  { q: "How do I know my vote was counted?", a: "After voting, you receive a cryptographic Receipt Hash (SHA-256). This unique checksum proves your ballot was permanently appended to the election log." }
];

export default function HelpCenter() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto mt-6 space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-emerald-500/20 rounded-xl">
          <HelpCircle className="text-emerald-400 w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Support & Documentation</h2>
          <p className="text-gray-400 text-sm">System Help Center</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white mb-4">Frequently Asked Questions</h3>
          {faqs.map((faq, i) => (
            <div key={i} className="glass-panel rounded-2xl overflow-hidden">
              <button 
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-4 text-left focus:outline-none"
              >
                <span className="font-semibold text-gray-200">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="p-4 pt-0 text-sm text-gray-400 leading-relaxed border-t border-gray-800/50 mt-2">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div>
          <div className="glass-panel p-6 rounded-2xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Mail className="text-gray-400"/> Contact Security Team</h3>
            <p className="text-sm text-gray-400 mb-6">If you suspect a vulnerability or require immediate assistance, open a secure ticket below.</p>
            <form className="space-y-4" onSubmit={e => { e.preventDefault(); alert("Mock form submitted."); }}>
              <input type="text" placeholder="Subject" className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none" required />
              <textarea placeholder="Describe your issue..." className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none h-32 resize-none" required></textarea>
              <button type="submit" className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                <CheckCircle size={18} /> Submit Ticket
              </button>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
