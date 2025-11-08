from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from bson.objectid import ObjectId
from functools import wraps
import requests
import time
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

# MongoDB connection
client = MongoClient(app.config['MONGO_URI'])
db = client.codexcel

# Collections
users_collection = db.users
modules_collection = db.modules
challenges_collection = db.challenges
submissions_collection = db.submissions


# Decorators
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            flash('Please login to access this page.', 'warning')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function


def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            flash('Please login to access this page.', 'warning')
            return redirect(url_for('login'))
        user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
        if not user or user.get('role') != 'admin':
            flash('Admin access required.', 'danger')
            return redirect(url_for('dashboard'))
        return f(*args, **kwargs)
    return decorated_function


# Helper functions
def calculate_level(xp):
    return xp // 500 + 1


def award_badge(user_id, badge_name):
    user = users_collection.find_one({'_id': ObjectId(user_id)})
    if user and badge_name not in user.get('badges', []):
        users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$push': {'badges': badge_name}}
        )


def execute_code_local(code):
    """Local Python execution fallback (for testing without Judge0)"""
    import subprocess
    import sys
    
    try:
        result = subprocess.run(
            [sys.executable, '-c', code],
            capture_output=True,
            text=True,
            timeout=5
        )
        
        return {
            'stdout': result.stdout if result.stdout else '',
            'stderr': result.stderr if result.stderr else '',
            'status': 'Accepted' if result.returncode == 0 else 'Runtime Error',
            'time': 0,
            'memory': 0
        }
    except subprocess.TimeoutExpired:
        return {
            'error': 'Execution timeout (5s limit)', 
            'status': 'timeout',
            'stdout': '',
            'stderr': 'Time limit exceeded (5 seconds)'
        }
    except Exception as e:
        return {
            'error': f'Execution error: {str(e)}', 
            'status': 'error',
            'stdout': '',
            'stderr': str(e)
        }


def execute_code_judge0(code, language_id=71):
    """Execute code using Judge0 API"""
    
    # Check if Judge0 API key is configured
    if app.config['JUDGE0_API_KEY'] == 'your-rapidapi-key-here':
        print("WARNING: Judge0 API key not configured, using local execution")
        return execute_code_local(code)
    
    url = f"{app.config['JUDGE0_API_URL']}/submissions"
    headers = {
        'content-type': 'application/json',
        'X-RapidAPI-Key': app.config['JUDGE0_API_KEY'],
        'X-RapidAPI-Host': app.config['JUDGE0_API_HOST']
    }
    
    payload = {
        "language_id": language_id,
        "source_code": code,
        "stdin": ""
    }
    
    try:
        # Create submission
        response = requests.post(url, json=payload, headers=headers)
        
        # Better error handling
        if response.status_code != 201:
            error_msg = f"Judge0 API Error (Status {response.status_code})"
            try:
                error_detail = response.json()
                error_msg += f": {error_detail}"
            except:
                error_msg += f": {response.text}"
            
            print(f"Judge0 Error: {error_msg}")
            print("Falling back to local execution...")
            return execute_code_local(code)
        
        token = response.json()['token']
        
        # Poll for result
        result_url = f"{app.config['JUDGE0_API_URL']}/submissions/{token}"
        max_attempts = 10
        
        for _ in range(max_attempts):
            time.sleep(1)
            result_response = requests.get(result_url, headers=headers)
            result = result_response.json()
            
            if result['status']['id'] > 2:  # Processing complete
                return {
                    'stdout': result.get('stdout', '') or '',
                    'stderr': result.get('stderr', '') or '',
                    'status': result['status']['description'],
                    'time': result.get('time', 0),
                    'memory': result.get('memory', 0)
                }
        
        return {
            'error': 'Execution timeout', 
            'status': 'timeout',
            'stdout': '',
            'stderr': 'Judge0 processing timeout'
        }
    
    except Exception as e:
        print(f"Judge0 Exception: {str(e)}")
        print("Falling back to local execution...")
        return execute_code_local(code)


# Routes
@app.route('/')
def index():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('index.html')


