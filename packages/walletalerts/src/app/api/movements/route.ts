import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenAddress = searchParams.get('token');
    const hours = parseInt(searchParams.get('hours') || '24');
    
    // Calculate time threshold
    const timeThreshold = new Date();
    timeThreshold.setHours(timeThreshold.getHours() - hours);
    
    let query = supabase
      .from('whale_movements')
      .select(`
        *,
        tracked_wallets!inner (
          wallet_address,
          alert_threshold
        )
      `)
      .gte('created_at', timeThreshold.toISOString())
      .order('created_at', { ascending: false })
      .limit(50);
    
    if (tokenAddress) {
      query = query.eq('token_address', tokenAddress.toLowerCase());
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    // Format the movements for display
    const formattedMovements = (data || []).map(movement => ({
      id: movement.id,
      walletAddress: movement.wallet_address,
      toAddress: movement.to_address,
      tokenSymbol: movement.token_symbol,
      amount: parseFloat(movement.amount),
      usdValue: movement.usd_value,
      transactionHash: movement.transaction_hash,
      exchangeDetected: movement.exchange_detected,
      createdAt: movement.created_at,
      shortWallet: `${movement.wallet_address.slice(0, 6)}...${movement.wallet_address.slice(-4)}`,
      shortTo: `${movement.to_address.slice(0, 6)}...${movement.to_address.slice(-4)}`,
      formattedAmount: parseFloat(movement.amount).toLocaleString(undefined, { maximumFractionDigits: 2 }),
      formattedUSD: movement.usd_value.toLocaleString(undefined, { style: 'currency', currency: 'USD' }),
      timeAgo: getTimeAgo(new Date(movement.created_at))
    }));
    
    return NextResponse.json({ movements: formattedMovements });
  } catch (error) {
    console.error('GET /api/movements error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return `${diffInSeconds}s ago`;
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}d ago`;
  }
}
