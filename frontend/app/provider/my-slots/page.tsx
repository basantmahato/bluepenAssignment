'use client';

import { useState, useEffect } from 'react';
import api from '../../../src/lib/axios';
import { useRouter } from 'next/navigation';

export default function MyPostedSlotsPage() {
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalSlots, setTotalSlots] = useState(0);
  const [limit, setLimit] = useState(5);

  const router = useRouter();

  useEffect(() => {
    fetchMySlots(page);
  }, [page]);

  const fetchMySlots = async (currentPage: number) => {
    setLoading(true);
    try {
      const response = await api.get(`/slots/me?page=${currentPage}&limit=${limit}`);
      setSlots(response.data.slots || []);
      setTotalSlots(response.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalSlots / limit) || 1;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Posted Slots</h1>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600">Back</button>
        </div>
        
        {loading ? (
          <p className="text-gray-600">Loading slots...</p>
        ) : slots.length === 0 ? (
          <p className="text-gray-600">You haven't posted any slots yet.</p>
        ) : (
          <div className="space-y-4">
            {slots.map(slot => (
              <div key={slot.id} className="p-4 border rounded-lg bg-gray-50 flex justify-between">
                <div>
                  <p className="font-medium text-gray-800 text-base">
                    {new Date(slot.startTime).toLocaleString()} - {new Date(slot.endTime).toLocaleString()}
                  </p>
                  <p className="text-sm mt-1 font-semibold text-gray-700">
                    Status: <span className={slot.isBooked ? 'text-red-500' : 'text-green-500'}>{slot.isBooked ? 'Booked' : 'Available'}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && totalSlots > 0 && (
          <div className="mt-8 flex justify-between items-center bg-white p-4 border rounded-lg">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 text-sm"
            >
              Previous
            </button>
            <span className="text-gray-700 font-medium text-sm">
              Page {page} of {totalPages}
            </span>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 text-sm"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
