# 🚀 WalletAlerts Deployment Guide

## Quick Deploy to Vercel (Recommended)

### 1. Prerequisites
- GitHub repository with your WalletAlerts code
- Vercel account (free tier works)
- Supabase project set up
- Alchemy API key
- Telegram bot configured

### 2. Deploy to Vercel

#### Option A: Deploy via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Select the `packages/walletalerts` folder as the root directory
5. Configure environment variables (see below)
6. Click "Deploy"

#### Option B: Deploy via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to your project
cd packages/walletalerts

# Deploy
vercel

# Follow the prompts:
# - Link to existing project? No
# - Project name: walletalerts
# - Directory: ./
# - Override settings? No
```

### 3. Environment Variables

Add these in your Vercel dashboard under Settings → Environment Variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Alchemy API
ALCHEMY_API_KEY=your_alchemy_api_key_here

# Telegram Bot
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_CHAT_ID=your_chat_id_here

# Next.js
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=https://your-app.vercel.app
```

### 4. Configure Alchemy Webhook

After deployment, update your Alchemy webhook URL:

1. Go to your Alchemy dashboard
2. Navigate to "Notify" → "Webhooks"
3. Edit your webhook URL to: `https://your-app.vercel.app/api/webhook`
4. Test the webhook to ensure it's working

### 5. Test Your Deployment

1. Visit your deployed app: `https://your-app.vercel.app`
2. Add a test wallet to track
3. Use the demo script to test webhook functionality:
   ```bash
   node demo/test-webhook.js
   ```

## Alternative Deployment Options

### Deploy to Railway

1. Connect your GitHub repo to [Railway](https://railway.app)
2. Add environment variables
3. Deploy from the `packages/walletalerts` directory

### Deploy to Netlify

1. Connect repo to [Netlify](https://netlify.com)
2. Set build command: `cd packages/walletalerts && npm run build`
3. Set publish directory: `packages/walletalerts/.next`
4. Add environment variables

### Self-Hosted Deployment

#### Using Docker

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY packages/walletalerts/package*.json ./
RUN npm install

COPY packages/walletalerts/ ./
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t walletalerts .
docker run -p 3000:3000 --env-file .env walletalerts
```

#### Using PM2

```bash
# Install PM2
npm install -g pm2

# Navigate to project
cd packages/walletalerts

# Install dependencies
npm install

# Build the project
npm run build

# Start with PM2
pm2 start npm --name "walletalerts" -- start

# Save PM2 configuration
pm2 save
pm2 startup
```

## Post-Deployment Checklist

### ✅ Verify Core Functionality

1. **Database Connection**
   - [ ] Can add new wallets to track
   - [ ] Tracked wallets appear in dashboard
   - [ ] No database connection errors in logs

2. **Webhook Endpoint**
   - [ ] Webhook URL is accessible: `https://your-app.vercel.app/api/webhook`
   - [ ] Returns 200 OK for POST requests
   - [ ] Processes Alchemy webhook payloads correctly

3. **Telegram Integration**
   - [ ] Bot token is valid
   - [ ] Chat ID is correct
   - [ ] Test alerts are sent successfully

4. **Alchemy Integration**
   - [ ] API key is valid
   - [ ] Webhook is configured with correct URL
   - [ ] Address activity monitoring is enabled

### 🔧 Performance Optimization

1. **Enable Vercel Analytics** (optional)
   ```bash
   npm install @vercel/analytics
   ```

2. **Configure Caching**
   - API routes cache token prices for 1 minute
   - Static assets cached by Vercel CDN

3. **Database Optimization**
   - Indexes are created automatically via schema
   - Consider connection pooling for high traffic

### 📊 Monitoring & Logging

1. **Vercel Logs**
   - View real-time logs in Vercel dashboard
   - Monitor webhook requests and responses

2. **Supabase Monitoring**
   - Check database performance
   - Monitor API usage

3. **Error Tracking** (optional)
   - Add Sentry for error monitoring
   - Set up alerts for critical failures

### 🔒 Security Considerations

1. **Environment Variables**
   - Never commit `.env` files to git
   - Use Vercel's secure environment variable storage
   - Rotate API keys regularly

2. **Webhook Security**
   - Consider adding webhook signature verification
   - Rate limit webhook endpoint if needed

3. **Database Security**
   - Use Supabase Row Level Security (RLS)
   - Limit service role key permissions

## Troubleshooting Common Issues

### Deployment Fails

**Build Error: "Module not found"**
```bash
# Ensure all dependencies are installed
cd packages/walletalerts
npm install
npm run build
```

**Environment Variable Issues**
- Double-check all required env vars are set
- Ensure no trailing spaces in values
- Verify Supabase URL format

### Webhook Not Working

**404 Error on Webhook URL**
- Verify deployment was successful
- Check webhook URL format: `https://your-app.vercel.app/api/webhook`
- Test manually with curl or Postman

**Webhook Receives Data But No Alerts**
- Check Telegram bot token and chat ID
- Verify wallet is being tracked in database
- Check alert threshold settings

### Database Connection Issues

**Supabase Connection Failed**
- Verify project URL and service role key
- Check if database schema was applied
- Ensure RLS policies allow access

### Performance Issues

**Slow Response Times**
- Check Vercel function execution time
- Optimize database queries
- Consider caching frequently accessed data

**Rate Limiting**
- Monitor API usage in Alchemy dashboard
- Implement request queuing if needed
- Consider upgrading API plans

## Scaling Considerations

### High Volume Deployments

1. **Database Scaling**
   - Upgrade Supabase plan for more connections
   - Implement connection pooling
   - Consider read replicas for analytics

2. **API Rate Limits**
   - Upgrade Alchemy plan for higher limits
   - Implement request batching
   - Add retry logic with exponential backoff

3. **Alert Delivery**
   - Consider multiple Telegram bots for load distribution
   - Add Discord/email as backup alert channels
   - Implement alert queuing system

### Multi-Chain Support

1. **Additional RPC Providers**
   - Add Polygon, BSC, Arbitrum endpoints
   - Configure separate webhooks per chain
   - Update database schema for multi-chain

2. **Cross-Chain Analytics**
   - Track whale movements across chains
   - Detect cross-chain arbitrage opportunities
   - Aggregate portfolio values

## Support

- **Documentation**: Check README.md and SETUP.md
- **Issues**: Report bugs via GitHub Issues
- **Community**: Join our Discord for help

---

🎉 **Congratulations!** Your WalletAlerts system is now live and monitoring whale movements 24/7!
