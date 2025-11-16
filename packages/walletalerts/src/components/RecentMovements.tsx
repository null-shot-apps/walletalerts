'use client';

import { useState, useEffect } from 'react';
import { formatAddress, formatCurrency, getTimeAgo, getExchangeIcon, getTransactionUrl } from '@/lib/utils';

interface Movement {
  id: string;
  walletAddress: string;
  toAddress: string;
  tokenSymbol: string;
  amount: number;
  usdValue: number;
  transactionHash: string;
  exchangeDetected: string | null;
  createdAt: string;
  shortWallet: string;
  shortTo: string;
  formattedAmount: string;
  formattedUSD: string;
  timeAgo: string;
}

export default function RecentMovements() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeFilter, setTimeFilter] = useState('24');

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/movements?hours=${timeFilter}`);
      const data = await response.json();
      
      if (response.ok) {
        setMovements(data.movements || []);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch movements');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovements();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchMovements, 30000);
    return () => clearInterval(interval);
  }, [timeFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && movements.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="border border-gray-200 rounded p-3">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Recent Whale Movements</h2>
        <div className="flex items-center space-x-2">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="1">Last Hour</option>
            <option value="6">Last 6 Hours</option>
            <option value="24">Last 24 Hours</option>
            <option value="168">Last Week</option>
          </select>
          <button
            onClick={fetchMovements}
            disabled={loading}
            className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '⟳' : '↻'} Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {movements.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📊</div>
          <p>No whale movements detected in the selected time period.</p>
          <p className="text-sm">Movements will appear here when whales transfer tokens above your alert thresholds.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {movements.map((movement) => (
            <div key={movement.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg">🚨</span>
                    <span className="font-medium text-gray-900">
                      Whale Movement Detected
                    </span>
                    <span className="text-sm text-gray-500">
                      {movement.timeAgo}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-gray-600">From:</span>
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                          {movement.shortWallet}
                        </code>
                        <button
                          onClick={() => navigator.clipboard.writeText(movement.walletAddress)}
                          className="text-gray-400 hover:text-gray-600"
                          title="Copy address"
                        >
                          📋
                        </button>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-600">To:</span>
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                          {movement.shortTo}
                        </code>
                        {movement.exchangeDetected && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-800">
                            {getExchangeIcon(movement.exchangeDetected)} {movement.exchangeDetected}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <div className="mb-1">
                        <span className="text-gray-600">Amount:</span>
                        <span className="ml-2 font-medium">
                          {movement.formattedAmount} {movement.tokenSymbol}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Value:</span>
                        <span className="ml-2 font-bold text-green-600">
                          {movement.formattedUSD}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-end space-y-2">
                  <a
                    href={getTransactionUrl(movement.transactionHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center space-x-1"
                  >
                    <span>View TX</span>
                    <span>↗</span>
                  </a>
                  
                  {movement.exchangeDetected && (
                    <span className="text-xs text-orange-600 font-medium">
                      ⚠️ Exchange Deposit
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {movements.length > 0 && (
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Showing {movements.length} movement{movements.length !== 1 ? 's' : ''} from the last {timeFilter} hour{timeFilter !== '1' ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}

