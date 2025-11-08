import os
from pathlib import Path

# Load .env file if it exists
env_path = Path(__file__).parent / '.env'
if env_path.exists():
    with open(env_path) as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                key, value = line.split('=', 1)
                os.environ[key.strip()] = value.strip()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    MONGO_URI = os.environ.get('MONGO_URI') or 'mongodb://localhost:27017/codexcel'
    JUDGE0_API_URL = os.environ.get('JUDGE0_API_URL') or 'https://judge0-ce.p.rapidapi.com'
    JUDGE0_API_KEY = os.environ.get('JUDGE0_API_KEY') or 'your-rapidapi-key-here'
    JUDGE0_API_HOST = 'judge0-ce.p.rapidapi.com'
    PYTHON_LANGUAGE_ID = 71  # Python 3.8.1 on Judge0
