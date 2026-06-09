'use client';

import { useState, useEffect } from 'react';
import api from '../../src/lib/axios';
import { useRouter } from 'next/navigation';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [totalBookings, setTotalBookings] = useState(0);
  const [limit, setLimit] = useState(10);
  
  // Reschedule state
  const [rescheduleBookingId, setRescheduleBookingId] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');

  const router = useRouter();

  useEffect(() => {
    fetchBookings(page);
  }, [page]);

  const fetchBookings = async (currentPage: number) => {
    setLoading(true);
    try {
      const response = await api.get(`/bookings?page=${currentPage}&limit=${limit}`);
      setBookings(response.data.bookings || []);
      setTotalBookings(response.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      alert('Booking cancelled');
      fetchBookings(page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const openRescheduleModal = async (bookingId: string) => {
    setRescheduleBookingId(bookingId);
    setLoadingSlots(true);
    try {
      // Fetch available slots
      const response = await api.get(`/slots?limit=50`); // fetch a bunch for them to pick from
      setAvailableSlots(response.data.slots || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleReschedule = async () => {
    if (!selectedSlotId || !rescheduleBookingId) return;
    try {
      await api.put(`/bookings/${rescheduleBookingId}/reschedule`, { newSlotId: selectedSlotId });
      alert('Booking rescheduled successfully!');
      setRescheduleBookingId(null);
      setSelectedSlotId('');
      fetchBookings(page);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reschedule booking');
    }
  };

  const totalPages = Math.ceil(totalBookings / limit) || 1;

  return (
    <div className="min-h-screen bg-gray-50 p-8 relative">
      <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My Bookings</h1>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600">Back</button>
        </div>

        {loading ? (
          <p className="text-gray-600">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="text-gray-600">You have no bookings yet.</p>
        ) : (
          <div className="grid gap-4">
            {bookings.map(booking => (
              <div key={booking.bookingId} className="p-4 border rounded-lg bg-gray-50 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">
                    {new Date(booking.slot.startTime).toLocaleString()} - {new Date(booking.slot.endTime).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Provider: {booking.provider.username}</p>
                  <p className="text-sm font-semibold mt-1 text-gray-700">
                    Status: <span className={booking.status === 'cancelled' ? 'text-red-500' : 'text-green-500'}>{booking.status}</span>
                  </p>
                </div>
                {booking.status !== 'cancelled' && (
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => openRescheduleModal(booking.bookingId)}
                      className="px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                    >
                      Reschedule
                    </button>
                    <button 
                      onClick={() => handleCancel(booking.bookingId)}
                      className="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && totalBookings > 0 && (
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

      {/* Reschedule Modal */}
      {rescheduleBookingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Reschedule Booking</h2>
            
            {loadingSlots ? (
              <p className="text-gray-600 mb-4">Finding available slots...</p>
            ) : availableSlots.length === 0 ? (
              <p className="text-red-500 mb-4">No available slots to reschedule to.</p>
            ) : (
              <div className="mb-4">
                <label htmlFor="slotSelect" className="block text-sm font-medium text-gray-700 mb-2">Pick a new slot:</label>
                <select 
                  id="slotSelect"
                  className="w-full border border-gray-300 rounded p-2 text-gray-900"
                  value={selectedSlotId}
                  onChange={(e) => setSelectedSlotId(e.target.value)}
                >
                  <option value="">-- Select a new slot --</option>
                  {availableSlots.map(slot => (
                    <option key={slot.id} value={slot.id}>
                      {new Date(slot.startTime).toLocaleString()} - {new Date(slot.endTime).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end space-x-2 mt-6">
              <button 
                onClick={() => {
                  setRescheduleBookingId(null);
                  setSelectedSlotId('');
                }}
                className="px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
              >
                Cancel
              </button>
              <button 
                onClick={handleReschedule}
                disabled={!selectedSlotId}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
