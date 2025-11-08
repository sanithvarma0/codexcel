# 🚀 CodeXcel - Free Deployment Guide

## 🎯 Quick Options Summary

| Platform | Setup Time | MongoDB | Free Tier | Best For |
|----------|-----------|---------|-----------|----------|
| **Render** | 10 mins | ✅ Yes | ✅ 750 hrs/month | **RECOMMENDED** |
| **Railway** | 5 mins | ✅ Yes | ✅ $5 credit | Quick demos |
| **PythonAnywhere** | 15 mins | ⚠️ External | ✅ Always free | Learning |
| **Fly.io** | 10 mins | ✅ Yes | ✅ Limited | Advanced |

---

## 🏆 OPTION 1: Render (RECOMMENDED) ⭐

**Why Render?**
- ✅ Completely free (750 hours/month)
- ✅ Auto-deploys from GitHub
- ✅ Built-in database support
- ✅ HTTPS included
- ✅ Easy setup

### **Step-by-Step Render Deployment**

#### **1. Prepare Your App**

Create `render.yaml` in project root:

```yaml
services:
  - type: web
    name: codexcel
    env: python
    buildCommand: "pip install -r requirements.txt"
    startCommand: "gunicorn app:app"
    envVars:
      - key: PYTHON_VERSION
        value: 3.11.0
      - key: SECRET_KEY
        generateValue: true
      - key: MONGO_URI
        sync: false
```

Create `Procfile`:
```
web: gunicorn app:app --bind 0.0.0.0:$PORT
```

Update `requirements.txt`:
```
Flask==2.3.3
pymongo==4.5.0
werkzeug==2.3.7
requests==2.31.0
gunicorn==21.2.0
dnspython==2.4.2
```

#### **2. Set Up MongoDB Atlas (Free)**

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create free cluster (M0 tier)
4. Click "Connect" → "Connect your application"
5. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/codexcel?retryWrites=true&w=majority
   ```

#### **3. Deploy to Render**

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/codexcel.git
   git push -u origin main
   ```

2. **Create Render Account:**
   - Go to https://render.com
   - Sign up with GitHub

3. **Create New Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Name: `codexcel`
   - Environment: `Python 3`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app`

4. **Add Environment Variables:**
   - `SECRET_KEY`: (generate random string)
   - `MONGO_URI`: (paste MongoDB Atlas connection string)
   - `JUDGE0_API_KEY`: (your RapidAPI key or leave default)

5. **Deploy:**
   - Click "Create Web Service"
   - Wait 5-10 minutes for deployment
   - Get your URL: `https://codexcel.onrender.com`

#### **4. Initialize Database**

After deployment, you'll need to seed data:

**Option A: Remote Python Script**
```bash
# Update seed_data.py with your MongoDB Atlas URI
python seed_data.py
```

**Option B: Render Shell**
- Go to Render dashboard
- Click "Shell" tab
- Run:
  ```bash
  python seed_data.py
  python add_more_modules.py
  ```

---

## 🚂 OPTION 2: Railway

**Why Railway?**
- ✅ Super fast setup (5 minutes)
- ✅ $5 free credit (good for demos)
- ✅ GitHub integration
- ✅ Easy database provisioning

### **Railway Deployment**

#### **1. Prepare Files**

