'use client';

import { useState } from 'react';
import AddWalletForm from '@/components/AddWalletForm';
import TrackedWallets from '@/components/TrackedWallets';
import RecentMovements from '@/components/RecentMovements';

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleWalletAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🐋</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">WalletAlerts</h1>
                <p className="text-sm text-gray-600">Web3 Whale Tracking System</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-800">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                  Live Monitoring
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Wallet Form */}
          <AddWalletForm onWalletAdded={handleWalletAdded} />

          {/* Stats Overview */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">System Status</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">⚡</div>
                <div className="text-sm text-gray-600">Real-time Monitoring</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">📱</div>
                <div className="text-sm text-gray-600">Telegram Alerts</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">🔗</div>
                <div className="text-sm text-gray-600">Ethereum Mainnet</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">🏦</div>
                <div className="text-sm text-gray-600">Exchange Detection</div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Setup Required:</strong> Configure your Supabase, Alchemy, and Telegram credentials in the environment variables to start tracking whales.
              </p>
            </div>
          </div>
        </div>

        {/* Tracked Wallets */}
        <div className="mt-8">
          <TrackedWallets refreshTrigger={refreshTrigger} />
        </div>

        {/* Recent Movements */}
        <div className="mt-8">
          <RecentMovements />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              WalletAlerts - Real-time Web3 whale tracking
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>🔗 Ethereum Mainnet</span>
              <span>📱 Telegram Alerts</span>
              <span>⚡ Real-time</span>
              <span>🐋 Max 5 wallets/token</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
