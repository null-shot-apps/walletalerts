'use client';

import { useState } from 'react';
import { validateTokenAddress, validateWalletAddress, validateAlertThreshold } from '@/lib/utils';

interface AddWalletFormProps {
  onWalletAdded: () => void;
}

export default function AddWalletForm({ onWalletAdded }: AddWalletFormProps) {
  const [formData, setFormData] = useState({
    tokenAddress: '',
    walletAddress: '',
    alertThreshold: '100000',
    autoDetect: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate inputs
      const tokenValidation = validateTokenAddress(formData.tokenAddress);
      if (!tokenValidation.isValid) {
        setError(tokenValidation.error!);
        return;
      }

      if (!formData.autoDetect) {
        const walletValidation = validateWalletAddress(formData.walletAddress);
        if (!walletValidation.isValid) {
          setError(walletValidation.error!);
          return;
        }
      }

      const thresholdValidation = validateAlertThreshold(formData.alertThreshold);
      if (!thresholdValidation.isValid) {
        setError(thresholdValidation.error!);
        return;
      }

      // Submit to API
      const response = await fetch('/api/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenAddress: formData.tokenAddress,
          walletAddress: formData.autoDetect ? null : formData.walletAddress,
          alertThreshold: parseFloat(formData.alertThreshold),
          autoDetect: formData.autoDetect
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Failed to add wallet');
        return;
      }

      setSuccess(result.message || 'Wallet(s) added successfully!');
      setFormData({
        tokenAddress: '',
        walletAddress: '',
        alertThreshold: '100000',
        autoDetect: false
      });
      
      onWalletAdded();
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">Add Whale Tracker</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Token Contract Address *
          </label>
          <input
            type="text"
            value={formData.tokenAddress}
            onChange={(e) => setFormData({ ...formData, tokenAddress: e.target.value })}
            placeholder="0x..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            ERC-20 token contract address (e.g., USDC, WETH)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Alert Threshold (USD) *
          </label>
          <input
            type="number"
            value={formData.alertThreshold}
            onChange={(e) => setFormData({ ...formData, alertThreshold: e.target.value })}
            placeholder="100000"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Get alerts when transfers exceed this USD amount
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="autoDetect"
            checked={formData.autoDetect}
            onChange={(e) => setFormData({ ...formData, autoDetect: e.target.checked })}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="autoDetect" className="text-sm text-gray-700">
            Auto-detect top 5 whale wallets
          </label>
        </div>

        {!formData.autoDetect && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Specific Wallet Address *
            </label>
            <input
              type="text"
              value={formData.walletAddress}
              onChange={(e) => setFormData({ ...formData, walletAddress: e.target.value })}
              placeholder="0x..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required={!formData.autoDetect}
            />
            <p className="text-xs text-gray-500 mt-1">
              Specific whale wallet address to monitor
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Adding...' : formData.autoDetect ? 'Add Top 5 Whales' : 'Add Wallet'}
        </button>
      </form>

      <div className="mt-4 p-3 bg-blue-50 rounded-md">
        <p className="text-sm text-blue-800">
          <strong>💡 Tip:</strong> Use auto-detect to quickly monitor the largest token holders, 
          or add specific whale addresses you want to track. Maximum 5 wallets per token.
        </p>
      </div>
    </div>
  );
}