Create `railway.json`:
```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "gunicorn app:app",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

#### **2. Deploy**

1. **Install Railway CLI:**
   ```bash
   npm i -g @railway/cli
   ```

2. **Login and Deploy:**
   ```bash
   railway login
   railway init
   railway up
   ```

3. **Add MongoDB:**
   ```bash
   railway add
   # Select MongoDB
   ```

4. **Set Environment Variables:**
   ```bash
   railway variables set SECRET_KEY=your-secret-key
   railway variables set MONGO_URI=your-mongo-uri
   ```

5. **Generate Domain:**
   ```bash
   railway domain
   ```

6. **Get Your URL:**
   ```
   https://codexcel-production.up.railway.app
   ```

---

## 🐍 OPTION 3: PythonAnywhere

**Why PythonAnywhere?**
- ✅ Always free
- ✅ Made for Python apps
- ✅ No credit card needed
- ⚠️ Need external MongoDB (Atlas)

### **PythonAnywhere Deployment**

#### **1. Create Account**
- Go to https://www.pythonanywhere.com
- Sign up for free account

#### **2. Upload Code**

**Option A: GitHub**
```bash
# In PythonAnywhere bash console:
git clone https://github.com/yourusername/codexcel.git
cd codexcel
```

**Option B: Upload Files**
- Use "Files" tab to upload your project

#### **3. Create Virtual Environment**
```bash
mkvirtualenv codexcel --python=/usr/bin/python3.10
pip install -r requirements.txt
```

#### **4. Configure Web App**

1. Go to "Web" tab
2. "Add a new web app"
3. Choose "Manual configuration"
4. Python 3.10

5. **WSGI Configuration:**
   Edit `/var/www/yourusername_pythonanywhere_com_wsgi.py`:
   ```python
   import sys
   import os
   
   path = '/home/yourusername/codexcel'
   if path not in sys.path:
       sys.path.append(path)
   
   os.environ['SECRET_KEY'] = 'your-secret-key'
   os.environ['MONGO_URI'] = 'your-mongodb-atlas-uri'
   
   from app import app as application
   ```

6. Set virtualenv path: `/home/yourusername/.virtualenvs/codexcel`

7. Reload web app

8. **Your URL:** `https://yourusername.pythonanywhere.com`

---

## ✈️ OPTION 4: Fly.io

**Why Fly.io?**
- ✅ Free tier available
- ✅ Global edge network
- ✅ Docker-based (flexible)

### **Fly.io Deployment**

#### **1. Install Fly CLI**
```bash
# Windows (PowerShell)
powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
```

#### **2. Create Fly Configuration**

Create `fly.toml`:
```toml
app = "codexcel"

[build]
  builder = "paketobuildpacks/builder:base"
  buildpacks = ["gcr.io/paketo-buildpacks/python"]

[env]
  PORT = "8080"

[[services]]
  http_checks = []
  internal_port = 8080
  processes = ["app"]
  protocol = "tcp"

  [services.concurrency]
    hard_limit = 25
    soft_limit = 20
    type = "connections"

  [[services.ports]]
    force_https = true
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443
```

Create `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8080

CMD ["gunicorn", "-b", "0.0.0.0:8080", "app:app"]
```

#### **3. Deploy**
```bash
fly auth login
fly launch
fly secrets set SECRET_KEY=your-secret-key
fly secrets set MONGO_URI=your-mongodb-uri
fly deploy
```

#### **4. Get URL**
```
https://codexcel.fly.dev
```

---

## 📦 Preparation Checklist

Before deploying to ANY platform:

### **1. Update requirements.txt**
```bash
# Make sure you have:
pip freeze > requirements.txt

# Or use this minimal list:
Flask==2.3.3
pymongo==4.5.0
werkzeug==2.3.7
requests==2.31.0
gunicorn==21.2.0
dnspython==2.4.2
```

### **2. Create .gitignore**
```
codexcel_env/
__pycache__/
*.pyc
.env
*.db
.DS_Store
```

### **3. Update app.py for Production**

Change the last line from:
```python
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

To:
```python
if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
```

### **4. Environment Variables Needed**

For ALL platforms, you'll need:
```bash
SECRET_KEY=<random-string>
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/codexcel
JUDGE0_API_KEY=<your-key-or-default>
```

---

## 🗄️ MongoDB Setup (Required for All)

### **MongoDB Atlas Free Tier**

1. **Create Account:**
   - https://www.mongodb.com/cloud/atlas
   - Sign up free

2. **Create Cluster:**
   - Choose AWS/Google/Azure
   - Select nearest region
   - M0 Sandbox (FREE)

3. **Create Database User:**
   - Database Access → Add User
   - Username: `codexcel_user`
   - Password: (generate strong password)

4. **Whitelist IP:**
   - Network Access → Add IP Address
   - Choose "Allow Access from Anywhere" (0.0.0.0/0)
   - ⚠️ For production, limit to your server IPs

5. **Get Connection String:**
   - Click "Connect"
   - "Connect your application"
   - Copy string:
     ```
     mongodb+srv://codexcel_user:PASSWORD@cluster0.xxxxx.mongodb.net/codexcel?retryWrites=true&w=majority
     ```

6. **Update app.py:**
   - Replace `localhost:27017` with Atlas URI

---

## 🎯 My Recommendation

**For Quick Demo/Review:**

### **🏆 Go with Render.com**

**Why?**
- ✅ Completely free forever (750 hrs/month)
- ✅ No credit card needed
- ✅ Professional URL
- ✅ HTTPS included
- ✅ Auto-deploys from GitHub
- ✅ Easy to maintain

**Setup Time:** 10-15 minutes

**Steps:**
1. Push code to GitHub (5 min)
2. Set up MongoDB Atlas (5 min)
3. Deploy on Render (2 min)
4. Seed database (3 min)

**Result:** `https://codexcel.onrender.com` ✨

