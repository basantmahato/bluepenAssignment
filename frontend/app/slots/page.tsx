'use client';

import { useState, useEffect } from 'react';
import api from '../../src/lib/axios';
import { useRouter } from 'next/navigation';

export default function AvailableSlotsPage() {
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [totalSlots, setTotalSlots] = useState(0);
  const [limit, setLimit] = useState(10);
  
  const router = useRouter();

  useEffect(() => {
    fetchSlots(page);
  }, [page]);

  const fetchSlots = async (currentPage: number) => {
    setLoading(true);
    try {
      const response = await api.get(`/slots?page=${currentPage}&limit=${limit}`);
      setSlots(response.data.slots || []);
      setTotalSlots(response.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (slotId: string) => {
    try {
      await api.post('/bookings', { slotId });
      alert('Slot booked successfully!');
      fetchSlots(page); // Refresh current page
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to book slot');
    }
  };

  const totalPages = Math.ceil(totalSlots / limit) || 1;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Available Slots</h1>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600">Back</button>
        </div>

        {loading ? (
          <p className="text-gray-600">Loading slots...</p>
        ) : slots.length === 0 ? (
          <p className="text-gray-600">No available slots at the moment.</p>
        ) : (
          <div className="grid gap-4">
            {slots.map(slot => (
              <div key={slot.id} className="p-4 border rounded-lg flex justify-between items-center bg-gray-50">
                <div>
                  <p className="font-medium text-gray-800">
                    {new Date(slot.startTime).toLocaleString()} - {new Date(slot.endTime).toLocaleString()}
                  </p>
                </div>
                <button 
                  onClick={() => handleBook(slot.id)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Book
                </button>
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
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
            >
              Previous
            </button>
            <span className="text-gray-700 font-medium">
              Page {page} of {totalPages}
            </span>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
