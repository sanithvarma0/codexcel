"""
Quick test script to verify Judge0 API configuration
Run this to check if your API key is working: python test_judge0.py
"""

import requests
from config import Config

def test_judge0_connection():
    print("=" * 60)
    print("Testing Judge0 API Configuration")
    print("=" * 60)
    
    # Check API key
    api_key = Config.JUDGE0_API_KEY
    print(f"\n1. API Key Status:")
    if api_key == 'your-rapidapi-key-here':
        print("   ❌ API key NOT configured (using default)")
        print("   ℹ️  App will use LOCAL execution instead")
        return
    else:
        print(f"   ✓ API Key found: {api_key[:10]}...{api_key[-5:]}")
    
    # Test API connection
    print(f"\n2. Testing API Connection:")
    print(f"   URL: {Config.JUDGE0_API_URL}")
    
    url = f"{Config.JUDGE0_API_URL}/submissions"
    headers = {
        'content-type': 'application/json',
        'X-RapidAPI-Key': api_key,
        'X-RapidAPI-Host': Config.JUDGE0_API_HOST
    }
    
    payload = {
        "language_id": 71,
        "source_code": "print('Hello from Judge0!')",
        "stdin": ""
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 201:
            print("   ✓ API connection successful!")
            token = response.json()['token']
            print(f"   ✓ Submission token: {token}")
            
            # Get result
            print("\n3. Testing execution result:")
            import time
            time.sleep(2)
            
            result_url = f"{Config.JUDGE0_API_URL}/submissions/{token}"
            result_response = requests.get(result_url, headers=headers)
            result = result_response.json()
            
            print(f"   Status: {result['status']['description']}")
            if result.get('stdout'):
                print(f"   Output: {result['stdout'].strip()}")
                print("\n✅ Judge0 API is working perfectly!")
            else:
                print(f"   Full response: {result}")
        
        elif response.status_code == 401:
            print("   ❌ Authentication failed - Invalid API key")
            print("   Please check your RapidAPI key in .env file")
        
        elif response.status_code == 403:
            print("   ❌ Forbidden - API subscription issue")
            print("   Please check your RapidAPI subscription")
        
        elif response.status_code == 429:
            print("   ❌ Rate limit exceeded")
            print("   You've used all your free requests")
        
        else:
            print(f"   ❌ Unexpected error: {response.text}")
    
    except Exception as e:
        print(f"   ❌ Connection error: {str(e)}")
        print("\n   Possible issues:")
        print("   - No internet connection")
        print("   - Firewall blocking the request")
        print("   - Invalid API endpoint")
    
    print("\n" + "=" * 60)
    print("ℹ️  If Judge0 fails, the app will automatically use")
    print("   LOCAL Python execution (runs on your computer)")
    print("=" * 60 + "\n")


if __name__ == '__main__':
    test_judge0_connection()
