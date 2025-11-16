'use client';

import { useState, useEffect } from 'react';
import { formatAddress, formatCurrency } from '@/lib/utils';

interface TrackedWallet {
  id: string;
  token_address: string;
  wallet_address: string;
  alert_threshold: number;
  created_at: string;
  whale_movements: Array<{
    id: string;
    amount: string;
    usd_value: number;
    transaction_hash: string;
    exchange_detected: string | null;
    created_at: string;
  }>;
}

interface TrackedWalletsProps {
  refreshTrigger: number;
}

export default function TrackedWallets({ refreshTrigger }: TrackedWalletsProps) {
  const [wallets, setWallets] = useState<TrackedWallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWallets = async () => {
    try {
      const response = await fetch('/api/wallets');
      const data = await response.json();
      
      if (response.ok) {
        setWallets(data.wallets || []);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch wallets');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const removeWallet = async (walletId: string) => {
    if (!confirm('Are you sure you want to stop tracking this wallet?')) {
      return;
    }

    try {
      const response = await fetch(`/api/wallets?id=${walletId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setWallets(wallets.filter(w => w.id !== walletId));
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to remove wallet');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  useEffect(() => {
    fetchWallets();
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Tracked Wallets</h2>
        <span className="text-sm text-gray-500">
          {wallets.length} wallet{wallets.length !== 1 ? 's' : ''} monitored
        </span>
      </div>

      {wallets.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🐋</div>
          <p>No wallets being tracked yet.</p>
          <p className="text-sm">Add your first whale tracker above!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {wallets.map((wallet) => (
            <div key={wallet.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-lg">🐋</span>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {formatAddress(wallet.wallet_address)}
                    </code>
                    <button
                      onClick={() => navigator.clipboard.writeText(wallet.wallet_address)}
                      className="text-gray-400 hover:text-gray-600"
                      title="Copy full address"
                    >
                      📋
                    </button>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div>
                      <strong>Token:</strong> {formatAddress(wallet.token_address)}
                    </div>
                    <div>
                      <strong>Alert Threshold:</strong> {formatCurrency(wallet.alert_threshold)}
                    </div>
                    <div>
                      <strong>Added:</strong> {new Date(wallet.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => removeWallet(wallet.id)}
                  className="text-red-600 hover:text-red-800 text-sm px-3 py-1 border border-red-300 rounded hover:bg-red-50"
                >
                  Remove
                </button>
              </div>

              {wallet.whale_movements && wallet.whale_movements.length > 0 && (
                <div className="border-t pt-3">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Recent Activity ({wallet.whale_movements.length})
                  </h4>
                  <div className="space-y-2">
                    {wallet.whale_movements.slice(0, 3).map((movement) => (
                      <div key={movement.id} className="text-xs bg-gray-50 p-2 rounded">
                        <div className="flex justify-between items-center">
                          <span>
                            {formatCurrency(movement.usd_value)} 
                            {movement.exchange_detected && (
                              <span className="ml-1 text-orange-600">
                                → {movement.exchange_detected}
                              </span>
                            )}
                          </span>
                          <span className="text-gray-500">
                            {new Date(movement.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
