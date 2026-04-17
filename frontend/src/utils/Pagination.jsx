import React from 'react';

/**
 * Functional component for rendering pagination controls
 */
export default function Pagination({ currentPage, totalItems, itemsPerPage, onPageChange }) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-center space-x-2 mt-6">
            <button
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
                className="px-3 py-1 rounded bg-gray-800 text-gray-300 disabled:opacity-50 hover:bg-gray-700 transition"
            >
                Prev
            </button>
            <span className="text-gray-400 text-sm">
                Page {currentPage} of {totalPages}
            </span>
            <button
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                className="px-3 py-1 rounded bg-gray-800 text-gray-300 disabled:opacity-50 hover:bg-gray-700 transition"
            >
                Next
            </button>
        </div>
    );
}