@app.route('/register', methods=['GET', 'POST'])
def register():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        
        # Validation
        if not username or not email or not password:
            flash('All fields are required.', 'danger')
            return redirect(url_for('register'))
        
        # Check if user exists
        if users_collection.find_one({'email': email}):
            flash('Email already registered.', 'danger')
            return redirect(url_for('register'))
        
        if users_collection.find_one({'username': username}):
            flash('Username already taken.', 'danger')
            return redirect(url_for('register'))
        
        # Create user
        password_hash = generate_password_hash(password)
        user_data = {
            'username': username,
            'email': email,
            'password_hash': password_hash,
            'xp': 0,
            'level': 1,
            'badges': [],
            'role': 'user',
            'unlocked_themes': ['default'],
            'avatar_styles': ['default'],
            'active_theme': 'default',
            'active_avatar': 'default'
        }
        
        result = users_collection.insert_one(user_data)
        session['user_id'] = str(result.inserted_id)
        session['username'] = username
        
        flash('Registration successful! Welcome to CodeXcel!', 'success')
        return redirect(url_for('dashboard'))
    
    return render_template('register.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        email_or_username = request.form.get('email')
        password = request.form.get('password')
        
        # Try to find user by email or username
        user = users_collection.find_one({
            '$or': [
                {'email': email_or_username},
                {'username': email_or_username}
            ]
        })
        
        if user and check_password_hash(user['password_hash'], password):
            session['user_id'] = str(user['_id'])
            session['username'] = user['username']
            flash(f'Welcome back, {user["username"]}!', 'success')
            return redirect(url_for('dashboard'))
        else:
            flash('Invalid email/username or password.', 'danger')
    
    return render_template('login.html')


@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out.', 'info')
    return redirect(url_for('index'))


@app.route('/dashboard')
@login_required
def dashboard():
    user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
    
    # Calculate progress to next level
    current_xp = user['xp']
    current_level = calculate_level(current_xp)
    xp_for_current_level = (current_level - 1) * 500
    xp_for_next_level = current_level * 500
    xp_progress = current_xp - xp_for_current_level
    xp_needed = xp_for_next_level - xp_for_current_level
    progress_percentage = (xp_progress / xp_needed) * 100
    
    # Calculate user's rank
    all_users = list(users_collection.find().sort('xp', -1))
    user_rank = None
    for idx, u in enumerate(all_users, 1):
        if str(u['_id']) == session['user_id']:
            user_rank = idx
            break
    user['rank'] = user_rank
    
    # Get recent submissions
    recent_submissions = list(submissions_collection.find(
        {'user_id': ObjectId(session['user_id'])}
    ).sort('timestamp', -1).limit(5))
    
    # Get challenge titles for submissions
    for submission in recent_submissions:
        challenge = challenges_collection.find_one({'_id': submission['challenge_id']})
        submission['challenge_title'] = challenge['title'] if challenge else 'Unknown'
    
    return render_template('dashboard.html', 
                         user=user, 
                         progress_percentage=progress_percentage,
                         xp_needed=xp_needed,
                         xp_progress=xp_progress,
                         recent_submissions=recent_submissions)


@app.route('/modules')
@login_required
def modules():
    all_modules = list(modules_collection.find())
    
    # Get completion status for each module
    for module in all_modules:
        module['challenge_count'] = len(module.get('challenges', []))
        
        # Count completed challenges and track which ones
        completed = 0
        completed_challenges = []
        for challenge_id in module.get('challenges', []):
            submission = submissions_collection.find_one({
                'user_id': ObjectId(session['user_id']),
                'challenge_id': ObjectId(challenge_id),
                'result': 'success'
            })
            if submission:
                completed += 1
                completed_challenges.append(str(challenge_id))
        
        module['completed_count'] = completed
        module['completed_challenges'] = completed_challenges
    
    return render_template('modules.html', modules=all_modules)


@app.route('/challenge/<challenge_id>', methods=['GET', 'POST'])
@login_required
def challenge(challenge_id):
    challenge_data = challenges_collection.find_one({'_id': ObjectId(challenge_id)})
    
    if not challenge_data:
        flash('Challenge not found.', 'danger')
        return redirect(url_for('modules'))
    
    if request.method == 'POST':
        code = request.form.get('code', '')
        action = request.form.get('action', 'run')
        
        if not code.strip():
            return jsonify({'error': 'Code cannot be empty'}), 400
        
        # Execute code
        result = execute_code_judge0(code)
        
        # Check if result is None or invalid
        if result is None:
            return jsonify({'error': 'Code execution failed', 'stderr': 'Execution error occurred', 'stdout': ''}), 500
        
        # Check for execution errors
        if 'error' in result:
            return jsonify(result)
        
        # Handle different actions
        is_correct = False
        
        if action == 'submit':
            # Check if submission is correct
            expected_output = challenge_data.get('output', '').strip()
            actual_output = result.get('stdout', '').strip() if result.get('stdout') else ''
            is_correct = expected_output == actual_output
            
            if is_correct:
                # Check if this challenge was already completed
                previous_success = submissions_collection.find_one({
                    'user_id': ObjectId(session['user_id']),
                    'challenge_id': ObjectId(challenge_id),
                    'result': 'success'
                })
                
                # Only award XP if this is the first successful completion
                if not previous_success:
                    xp_reward = challenge_data.get('xp_reward', 50)
                    user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
                    old_level = user['level']
                    old_xp = user['xp']
                    new_xp = old_xp + xp_reward
                    new_level = calculate_level(new_xp)
                    
                    # Detect level up
                    leveled_up = new_level > old_level
                    
                    users_collection.update_one(
                        {'_id': ObjectId(session['user_id'])},
                        {'$set': {'xp': new_xp, 'level': new_level}}
                    )
                    
                    # Award badges
                    submissions_count = submissions_collection.count_documents({
                        'user_id': ObjectId(session['user_id']),
                        'result': 'success'
                    })
                    
                    new_badges = []
                    if submissions_count == 0:
                        award_badge(session['user_id'], 'First Challenge')
                        new_badges.append('First Challenge')
                    if submissions_count == 4:
                        award_badge(session['user_id'], 'Problem Solver')
                        new_badges.append('Problem Solver')
                    if new_level >= 5 and old_level < 5:
                        award_badge(session['user_id'], 'Level 5 Master')
                        new_badges.append('Level 5 Master')
                    if new_level >= 10 and old_level < 10:
                        award_badge(session['user_id'], 'Elite Coder')
                        new_badges.append('Elite Coder')
                    
                    result['success'] = True
                    result['message'] = f'Correct! +{xp_reward} XP'
                    result['xp_gained'] = xp_reward
                    result['leveled_up'] = leveled_up
                    result['new_level'] = new_level
                    result['old_level'] = old_level
                    result['new_badges'] = new_badges
                    result['total_xp'] = new_xp
                else:
                    # Already completed, no XP
                    result['success'] = True
                    result['message'] = 'Correct! (Already completed - no XP awarded)'
                    result['xp_gained'] = 0
                    result['leveled_up'] = False
                    result['new_badges'] = []
            else:
                result['success'] = False
                result['message'] = 'Incorrect output. Try again!'
            
            # Save submission only for submit action
            submission_data = {
                'user_id': ObjectId(session['user_id']),
                'challenge_id': ObjectId(challenge_id),
                'code': code,
                'result': 'success' if is_correct else 'failed',
                'timestamp': time.time()
            }
            submissions_collection.insert_one(submission_data)
        else:
            # For 'run' action, just show the output
            result['success'] = None  # No success/failure for test runs
            result['message'] = 'Code executed successfully. Check the output below.'
        
        return jsonify(result)
    
    return render_template('challenge.html', challenge=challenge_data)


@app.route('/leaderboard')
@login_required
def leaderboard():
    top_users = list(users_collection.find().sort('xp', -1).limit(50))
    
    # Add rank
    for idx, user in enumerate(top_users, 1):
        user['rank'] = idx
    
    return render_template('leaderboard.html', users=top_users)


@app.route('/profile', methods=['GET', 'POST'])
@login_required
def profile():
    user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
    
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        
        # Check if username/email is taken by another user
        existing = users_collection.find_one({
            'username': username,
            '_id': {'$ne': ObjectId(session['user_id'])}
        })
        
        if existing:
            flash('Username already taken.', 'danger')
            return redirect(url_for('profile'))
        
        users_collection.update_one(
            {'_id': ObjectId(session['user_id'])},
            {'$set': {'username': username, 'email': email}}
        )
        
        session['username'] = username
        flash('Profile updated successfully!', 'success')
        return redirect(url_for('profile'))
    
    # Get completed challenges
    completed_submissions = list(submissions_collection.find({
        'user_id': ObjectId(session['user_id']),
        'result': 'success'
    }))
    
    completed_challenges = []
    seen_ids = set()
    
    for submission in completed_submissions:
        challenge_id = submission['challenge_id']
        if challenge_id not in seen_ids:
            challenge = challenges_collection.find_one({'_id': challenge_id})
            if challenge:
                completed_challenges.append(challenge)
                seen_ids.add(challenge_id)
    
    return render_template('profile.html', 
                         user=user, 
                         completed_challenges=completed_challenges)


@app.route('/admin')
@admin_required
def admin():
    total_users = users_collection.count_documents({})
    total_challenges = challenges_collection.count_documents({})
    total_submissions = submissions_collection.count_documents({})
    
    all_users = list(users_collection.find())
    all_challenges = list(challenges_collection.find())
    
    return render_template('admin.html',
                         total_users=total_users,
                         total_challenges=total_challenges,
                         total_submissions=total_submissions,
                         users=all_users,
                         challenges=all_challenges)


@app.route('/admin/challenge/add', methods=['GET', 'POST'])
@admin_required
def admin_add_challenge():
    if request.method == 'POST':
        title = request.form.get('title')
        description = request.form.get('description')
        input_desc = request.form.get('input')
        output = request.form.get('output')
        xp_reward = int(request.form.get('xp_reward', 50))
        module_id = request.form.get('module_id')
        
        challenge_data = {
            'title': title,
            'description': description,
            'input': input_desc,
            'output': output,
            'xp_reward': xp_reward,
            'module_id': ObjectId(module_id) if module_id else None
        }
        
        result = challenges_collection.insert_one(challenge_data)
        
        # Add to module
        if module_id:
            modules_collection.update_one(
                {'_id': ObjectId(module_id)},
                {'$push': {'challenges': str(result.inserted_id)}}
            )
        
        flash('Challenge added successfully!', 'success')
        return redirect(url_for('admin'))
    
    modules_list = list(modules_collection.find())
    return render_template('admin_add_challenge.html', modules=modules_list)


@app.route('/admin/challenge/edit/<challenge_id>', methods=['GET', 'POST'])
@admin_required
def admin_edit_challenge(challenge_id):
    challenge_data = challenges_collection.find_one({'_id': ObjectId(challenge_id)})
    
    if not challenge_data:
        flash('Challenge not found.', 'danger')
        return redirect(url_for('admin'))
    
    if request.method == 'POST':
        title = request.form.get('title')
        description = request.form.get('description')
        input_desc = request.form.get('input')
        output = request.form.get('output')
        xp_reward = int(request.form.get('xp_reward', 50))
        
        challenges_collection.update_one(
            {'_id': ObjectId(challenge_id)},
            {'$set': {
                'title': title,
                'description': description,
                'input': input_desc,
                'output': output,
                'xp_reward': xp_reward
            }}
        )
        
        flash('Challenge updated successfully!', 'success')
        return redirect(url_for('admin'))
    
    return render_template('admin_edit_challenge.html', challenge=challenge_data)


@app.route('/admin/challenge/delete/<challenge_id>')
@admin_required
def admin_delete_challenge(challenge_id):
    challenges_collection.delete_one({'_id': ObjectId(challenge_id)})
    
    # Remove from modules
    modules_collection.update_many(
        {},
        {'$pull': {'challenges': challenge_id}}
    )
    
    flash('Challenge deleted successfully!', 'success')
    return redirect(url_for('admin'))


# API Routes for Advanced Gamification
@app.route('/api/unlock-theme', methods=['POST'])
@login_required
def api_unlock_theme():
    data = request.get_json()
    theme_id = data.get('theme')
    
    # Add theme to user's unlocked themes
    users_collection.update_one(
        {'_id': ObjectId(session['user_id'])},
        {'$addToSet': {'unlocked_themes': theme_id}}
    )
    
    return jsonify({'success': True})


@app.route('/api/lootbox-rewards', methods=['POST'])
@login_required
def api_lootbox_rewards():
    data = request.get_json()
    rewards = data.get('rewards', [])
    
    # Process rewards
    for reward in rewards:
        if reward['type'] == 'xp':
            # Add XP
            user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
            new_xp = user['xp'] + reward['value']
            new_level = calculate_level(new_xp)
            
            users_collection.update_one(
                {'_id': ObjectId(session['user_id'])},
                {'$set': {'xp': new_xp, 'level': new_level}}
            )
        
        elif reward['type'] == 'avatar':
            # Unlock avatar style
            users_collection.update_one(
                {'_id': ObjectId(session['user_id'])},
                {'$addToSet': {'avatar_styles': reward['value']}}
            )
        
        elif reward['type'] == 'theme':
            # Unlock theme
            users_collection.update_one(
                {'_id': ObjectId(session['user_id'])},
                {'$addToSet': {'unlocked_themes': reward['value']}}
            )
        
        elif reward['type'] == 'badge':
            # Award special badge
            award_badge(session['user_id'], reward['name'])
    
    return jsonify({'success': True})


@app.route('/api/avatar-level', methods=['GET'])
@login_required
def api_avatar_level():
    user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
    return jsonify({'level': user['level']})


@app.route('/customization')
@login_required
def customization():
    user = users_collection.find_one({'_id': ObjectId(session['user_id'])})
    
    # Available themes
    all_themes = [
        {'id': 'default', 'name': 'Default', 'unlock_level': 0},
        {'id': 'dark-neon', 'name': 'Dark Neon', 'unlock_level': 3},
        {'id': 'retro-terminal', 'name': 'Retro Terminal', 'unlock_level': 5},
        {'id': 'cyber-grid', 'name': 'Cyber Grid', 'unlock_level': 7},
        {'id': 'sunset', 'name': 'Sunset Gradient', 'unlock_level': 10},
        {'id': 'ocean', 'name': 'Ocean Depths', 'unlock_level': 12},
        {'id': 'forest', 'name': 'Forest Night', 'unlock_level': 15}
    ]
    
    # Mark unlocked themes
    unlocked_themes = user.get('unlocked_themes', ['default'])
    for theme in all_themes:
        theme['unlocked'] = theme['id'] in unlocked_themes or user['level'] >= theme['unlock_level']
    
    # Available avatars
    all_avatars = [
        {'id': 'default', 'name': 'Default', 'icon': '😊'},
        {'id': 'robot', 'name': 'Robot', 'icon': '🤖'},
        {'id': 'cat', 'name': 'Cat', 'icon': '🐱'},
        {'id': 'ghost', 'name': 'Ghost', 'icon': '👻'},
        {'id': 'wizard', 'name': 'Wizard', 'icon': '🧙'},
        {'id': 'alien', 'name': 'Alien', 'icon': '👽'}
    ]
    
    # Mark unlocked avatars
    unlocked_avatars = user.get('avatar_styles', ['default'])
    for avatar in all_avatars:
        avatar['unlocked'] = avatar['id'] in unlocked_avatars
    
    return render_template('customization.html', 
                         user=user, 
                         themes=all_themes,
                         avatars=all_avatars)


if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    debug_mode = os.environ.get('FLASK_ENV') != 'production'
    app.run(debug=debug_mode, host='0.0.0.0', port=port)
