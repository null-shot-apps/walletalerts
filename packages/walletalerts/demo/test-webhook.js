/**
 * Demo script to test the WalletAlerts webhook endpoint
 * This simulates an Alchemy webhook payload for testing
 */

const testWebhook = async () => {
  const webhookUrl = 'http://localhost:3001/api/webhook';
  
  // Sample Alchemy webhook payload
  const samplePayload = {
    event: {
      activity: [
        {
          fromAddress: '0x742d35cc6634c0532925a3b8d0c6964b0c6c6c6c',
          toAddress: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be', // Binance hot wallet
          value: '2400000000000000000000000', // 2.4M tokens (18 decimals)
          asset: {
            contractAddress: '0xa0b86a33e6441e8c8c7014c6c7d7c3012c5b2b2f',
            symbol: 'USDC',
            decimals: 6
          },
          hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'
        }
      ]
    }
  };

  try {
    console.log('🧪 Testing WalletAlerts webhook...');
    console.log('📡 Sending payload to:', webhookUrl);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(samplePayload)
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Webhook test successful!');
      console.log('📊 Response:', result);
      console.log('');
      console.log('Expected behavior:');
      console.log('1. 🔍 Check if wallet is being tracked');
      console.log('2. 💰 Calculate USD value of transfer');
      console.log('3. 🏦 Detect exchange (Binance in this case)');
      console.log('4. 📱 Send Telegram alert if threshold exceeded');
      console.log('5. 💾 Store movement in database');
    } else {
      console.log('❌ Webhook test failed');
      console.log('Error:', result);
    }
  } catch (error) {
    console.log('❌ Network error:', error.message);
    console.log('');
    console.log('Make sure your app is running on http://localhost:3001');
    console.log('Run: cd packages/walletalerts && pnpm dev');
  }
};

// Run the test
testWebhook();
