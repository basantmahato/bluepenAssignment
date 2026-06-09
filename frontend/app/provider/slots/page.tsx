'use client';

import { useState } from 'react';
import api from '../../../src/lib/axios';
import { useRouter } from 'next/navigation';

export default function PublishSlotsPage() {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  
  const router = useRouter();

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/slots', { 
        startTime: new Date(startTime).toISOString(), 
        endTime: new Date(endTime).toISOString() 
      });
      setMessage('Slot published successfully!');
      setStartTime('');
      setEndTime('');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Failed to publish slot');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-xl mx-auto bg-white shadow-sm rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Publish New Slot</h1>
          <button onClick={() => router.push('/dashboard')} className="text-blue-600">Back</button>
        </div>
        
        {message && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded">{message}</div>}

        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">Start Time</label>
            <input 
              id="startTime"
              type="datetime-local" 
              title="Start Time"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" 
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">End Time</label>
            <input 
              id="endTime"
              type="datetime-local" 
              title="End Time"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900" 
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            Publish Slot
          </button>
        </form>
      </div>
    </div>
  );
}