---

## 📝 Quick Start: Render Deployment

### **Complete Step-by-Step (Copy & Paste)**

#### **1. Install Dependencies**
```bash
pip install gunicorn dnspython
pip freeze > requirements.txt
```

#### **2. Create Procfile**
```bash
echo "web: gunicorn app:app" > Procfile
```

#### **3. Create .gitignore**
```bash
echo "codexcel_env/
__pycache__/
*.pyc
.env
*.db" > .gitignore
```

#### **4. Push to GitHub**
```bash
git init
git add .
git commit -m "Ready for deployment"
git branch -M main

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/codexcel.git
git push -u origin main
```

#### **5. Set Up MongoDB Atlas**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create M0 FREE cluster
4. Create database user
5. Whitelist all IPs (0.0.0.0/0)
6. Get connection string

#### **6. Deploy on Render**
1. Go to https://render.com
2. Sign up with GitHub
3. New → Web Service
4. Connect repository
5. Settings:
   - Name: `codexcel`
   - Environment: Python 3
   - Build: `pip install -r requirements.txt`
   - Start: `gunicorn app:app`
6. Add environment variables:
   - `SECRET_KEY`: Generate random string
   - `MONGO_URI`: Paste MongoDB Atlas URI
7. Create Web Service

#### **7. Seed Database**
```bash
# Update seed_data.py MONGO_URI to your Atlas URI
python seed_data.py
python add_more_modules.py
```

#### **8. Done!**
Your app is live at: `https://codexcel.onrender.com` 🎉

---

## ⚡ Troubleshooting

### **App Won't Start**
- Check logs in platform dashboard
- Verify all environment variables are set
- Check `requirements.txt` has all dependencies

### **Database Connection Error**
- Verify MongoDB Atlas URI is correct
- Check IP whitelist (0.0.0.0/0 for testing)
- Ensure database user has correct permissions

### **Slow First Load (Render)**
- Free tier spins down after inactivity
- First request may take 30-60 seconds
- Subsequent requests are fast

### **Judge0 Not Working**
- App falls back to local execution automatically
- Add valid JUDGE0_API_KEY for Judge0 support

---

## 💰 Cost Comparison

| Platform | Free Tier | Limits | Best Use |
|----------|-----------|--------|----------|
| **Render** | Forever | 750 hrs/month | Production demos |
| **Railway** | $5 credit | ~1 month | Quick tests |
| **PythonAnywhere** | Forever | 1 web app | Learning/Portfolio |
| **Fly.io** | Forever | 3 VMs | Advanced users |

**MongoDB Atlas:** Always free (512MB storage)

---

## 🎓 After Deployment

### **Share Your URL:**
```
🎉 Check out my CodeXcel platform!
🔗 https://your-app.onrender.com

Test Credentials:
👤 Username: admin
🔑 Password: admin123
```

### **Test Everything:**
- ✅ User registration
- ✅ Login
- ✅ Challenge completion
- ✅ Code execution
- ✅ XP/Level system
- ✅ Themes & avatars
- ✅ Leaderboard

---

## 🚀 Ready to Deploy!

**Recommended Path:**
1. ✅ Choose **Render** (easiest, free forever)
2. ✅ Set up **MongoDB Atlas** (5 minutes)
3. ✅ Push to **GitHub** (if not already)
4. ✅ Deploy to **Render** (10 minutes)
5. ✅ Seed database (3 minutes)
6. ✅ **Share your URL!** 🎉

**Total Time:** ~20 minutes to live deployment!

---

*Deployment Guide for CodeXcel*  
*Last Updated: November 8, 2025*
