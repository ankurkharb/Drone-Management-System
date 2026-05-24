# 🚀 DEPLOYMENT GUIDE - Vercel + Neon

## Complete Step-by-Step Deployment Instructions

---

## 📋 Prerequisites

Before deploying, ensure you have:
- ✅ GitHub repository (already done!)
- ✅ Vercel account (free tier is fine)
- ✅ Neon account (for PostgreSQL database)

---

## 🗄️ STEP 1: Set Up Neon Database

### **1.1 Create Neon Account**

1. Go to: https://neon.tech
2. Click "Sign Up" (use GitHub for easy login)
3. Verify your email

### **1.2 Create New Project**

1. Click "Create Project"
2. Fill in details:
   - **Project Name:** `drone-management-db`
   - **Region:** Choose closest to your users (e.g., US East, EU West)
   - **PostgreSQL Version:** 16 (latest)
3. Click "Create Project"

### **1.3 Get Connection String**

1. After project creation, you'll see the dashboard
2. Click "Connection Details"
3. Copy the connection string:
   ```
   postgresql://username:password@host.neon.tech/dbname?sslmode=require
   ```
4. **SAVE THIS!** You'll need it for Vercel

### **1.4 Set Up Database Schema**

You have two options:

**Option A: Use Prisma Studio (Recommended)**

1. Update your local `.env` with Neon connection string:
   ```env
   DATABASE_URL="postgresql://username:password@host.neon.tech/dbname?sslmode=require"
   ```

2. Run migrations:
   ```bash
   npx prisma db push
   ```

3. Seed the database:
   ```bash
   npx prisma db seed
   ```

**Option B: Use Neon SQL Editor**

1. In Neon dashboard, click "SQL Editor"
2. Copy the migration SQL from `prisma/migrations/20260127193110_init/migration.sql`
3. Paste and run it
4. Manually insert seed data (not recommended)

---

## 🚀 STEP 2: Deploy to Vercel

### **2.1 Create Vercel Account**

1. Go to: https://vercel.com
2. Click "Sign Up"
3. Choose "Continue with GitHub" (easiest)
4. Authorize Vercel to access your GitHub

### **2.2 Import Your Repository**

1. Click "Add New..." → "Project"
2. You'll see your GitHub repositories
3. Find: `Drone-Management-System`
4. Click "Import"

### **2.3 Configure Project**

Vercel will auto-detect Next.js. Verify these settings:

**Framework Preset:** Next.js  
**Root Directory:** `./` (leave as is)  
**Build Command:** `npm run build` (auto-filled)  
**Output Directory:** `.next` (auto-filled)  
**Install Command:** `npm install` (auto-filled)  

**DO NOT CLICK DEPLOY YET!**

### **2.4 Add Environment Variables**

This is **CRITICAL**! Click "Environment Variables" section:

**Add these variables:**

1. **DATABASE_URL**
   - Key: `DATABASE_URL`
   - Value: Your Neon connection string
   - Example: `postgresql://user:pass@host.neon.tech/db?sslmode=require`
   - Environment: Production, Preview, Development (select all)

