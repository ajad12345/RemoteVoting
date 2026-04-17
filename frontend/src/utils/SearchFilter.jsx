import React, { useState } from 'react';
import { Search } from 'lucide-react';

/**
 * Functional component for rendering a search input filter
 */
export default function SearchFilter({ placeholder = "Search...", onSearch }) {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        onSearch(val);
    };

    return (
        <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder={placeholder}
                className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:ring-1 focus:ring-brand-500/50 outline-none transition-all placeholder-gray-500"
            />
        </div>
    );
}
