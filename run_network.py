#!/usr/bin/env python3
"""
Network startup script for XSIS Forum
Runs both backend and frontend accessible on local network
"""
import subprocess
import sys
import socket
import time
import os
from pathlib import Path

def get_local_ip():
    """Get the local IP address of this machine"""
    try:
        # Connect to a remote address to determine local IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
        return local_ip
    except Exception:
        return "localhost"

def check_port(host, port):
    """Check if a port is available"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(1)
        result = s.connect_ex((host, port))
        s.close()
        return result != 0  # True if port is available
    except Exception:
        return False

def main():
    print("🚀 Starting XSIS Forum for Network Access")
    print("=" * 50)
    
    # Get local IP
    local_ip = get_local_ip()
    print(f"📡 Local IP Address: {local_ip}")
    
    # Check if ports are available
    if not check_port("0.0.0.0", 8000):
        print("❌ Port 8000 is already in use!")
        print("   Please stop any running backend services and try again.")
        sys.exit(1)
    
    if not check_port("0.0.0.0", 3000):
        print("❌ Port 3000 is already in use!")
        print("   Please stop any running frontend services and try again.")
        sys.exit(1)
    
    print("✅ Ports 8000 and 3000 are available")
    
    # Start backend
    print("\n🔧 Starting Backend (FastAPI)...")
    backend_process = subprocess.Popen([
        sys.executable, "-m", "uvicorn", 
        "app.main:app", 
        "--host", "0.0.0.0", 
        "--port", "8000",
        "--reload"
    ])
    
    # Wait a moment for backend to start
    time.sleep(3)
    
    # Check if frontend directory exists
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found!")
        print("   Please make sure you're running this from the project root.")
        backend_process.terminate()
        sys.exit(1)
    
    # Start frontend
    print("🎨 Starting Frontend (React + Vite)...")
    try:
        # Change to frontend directory and start
        os.chdir("frontend")
        frontend_process = subprocess.Popen([
            "npm", "run", "dev", "--", "--host", "0.0.0.0"
        ])
        os.chdir("..")  # Go back to root
    except FileNotFoundError:
        print("❌ npm not found! Please install Node.js and npm.")
        backend_process.terminate()
        sys.exit(1)
    
    print("\n" + "=" * 50)
    print("🎉 XSIS Forum is now running!")
    print("=" * 50)
    print(f"🌐 Backend API:  http://{local_ip}:8000")
    print(f"📱 Frontend:     http://{local_ip}:3000")
    print(f"📚 API Docs:     http://{local_ip}:8000/docs")
    print("\n📋 Network Access Instructions:")
    print(f"   • On this computer: http://localhost:3000")
    print(f"   • On other devices: http://{local_ip}:3000")
    print(f"   • Make sure devices are on the same WiFi network")
    print("\n⚠️  Security Note:")
    print("   • This setup is for local development only")
    print("   • Don't use in production without proper security")
    print("\n🛑 Press Ctrl+C to stop both services")
    print("=" * 50)
    
    try:
        # Wait for user to stop
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping services...")
        backend_process.terminate()
        frontend_process.terminate()
        
        # Wait for processes to stop
        backend_process.wait()
        frontend_process.wait()
        
        print("✅ All services stopped successfully!")
        print("👋 Thanks for using XSIS Forum!")

if __name__ == "__main__":
    main()