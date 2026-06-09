'use client';

import { useAuthStore } from '../../src/store/authStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { token, role, logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  if (!token) return null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
        
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
          <p className="text-blue-700">
            Welcome! You are logged in as a <strong>{role === 'provider' ? 'Provider' : 'User'}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {role === 'provider' ? (
            <>
              <div className="p-6 border rounded-lg bg-gray-50">
                <h2 className="text-xl font-semibold mb-2 text-gray-800">Provider Tools</h2>
                <p className="text-gray-600 mb-4">Publish new time slots for users to book.</p>
                <button 
                  onClick={() => router.push('/provider/slots')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full"
                >
                  Publish Slots
                </button>
              </div>
              <div className="p-6 border rounded-lg bg-gray-50">
                <h2 className="text-xl font-semibold mb-2 text-gray-800">My Posted Slots</h2>
                <p className="text-gray-600 mb-4">View the time slots you have created.</p>
                <button 
                  onClick={() => router.push('/provider/my-slots')}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 w-full"
                >
                  See Created Slots
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="p-6 border rounded-lg bg-gray-50">
                <h2 className="text-xl font-semibold mb-2 text-gray-800">Available Slots</h2>
                <p className="text-gray-600 mb-4">Find and book appointments with providers.</p>
                <button 
                  onClick={() => router.push('/slots')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full"
                >
                  Book a Slot
                </button>
              </div>
              <div className="p-6 border rounded-lg bg-gray-50">
                <h2 className="text-xl font-semibold mb-2 text-gray-800">My Bookings</h2>
                <p className="text-gray-600 mb-4">View, cancel, or reschedule your existing bookings.</p>
                <button 
                  onClick={() => router.push('/bookings')}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 w-full"
                >
                  Manage Bookings
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