2. **JWT_SECRET**
   - Key: `JWT_SECRET`
   - Value: Generate a random secret (use: https://randomkeygen.com/)
   - Example: `your-super-secret-jwt-key-min-32-chars-long`
   - Environment: Production, Preview, Development (select all)

3. **NODE_ENV** (optional but recommended)
   - Key: `NODE_ENV`
   - Value: `production`
   - Environment: Production only

**Click "Add" for each variable!**

### **2.5 Deploy!**

1. After adding environment variables, click "Deploy"
2. Wait 2-3 minutes for build to complete
3. Watch the build logs (optional but interesting!)

### **2.6 Build Process**

You'll see:
```
Installing dependencies...
Running "npm install"
✓ Dependencies installed

Building application...
Running "npm run build"
✓ Compiled successfully

Deploying...
✓ Deployment ready
```

---

## ✅ STEP 3: Verify Deployment

### **3.1 Check Deployment Status**

After deployment completes:
1. You'll see "Congratulations!" message
2. Click "Visit" to open your live site
3. Your URL will be: `https://drone-management-system-xxx.vercel.app`

### **3.2 Test Your Application**

**Test these features:**

1. **Home Page**
   - URL: `https://your-app.vercel.app`
   - Should load without errors

2. **Dashboard**
   - URL: `https://your-app.vercel.app/dashboard`
   - Should show statistics
   - Check if data loads from database

3. **Fleet Management**
   - URL: `https://your-app.vercel.app/fleet`
   - Should show drones from seed data
   - Try adding a new drone

4. **Mission Planning**
   - URL: `https://your-app.vercel.app/missions`
   - Map should load
   - Try creating a mission

5. **Live Monitoring**
   - URL: `https://your-app.vercel.app/monitoring`
   - Should show demo missions
   - Start simulation

6. **Reports**
   - URL: `https://your-app.vercel.app/reports`
   - Should show reports

### **3.3 Check Database Connection**

1. Go to Fleet page
2. Click "Add Drone"
3. Fill in details and submit
4. If successful, database is connected! ✅
5. If error, check environment variables

---

## 🔧 STEP 4: Configure Custom Domain (Optional)

### **4.1 Add Custom Domain**

1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Enter your domain (e.g., `drones.yourdomain.com`)
4. Follow DNS configuration instructions
5. Wait for DNS propagation (5-60 minutes)

### **4.2 SSL Certificate**

- Vercel automatically provisions SSL
- Your site will be HTTPS
- No additional configuration needed

---

## 🐛 STEP 5: Troubleshooting

### **Problem: Build Failed**

**Check:**
1. Build logs in Vercel dashboard
2. Look for error messages
3. Common issues:
   - Missing dependencies
   - TypeScript errors
   - Environment variables not set

**Solution:**
```bash
npm run build
```
Run locally first to catch errors

### **Problem: Database Connection Failed**

**Symptoms:**
- API routes return 500 errors
- "Failed to load" messages
- Console shows Prisma errors

**Check:**
1. Vercel → Settings → Environment Variables
2. Verify `DATABASE_URL` is correct
3. Test connection string format:
   ```
   postgresql://user:password@host.neon.tech/db?sslmode=require
   ```
4. Ensure `?sslmode=require` is at the end

**Solution:**
1. Update environment variable
2. Redeploy: Deployments → Click "..." → Redeploy

### **Problem: Pages Load but No Data**

**Cause:** Database is empty

**Solution:**
1. Run migrations on Neon database:
   ```bash
   DATABASE_URL="your-neon-url" npx prisma db push
   ```
2. Seed the database:
   ```bash
   DATABASE_URL="your-neon-url" npx prisma db seed
   ```

### **Problem: Maps Not Loading**

**Check:**
1. Browser console (F12)
2. Look for Leaflet errors
3. Check if CSS is loading

**Solution:**
- Usually resolves after full page refresh
- Clear browser cache
- Verify `globals.css` has Leaflet import

### **Problem: 404 on API Routes**

**Check:**
1. Vercel build logs
2. Ensure all API files are in `app/api/`
3. Check file naming (must be `route.ts`)

**Solution:**
- Verify file structure matches Next.js App Router conventions
- Redeploy

---

## 📊 STEP 6: Monitor Your Deployment

### **6.1 Vercel Analytics**

1. Go to your project in Vercel
2. Click "Analytics" tab
3. View:
   - Page views
   - Performance metrics
   - Error rates

### **6.2 Neon Database Monitoring**

1. Go to Neon dashboard
2. Click "Monitoring"
3. View:
   - Connection count
   - Query performance
   - Storage usage

### **6.3 Set Up Alerts**

**Vercel:**
- Settings → Notifications
- Enable deployment notifications
- Enable error alerts

**Neon:**
- Settings → Alerts
- Set up storage alerts
- Set up connection alerts

---

## 🔄 STEP 7: Continuous Deployment

### **7.1 Automatic Deployments**

Vercel automatically deploys when you push to GitHub!

**Workflow:**
```bash
git add .
git commit -m "Add new feature"
git push
```

**What happens:**
1. Vercel detects push
2. Starts new deployment
3. Runs build
4. Deploys if successful
5. Updates live site

### **7.2 Preview Deployments**

**For branches:**
1. Create new branch: `git checkout -b feature/new-feature`
2. Make changes and push
3. Vercel creates preview deployment
4. Test before merging to main

### **7.3 Rollback**

If deployment breaks:
1. Go to Vercel → Deployments
2. Find last working deployment
3. Click "..." → "Promote to Production"
4. Instant rollback!

---

## 🎯 STEP 8: Post-Deployment Checklist

After successful deployment:

- [ ] Test all pages load
- [ ] Test database CRUD operations
- [ ] Test API endpoints
- [ ] Test maps functionality
- [ ] Test simulation mode
- [ ] Check mobile responsiveness
- [ ] Verify SSL certificate
- [ ] Set up custom domain (optional)
- [ ] Enable analytics
- [ ] Set up error monitoring
- [ ] Update README with live URL
- [ ] Share with friends/portfolio

---

## 📝 Environment Variables Reference

**Required:**
```env
DATABASE_URL="postgresql://user:pass@host.neon.tech/db?sslmode=require"
JWT_SECRET="your-secret-key-min-32-characters-long"
```

**Optional:**
```env
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
```

---

## 🔗 Important URLs

**Your Deployment:**
- Production: `https://drone-management-system-xxx.vercel.app`
- Vercel Dashboard: `https://vercel.com/dashboard`
- Neon Dashboard: `https://console.neon.tech`

**Documentation:**
- Vercel Docs: https://vercel.com/docs
- Neon Docs: https://neon.tech/docs
- Next.js Docs: https://nextjs.org/docs

---

## 🎉 Success Criteria

Your deployment is successful when:

✅ Build completes without errors  
✅ All pages load correctly  
✅ Database connection works  
✅ CRUD operations function  
✅ Maps display properly  
✅ API routes respond correctly  
✅ No console errors  
✅ SSL certificate active  

---

## 📞 Support

**If you encounter issues:**

1. **Check Vercel Logs:**
   - Dashboard → Your Project → Deployments → Click deployment → View Logs

2. **Check Neon Status:**
   - Dashboard → Monitoring → Check connection status

3. **Common Solutions:**
   - Redeploy: Deployments → ... → Redeploy
   - Clear cache: Settings → Clear Build Cache
   - Update env vars: Settings → Environment Variables

4. **Get Help:**
   - Vercel Discord: https://vercel.com/discord
   - Neon Discord: https://neon.tech/discord
   - GitHub Issues: Your repository

---

## 🚀 You're Ready to Deploy!

Follow the steps above and your Drone Management System will be live in minutes!

**Quick Start:**
1. Set up Neon database (5 min)
2. Import to Vercel (2 min)
3. Add environment variables (2 min)
4. Deploy! (3 min)

**Total time: ~12 minutes** ⏱️

Good luck! 🎉
