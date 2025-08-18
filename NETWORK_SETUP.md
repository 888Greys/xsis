# 🌐 Network Access Setup for XSIS Forum

This guide helps you make the XSIS Forum accessible to other devices on your local network (WiFi).

## 🚀 Quick Start (Recommended)

### Option 1: Automatic Setup Script
```bash
# Run the network setup script (handles everything automatically)
python run_network.py
```

This script will:
- ✅ Check if ports are available
- 🔧 Start the backend on all network interfaces
- 🎨 Start the frontend on all network interfaces  
- 📡 Display your local IP address and access URLs
- 🛑 Handle graceful shutdown with Ctrl+C

## 🔧 Manual Setup

### Option 2: Manual Backend Setup
```bash
# Start backend accessible on network
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Option 3: Manual Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies (first time only)
npm install

# Start frontend accessible on network
npm run dev:network
```

## 📱 Accessing from Other Devices

### 1. Find Your Computer's IP Address

**On Windows:**
```cmd
ipconfig
```
Look for "IPv4 Address" under your WiFi adapter.

**On macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Example IP:** `192.168.1.100`

### 2. Access URLs

Once you have your IP address (e.g., `192.168.1.100`):

- **🌐 Forum Website:** `http://192.168.1.100:3000`
- **🔧 Backend API:** `http://192.168.1.100:8000`
- **📚 API Documentation:** `http://192.168.1.100:8000/docs`

### 3. Device Requirements

**✅ Devices that can access:**
- 📱 Smartphones (iOS/Android)
- 💻 Laptops/Computers
- 📱 Tablets
- 🖥️ Smart TVs with browsers

**📋 Requirements:**
- All devices must be on the **same WiFi network**
- Devices must support modern web browsers
- No additional apps needed - just use the web browser

## 🔒 Security Considerations

### ⚠️ Important Notes:
- **Development Only:** This setup is for local development/testing
- **Network Security:** Only devices on your WiFi can access
- **No Internet Access:** The forum is not accessible from the internet
- **Firewall:** Your computer's firewall may block connections

### 🛡️ Firewall Configuration

**Windows:**
1. Open Windows Defender Firewall
2. Allow Python and Node.js through firewall
3. Or temporarily disable firewall for testing

**macOS:**
1. System Preferences → Security & Privacy → Firewall
2. Allow incoming connections for Python and Node

**Linux:**
```bash
# Allow ports through UFW (if enabled)
sudo ufw allow 3000
sudo ufw allow 8000
```

## 🐛 Troubleshooting

### Common Issues:

**❌ "Connection Refused" Error:**
- Check if services are running: `python run_network.py`
- Verify IP address is correct
- Check firewall settings

**❌ "CORS Error" in Browser:**
- Backend CORS is configured for network access
- Try refreshing the page
- Check browser console for specific errors

**❌ Can't Access from Phone:**
- Ensure phone is on same WiFi network
- Try accessing `http://[YOUR-IP]:3000` directly
- Check if phone's browser blocks local network access

**❌ Port Already in Use:**
- Stop existing services: `Ctrl+C` in terminals
- Check for other applications using ports 3000/8000
- Restart the setup script

### 🔍 Testing Connection:

1. **Test Backend API:**
   ```bash
   curl http://[YOUR-IP]:8000/health
   ```

2. **Test Frontend:**
   Open `http://[YOUR-IP]:3000` in browser

3. **Check Network Connectivity:**
   ```bash
   ping [YOUR-IP]
   ```

## 📊 Performance Tips

### 🚀 Optimize for Network Access:
- **WiFi Quality:** Ensure strong WiFi signal
- **Device Limits:** Test with 2-3 devices initially
- **Browser Cache:** Clear cache if experiencing issues
- **Network Speed:** 5+ Mbps recommended per device

### 🔧 Advanced Configuration:

**Custom Ports:**
```bash
# Backend on different port
uvicorn app.main:app --host 0.0.0.0 --port 8080

# Frontend on different port  
npm run dev -- --port 3001 --host 0.0.0.0
```

**Production Build:**
```bash
# Build optimized frontend
cd frontend
npm run build
npm run preview:network
```

## 🎯 Use Cases

### 👥 Perfect for:
- **Team Development:** Multiple developers testing
- **Demo Presentations:** Show forum on different devices
- **User Testing:** Test mobile experience on real devices
- **Family/Friends:** Share forum with household members

### 📱 Mobile Testing:
- Test responsive design on real phones/tablets
- Verify touch interactions work properly
- Check performance on different devices
- Test file uploads from mobile cameras

## 🆘 Need Help?

If you encounter issues:

1. **Check the logs:** Look at terminal output for errors
2. **Verify network:** Ensure all devices on same WiFi
3. **Test locally first:** Make sure `localhost:3000` works
4. **Restart services:** Stop and restart both backend/frontend
5. **Check documentation:** Review backend API docs at `/docs`

---

**🎉 Enjoy your network-accessible XSIS Forum!**