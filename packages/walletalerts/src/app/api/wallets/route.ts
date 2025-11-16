import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Get top token holders from Alchemy
async function getTopHolders(tokenAddress: string, limit: number = 20) {
  const alchemyKey = process.env.ALCHEMY_API_KEY;
  
  try {
    const response = await fetch(
      `https://eth-mainnet.g.alchemy.com/v2/${alchemyKey}/getTokenBalances?contractAddress=${tokenAddress}&pageSize=${limit}`,
      {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      }
    );
    
    const data = await response.json();
    return data.tokenBalances || [];
  } catch (error) {
    console.error('Failed to get top holders:', error);
    return [];
  }
}

// GET - Fetch tracked wallets
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenAddress = searchParams.get('token');
    
    let query = supabase
      .from('tracked_wallets')
      .select(`
        *,
        whale_movements (
          id,
          amount,
          usd_value,
          transaction_hash,
          exchange_detected,
          created_at
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    
    if (tokenAddress) {
      query = query.eq('token_address', tokenAddress.toLowerCase());
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ wallets: data || [] });
  } catch (error) {
    console.error('GET /api/wallets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Add new wallet to track
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tokenAddress, walletAddress, alertThreshold, autoDetect } = body;
    
    if (!tokenAddress) {
      return NextResponse.json({ error: 'Token address is required' }, { status: 400 });
    }
    
    let walletsToAdd = [];
    
    if (autoDetect) {
      // Auto-detect top holders
      const topHolders = await getTopHolders(tokenAddress, 20);
      walletsToAdd = topHolders.slice(0, 5).map((holder: any) => ({
        token_address: tokenAddress.toLowerCase(),
        wallet_address: holder.address.toLowerCase(),
        alert_threshold: alertThreshold || 100000,
        is_active: true,
        created_at: new Date().toISOString()
      }));
    } else if (walletAddress) {
      // Add specific wallet
      walletsToAdd = [{
        token_address: tokenAddress.toLowerCase(),
        wallet_address: walletAddress.toLowerCase(),
        alert_threshold: alertThreshold || 100000,
        is_active: true,
        created_at: new Date().toISOString()
      }];
    } else {
      return NextResponse.json({ error: 'Wallet address is required when not auto-detecting' }, { status: 400 });
    }
    
    // Check if we're not exceeding the 5 wallet limit
    const { data: existingWallets } = await supabase
      .from('tracked_wallets')
      .select('id')
      .eq('token_address', tokenAddress.toLowerCase())
      .eq('is_active', true);
    
    const currentCount = existingWallets?.length || 0;
    const newCount = walletsToAdd.length;
    
    if (currentCount + newCount > 5) {
      return NextResponse.json({ 
        error: `Cannot add ${newCount} wallets. Maximum 5 wallets per token (currently tracking ${currentCount})` 
      }, { status: 400 });
    }
    
    // Insert wallets
    const { data, error } = await supabase
      .from('tracked_wallets')
      .insert(walletsToAdd)
      .select();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ 
      success: true, 
      wallets: data,
      message: `Added ${walletsToAdd.length} wallet(s) for tracking`
    });
  } catch (error) {
    console.error('POST /api/wallets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Remove wallet from tracking
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const walletId = searchParams.get('id');
    
    if (!walletId) {
      return NextResponse.json({ error: 'Wallet ID is required' }, { status: 400 });
    }
    
    const { error } = await supabase
      .from('tracked_wallets')
      .update({ is_active: false })
      .eq('id', walletId);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true, message: 'Wallet removed from tracking' });
  } catch (error) {
    console.error('DELETE /api/wallets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
