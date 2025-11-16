import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Known exchange deposit addresses (sample - would be expanded)
const EXCHANGE_ADDRESSES = {
  'binance': [
    '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be',
    '0xd551234ae421e3bcba99a0da6d736074f22192ff',
  ],
  'coinbase': [
    '0x71660c4005ba85c37ccec55d0c4493e66fe775d3',
    '0x503828976d22510aad0201ac7ec88293211d23da',
  ],
  'kraken': [
    '0x2910543af39aba0cd09dbb2d50200b3e800a63d2',
    '0x0a869d79a7052c7f1b55a8ebabbea3420f0d1e13',
  ]
};

async function sendTelegramAlert(message: string) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  
  if (!botToken || !chatId) {
    console.log('Telegram not configured, would send:', message);
    return;
  }

  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML'
      })
    });
  } catch (error) {
    console.error('Failed to send Telegram alert:', error);
  }
}

function detectExchange(address: string): string | null {
  const lowerAddress = address.toLowerCase();
  
  for (const [exchange, addresses] of Object.entries(EXCHANGE_ADDRESSES)) {
    if (addresses.some(addr => addr.toLowerCase() === lowerAddress)) {
      return exchange;
    }
  }
  return null;
}

async function getTokenPrice(tokenAddress: string): Promise<number> {
  try {
    // Using CoinGecko API for price data
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/token_price/ethereum?contract_addresses=${tokenAddress}&vs_currencies=usd`
    );
    const data = await response.json();
    return data[tokenAddress.toLowerCase()]?.usd || 0;
  } catch (error) {
    console.error('Failed to get token price:', error);
    return 0;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Alchemy webhook format
    const { event } = body;
    
    if (event?.activity) {
      for (const activity of event.activity) {
        const { fromAddress, toAddress, value, asset, hash } = activity;
        
        if (!fromAddress || !toAddress || !value || !asset) continue;
        
        // Check if this is a tracked wallet
        const { data: trackedWallets } = await supabase
          .from('tracked_wallets')
          .select('*')
          .eq('wallet_address', fromAddress.toLowerCase())
          .eq('is_active', true);
        
        if (!trackedWallets || trackedWallets.length === 0) continue;
        
        const wallet = trackedWallets[0];
        const tokenAmount = parseFloat(value) / Math.pow(10, asset.decimals || 18);
        const tokenPrice = await getTokenPrice(asset.contractAddress);
        const usdValue = tokenAmount * tokenPrice;
        
        // Check if movement exceeds threshold
        if (usdValue < wallet.alert_threshold) continue;
        
        // Detect if moving to exchange
        const exchange = detectExchange(toAddress);
        const destination = exchange ? exchange.charAt(0).toUpperCase() + exchange.slice(1) : 'wallet';
        
        // Format alert message
        const shortFrom = `${fromAddress.slice(0, 6)}...${fromAddress.slice(-4)}`;
        const shortTo = `${toAddress.slice(0, 6)}...${toAddress.slice(-4)}`;
        const formattedAmount = tokenAmount.toLocaleString(undefined, { maximumFractionDigits: 2 });
        const formattedUSD = usdValue.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
        
        const alertMessage = `🚨 <b>Whale Alert!</b>
        
Wallet <code>${shortFrom}</code> moved <b>${formattedAmount} ${asset.symbol}</b> (${formattedUSD}) to ${destination}
        
📍 Destination: <code>${shortTo}</code>
💰 Value: ${formattedUSD}
🔗 <a href="https://etherscan.io/tx/${hash}">View Transaction</a>
⏰ ${new Date().toLocaleString()}`;
        
        // Send alert
        await sendTelegramAlert(alertMessage);
        
        // Store movement in database
        await supabase.from('whale_movements').insert({
          wallet_address: fromAddress.toLowerCase(),
          to_address: toAddress.toLowerCase(),
          token_address: asset.contractAddress.toLowerCase(),
          token_symbol: asset.symbol,
          amount: tokenAmount.toString(),
          usd_value: usdValue,
          transaction_hash: hash,
          exchange_detected: exchange,
          created_at: new Date().toISOString()
        });
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
