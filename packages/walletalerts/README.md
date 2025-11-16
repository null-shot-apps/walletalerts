# 🐋 WalletAlerts - Web3 Whale Tracker

A real-time Web3 whale tracking system that monitors large token holders and sends instant alerts when they move significant amounts of funds.

![WalletAlerts Dashboard](https://via.placeholder.com/800x400/1f2937/ffffff?text=WalletAlerts+Dashboard)

## ✨ Features

### 🎯 Core Functionality
- **Real-time Monitoring**: Track whale wallets 24/7 using Alchemy webhooks
- **Smart Alerts**: Get notified when transfers exceed your custom USD thresholds
- **Exchange Detection**: Automatically detect when whales move funds to major exchanges (Binance, Coinbase, Kraken)
- **Multi-Token Support**: Monitor different ERC-20 tokens simultaneously
- **Auto-Discovery**: Automatically find and track top token holders

### 📱 Alert System
- **Telegram Integration**: Instant notifications via Telegram bot
- **Rich Alerts**: Detailed information including wallet addresses, amounts, USD values, and transaction links
- **Exchange Warnings**: Special alerts when funds move to exchange deposit addresses

### 📊 Dashboard
- **Live Feed**: Real-time whale movements in the last 24 hours
- **Wallet Management**: Add/remove tracked wallets with ease
- **Visual Interface**: Clean, responsive design with whale-themed UI

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- Supabase account (database)
- Alchemy account (blockchain data)
- Telegram bot (alerts)

### 1. Installation
```bash
cd packages/walletalerts
pnpm install
```

### 2. Database Setup
1. Create a new Supabase project
2. Run the SQL schema from `database/schema.sql` in your Supabase SQL editor

### 3. Environment Configuration
```bash
cp .env.example .env.local
```

Fill in your credentials:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Alchemy (Ethereum blockchain data)
ALCHEMY_API_KEY=your_alchemy_api_key

# Telegram Bot
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_ID=your_chat_id
```

### 4. Telegram Bot Setup
1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Create a new bot: `/newbot`
3. Copy the bot token
4. Get your chat ID by messaging the bot, then visiting: `https://api.telegram.org/bot<TOKEN>/getUpdates`

### 5. Alchemy Webhook Setup
1. Go to your Alchemy dashboard → Notify
2. Create webhook: `https://your-domain.com/api/webhook`
3. Select "Address Activity" and "External transfers"
4. Add whale wallet addresses (done automatically when you add wallets in the UI)

### 6. Run the Application
```bash
pnpm dev
```

Visit `http://localhost:3000` to access the dashboard.

## 📖 Usage Guide

### Adding Your First Whale Tracker

1. **Enter Token Contract**: Paste the ERC-20 token contract address (e.g., USDC: `0xa0b86a33e6441e8c8c7014c6c7d7c3012c5b2b2f`)

2. **Set Alert Threshold**: Choose the minimum USD value for alerts (e.g., $100,000)

3. **Choose Tracking Method**:
   - **Auto-detect**: Automatically finds and tracks the top 5 largest holders
   - **Manual**: Add specific whale wallet addresses you want to monitor

4. **Start Monitoring**: The system immediately begins tracking and will send alerts via Telegram

### Understanding Alerts

When a whale moves funds above your threshold, you'll receive a Telegram message like:

```
🚨 Whale Alert!

Wallet 0x742d...35cc moved 2.4M USDC ($2,400,000) to Binance

📍 Destination: 0x3f5c...f0be
💰 Value: $2,400,000
🔗 View Transaction
⏰ Nov 16, 2024 at 3:45 PM
```

### Dashboard Features

- **Tracked Wallets**: View all monitored wallets with their recent activity
- **Recent Movements**: Live feed of whale transfers in the last 24 hours
- **System Status**: Monitor connection status and configuration

## 🛠️ Technical Architecture

### Stack
- **Frontend**: Next.js 14, React, TailwindCSS
- **Backend**: Next.js API routes, Supabase PostgreSQL
- **Blockchain**: Alchemy webhooks for real-time Ethereum data
- **Alerts**: Telegram Bot API
- **Deployment**: Vercel (recommended)

### Key Components

```
src/
├── app/
│   ├── api/
│   │   ├── webhook/     # Alchemy webhook handler
│   │   ├── wallets/     # Wallet management API
│   │   └── movements/   # Movement history API
│   ├── page.tsx         # Main dashboard
│   └── layout.tsx       # App layout
├── components/
│   ├── AddWalletForm.tsx    # Add new whale trackers
│   ├── TrackedWallets.tsx   # Display tracked wallets
│   └── RecentMovements.tsx  # Show recent whale activity
└── lib/
    └── utils.ts         # Utility functions
```

### Database Schema

- **tracked_wallets**: Stores whale wallets being monitored
- **whale_movements**: Records all detected whale transfers

## 🔧 Configuration

### Supported Networks
- **Ethereum Mainnet** (primary)
- Easy to extend to Polygon, BSC, Arbitrum

### Exchange Detection
Automatically detects transfers to major exchanges:
- Binance
- Coinbase
- Kraken
- OKX
- Bybit
- KuCoin

### Rate Limits
- **MVP Limit**: 5 whale wallets per token
- **Webhook**: Processes up to 100 events per minute
- **API**: Standard rate limiting applied

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy - webhook URL will be `https://your-app.vercel.app/api/webhook`
4. Update Alchemy webhook URL to point to your deployed app

### Manual Deployment
```bash
pnpm build
pnpm start
```

## 🔍 Troubleshooting

### Common Issues

**No alerts received**
- Verify Telegram bot token and chat ID
- Check that the bot can send messages to your chat
- Ensure webhook URL is accessible from the internet

**Webhook not triggering**
- Confirm Alchemy webhook URL points to your deployed app
- Check that wallet addresses are properly added to Alchemy webhook
- Verify webhook is active in Alchemy dashboard

**Database connection errors**
- Ensure Supabase credentials are correct
- Check that database schema has been applied
- Verify Row Level Security policies are configured

**Price data missing**
- CoinGecko API may be rate limited
- Token might not be listed on CoinGecko
- Check network connectivity

## 📈 Roadmap

### Phase 2 Features
- **Multi-chain Support**: Polygon, BSC, Arbitrum, Solana
- **Discord Integration**: Alternative to Telegram alerts
- **Email Notifications**: Additional alert channel
- **Advanced Filtering**: DEX vs CEX movement detection
- **Portfolio Tracking**: Track whale portfolio changes over time

### Phase 3 Features
- **Historical Analysis**: Whale behavior patterns
- **Predictive Alerts**: ML-based movement prediction
- **Social Features**: Share whale discoveries
- **Mobile App**: Native iOS/Android apps
- **Premium Features**: Higher limits, advanced analytics

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines for details.

### Development Setup
```bash
git clone <repository>
cd packages/walletalerts
pnpm install
pnpm dev
```

### Testing
```bash
pnpm test
pnpm test:e2e
```

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- **Documentation**: Check SETUP.md for detailed setup instructions
- **Issues**: Report bugs via GitHub Issues
- **Community**: Join our Discord for discussions

---

**⚠️ Disclaimer**: WalletAlerts is for informational purposes only. Whale movements don't guarantee price movements. Always do your own research before making investment decisions.
