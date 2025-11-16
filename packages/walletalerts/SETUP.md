# WalletAlerts Setup Guide

## 🚀 Quick Start

### 1. Database Setup (Supabase)
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `database/schema.sql`
3. Get your project URL and service role key from Settings > API

### 2. Blockchain API Setup (Alchemy)
1. Create account at [alchemy.com](https://alchemy.com)
2. Create a new app for Ethereum Mainnet
3. Copy your API key from the dashboard

### 3. Telegram Bot Setup
1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Create new bot with `/newbot` command
3. Copy the bot token
4. Add your bot to a group or get your personal chat ID
5. To get chat ID: message your bot, then visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`

### 4. Environment Variables
1. Copy `.env.example` to `.env.local`
2. Fill in all the required values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ALCHEMY_API_KEY=your_alchemy_api_key
   TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
   TELEGRAM_CHAT_ID=your_chat_id_or_group_id
   ```

### 5. Webhook Setup (Alchemy)
1. Go to your Alchemy app dashboard
2. Navigate to "Notify" section
3. Create a new webhook with:
   - **URL**: `https://your-domain.com/api/webhook`
   - **Type**: Address Activity
   - **Addresses**: Add the whale wallets you want to monitor
   - **Events**: Select "External transfers"

## 🔧 Usage

### Adding Your First Token
1. Open the WalletAlerts dashboard
2. Enter a token contract address (e.g., USDC: `0xa0b86a33e6441e8c8c7014c6c7d7c3012c5b2b2f`)
3. Set alert threshold (e.g., $100,000)
4. Choose to either:
   - Auto-detect top 20 holders (adds top 5 as whales)
   - Manually add specific whale wallet addresses

### Monitoring
- Dashboard shows all tracked wallets with current status
- Recent movements feed displays last 24 hours of activity
- Telegram alerts sent instantly when thresholds are exceeded

## 🛠️ Technical Details

### Supported Networks
- Ethereum Mainnet (primary)
- Easy to extend to other EVM chains

### Alert Triggers
- Token transfers above your threshold
- Automatic exchange detection (Binance, Coinbase, Kraken)
- Real-time USD value calculation

### Rate Limits
- Maximum 5 whale wallets per token (MVP limit)
- Webhook processes up to 100 events per minute

## 🔍 Troubleshooting

### Common Issues
1. **No alerts received**: Check Telegram bot token and chat ID
2. **Webhook not triggering**: Verify Alchemy webhook URL is correct
3. **Database errors**: Ensure Supabase schema is properly set up
4. **Price data missing**: CoinGecko API may be rate limited

### Logs
Check the browser console and Vercel/deployment logs for detailed error messages.

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add all environment variables in Vercel dashboard
3. Deploy - webhook URL will be `https://your-app.vercel.app/api/webhook`

### Manual Deployment
1. Build: `npm run build`
2. Start: `npm start`
3. Ensure webhook URL points to your deployed domain

## 📈 Future Enhancements
- Multi-chain support (Polygon, BSC, Solana)
- Discord notifications
- Email alerts
- Advanced filtering (DEX vs CEX movements)
- Portfolio tracking
- Historical analysis
