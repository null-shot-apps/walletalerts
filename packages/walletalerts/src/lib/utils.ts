import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatNumber(num: number, decimals: number = 2): string {
  return num.toLocaleString(undefined, { 
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals 
  });
}

export function formatCurrency(amount: number): string {
  return amount.toLocaleString(undefined, { 
    style: 'currency', 
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
}

export function getTimeAgo(date: Date | string): string {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);
  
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

export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function getExchangeIcon(exchange: string | null): string {
  if (!exchange) return '🏦';
  
  const icons: { [key: string]: string } = {
    'binance': '🟡',
    'coinbase': '🔵', 
    'kraken': '🟣',
    'okx': '⚫',
    'bybit': '🟠',
    'kucoin': '🟢'
  };
  
  return icons[exchange.toLowerCase()] || '🏦';
}

export function getTransactionUrl(hash: string, network: string = 'ethereum'): string {
  const explorers: { [key: string]: string } = {
    'ethereum': 'https://etherscan.io/tx/',
    'polygon': 'https://polygonscan.com/tx/',
    'bsc': 'https://bscscan.com/tx/',
    'arbitrum': 'https://arbiscan.io/tx/'
  };
  
  return `${explorers[network] || explorers.ethereum}${hash}`;
}

export function validateTokenAddress(address: string): { isValid: boolean; error?: string } {
  if (!address) {
    return { isValid: false, error: 'Token address is required' };
  }
  
  if (!isValidEthereumAddress(address)) {
    return { isValid: false, error: 'Invalid Ethereum address format' };
  }
  
  return { isValid: true };
}

export function validateWalletAddress(address: string): { isValid: boolean; error?: string } {
  if (!address) {
    return { isValid: false, error: 'Wallet address is required' };
  }
  
  if (!isValidEthereumAddress(address)) {
    return { isValid: false, error: 'Invalid Ethereum address format' };
  }
  
  return { isValid: true };
}

export function validateAlertThreshold(threshold: string | number): { isValid: boolean; error?: string } {
  const num = typeof threshold === 'string' ? parseFloat(threshold) : threshold;
  
  if (isNaN(num)) {
    return { isValid: false, error: 'Alert threshold must be a valid number' };
  }
  
  if (num < 0) {
    return { isValid: false, error: 'Alert threshold must be positive' };
  }
  
  if (num > 1000000000) { // 1 billion limit
    return { isValid: false, error: 'Alert threshold too large (max: $1B)' };
  }
  
  return { isValid: true };
}
