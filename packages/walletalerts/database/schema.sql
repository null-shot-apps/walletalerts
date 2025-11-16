-- WalletAlerts Database Schema
-- Run this in your Supabase SQL editor

-- Table for tracking whale wallets
CREATE TABLE IF NOT EXISTS tracked_wallets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token_address VARCHAR(42) NOT NULL,
  wallet_address VARCHAR(42) NOT NULL,
  alert_threshold DECIMAL(20, 2) DEFAULT 100000,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure unique combination of token and wallet
  UNIQUE(token_address, wallet_address)
);

-- Table for storing whale movements
CREATE TABLE IF NOT EXISTS whale_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address VARCHAR(42) NOT NULL,
  to_address VARCHAR(42) NOT NULL,
  token_address VARCHAR(42) NOT NULL,
  token_symbol VARCHAR(20),
  amount VARCHAR(50) NOT NULL, -- Store as string to preserve precision
  usd_value DECIMAL(20, 2),
  transaction_hash VARCHAR(66) NOT NULL,
  exchange_detected VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Foreign key to tracked wallets
  FOREIGN KEY (wallet_address, token_address) 
    REFERENCES tracked_wallets(wallet_address, token_address)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tracked_wallets_token ON tracked_wallets(token_address);
CREATE INDEX IF NOT EXISTS idx_tracked_wallets_wallet ON tracked_wallets(wallet_address);
CREATE INDEX IF NOT EXISTS idx_tracked_wallets_active ON tracked_wallets(is_active);

CREATE INDEX IF NOT EXISTS idx_whale_movements_wallet ON whale_movements(wallet_address);
CREATE INDEX IF NOT EXISTS idx_whale_movements_token ON whale_movements(token_address);
CREATE INDEX IF NOT EXISTS idx_whale_movements_created ON whale_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_whale_movements_tx ON whale_movements(transaction_hash);

-- Enable Row Level Security (RLS)
ALTER TABLE tracked_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE whale_movements ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust as needed for your security requirements)
CREATE POLICY "Allow all operations on tracked_wallets" ON tracked_wallets
  FOR ALL USING (true);

CREATE POLICY "Allow all operations on whale_movements" ON whale_movements
  FOR ALL USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_tracked_wallets_updated_at 
  BEFORE UPDATE ON tracked_wallets 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing (optional)
-- INSERT INTO tracked_wallets (token_address, wallet_address, alert_threshold) VALUES
-- ('0xa0b86a33e6441e8c8c7014c6c7d7c3012c5b2b2f', '0x742d35cc6634c0532925a3b8d0c6964b0c6c6c6c', 50000),
-- ('0xa0b86a33e6441e8c8c7014c6c7d7c3012c5b2b2f', '0x123d35cc6634c0532925a3b8d0c6964b0c6c6c6c', 100000);
