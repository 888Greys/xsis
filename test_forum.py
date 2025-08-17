#!/usr/bin/env python3
"""
Test script for the XSIS Anonymous Forum API
"""
import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Health check: {response.status_code} - {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Health check failed: {e}")
        return False

def test_forum_endpoints():
    """Test forum endpoints"""
    print("\n=== Testing Forum Endpoints ===")
    
    # Test categories endpoint
    try:
        response = requests.get(f"{BASE_URL}/api/v1/forum/categories")
        print(f"Categories: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"Categories test failed: {e}")
    
    # Test threads endpoint
    try:
        response = requests.get(f"{BASE_URL}/api/v1/forum/threads")
        print(f"Threads: {response.status_code} - {response.json()}")
    except Exception as e:
        print(f"Threads test failed: {e}")

def main():
    print("Testing XSIS Anonymous Forum API...")
    
    # Wait for API to be ready
    print("Waiting for API to be ready...")
    for i in range(30):  # Wait up to 30 seconds
        if test_health():
            print("API is ready!")
            break
        time.sleep(1)
        print(f"Waiting... ({i+1}/30)")
    else:
        print("API failed to start within 30 seconds")
        return
    
    # Test forum endpoints
    test_forum_endpoints()
    
    print("\nForum API testing completed!")

if __name__ == "__main__":
    main()