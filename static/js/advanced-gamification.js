/**
 * CodeXcel Advanced Gamification System
 * Avatar Companion, Themes, and Loot Box System
 */

const AdvancedGamification = {
    avatar: null,
    currentTheme: 'default',
    availableThemes: [],
    
    // Initialize all systems
    init() {
        this.initAvatar();
        this.initThemes();
        this.initLootBox();
        this.loadUserPreferences();
    },

    // ========== AVATAR COMPANION SYSTEM ========== //
    
    initAvatar() {
        // Create avatar if not exists
        if (!document.getElementById('avatar-companion')) {
            const avatar = document.createElement('div');
            avatar.id = 'avatar-companion';
            avatar.className = 'avatar-companion';
            avatar.innerHTML = `
                <div class="avatar-character">
                    <div class="avatar-body">
                        <div class="avatar-face">😊</div>
                        <div class="avatar-expression"></div>
                    </div>
                    <div class="avatar-halo"></div>
                    <div class="avatar-level-badge">1</div>
                </div>
                <div class="avatar-speech-bubble"></div>
            `;
            document.body.appendChild(avatar);
            this.avatar = avatar;
            
            // Click interaction
            avatar.addEventListener('click', () => this.avatarInteract());
        } else {
            this.avatar = document.getElementById('avatar-companion');
        }
    },

    // Avatar reactions
    avatarReact(emotion, message = null, duration = 3000) {
        if (!this.avatar) return;
        
        // Remove previous emotions
        this.avatar.className = 'avatar-companion';
        
        // Add new emotion
        this.avatar.classList.add(emotion);
        
        // Update face
        const face = this.avatar.querySelector('.avatar-face');
        const emotions = {
            'happy': '😊',
            'excited': '🎉',
            'sad': '😢',
            'thinking': '🤔',
            'celebrating': '🥳',
            'achievement': '⭐'
        };
        face.textContent = emotions[emotion] || '😊';
        
        // Show message if provided
        if (message) {
            this.avatarSpeak(message, duration);
        }
        
        // Create particles for celebration
        if (emotion === 'excited' || emotion === 'celebrating' || emotion === 'achievement') {
            this.createAvatarParticles(20);
        }
        
        // Reset after duration
        setTimeout(() => {
            this.avatar.className = 'avatar-companion';
            face.textContent = '😊';
        }, duration);
    },

    avatarSpeak(message, duration = 3000) {
        const bubble = this.avatar.querySelector('.avatar-speech-bubble');
        bubble.textContent = message;
        bubble.classList.add('show');
        
        setTimeout(() => {
            bubble.classList.remove('show');
        }, duration);
    },

    avatarInteract() {
        const messages = [
            "Keep coding! You're doing great! 💪",
            "Ready for the next challenge? 🚀",
            "You're on fire today! 🔥",
            "Level up your skills! 📈",
            "Believe in yourself! ⭐"
        ];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        this.avatarReact('happy', randomMessage);
    },

    updateAvatarLevel(level) {
        const badge = this.avatar.querySelector('.avatar-level-badge');
        if (badge) {
            badge.textContent = level;
            badge.style.animation = 'none';
            setTimeout(() => {
                badge.style.animation = 'avatarBadgePulse 2s ease-in-out infinite';
            }, 10);
        }
    },

    createAvatarParticles(count = 20) {
        const avatarBody = this.avatar.querySelector('.avatar-body');
        const rect = avatarBody.getBoundingClientRect();
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'avatar-particle';
            particle.style.background = `hsl(${Math.random() * 360}, 70%, 60%)`;
            particle.style.left = '50%';
            particle.style.top = '50%';
            particle.style.setProperty('--tx', `${(Math.random() - 0.5) * 100}px`);
            particle.style.setProperty('--ty', `${(Math.random() - 0.5) * 100}px`);
            
            avatarBody.appendChild(particle);
            
            setTimeout(() => particle.remove(), 1500);
        }
    },

    changeAvatarStyle(style) {
        this.avatar.className = `avatar-companion style-${style}`;
        this.saveUserPreference('avatarStyle', style);
    },

    // ========== THEME SYSTEM ========== //
    
    initThemes() {
        this.availableThemes = [
            { id: 'default', name: 'Default', unlockLevel: 0, unlocked: true },
            { id: 'dark-neon', name: 'Dark Neon', unlockLevel: 3, unlocked: false },
            { id: 'retro-terminal', name: 'Retro Terminal', unlockLevel: 5, unlocked: false },
            { id: 'cyber-grid', name: 'Cyber Grid', unlockLevel: 7, unlocked: false },
            { id: 'sunset', name: 'Sunset Gradient', unlockLevel: 10, unlocked: false },
            { id: 'ocean', name: 'Ocean Depths', unlockLevel: 12, unlocked: false },
            { id: 'forest', name: 'Forest Night', unlockLevel: 15, unlocked: false }
        ];
        
        // Load unlocked themes from server/storage
        this.loadUnlockedThemes();
    },

    loadUnlockedThemes() {
        const unlockedThemes = JSON.parse(localStorage.getItem('unlockedThemes') || '[]');
        this.availableThemes.forEach(theme => {
            if (unlockedThemes.includes(theme.id)) {
                theme.unlocked = true;
            }
        });
    },

    applyTheme(themeId) {
        // Add transition class
        document.body.classList.add('theme-transition');
        
        // Remove all theme classes
        document.body.className = document.body.className
            .split(' ')
            .filter(c => !c.startsWith('theme-'))
            .join(' ');
        
        // Apply new theme
        if (themeId !== 'default') {
            document.body.classList.add(`theme-${themeId}`);
        }
        
        this.currentTheme = themeId;
        this.saveUserPreference('theme', themeId);
        
        // Remove transition class
        setTimeout(() => {
            document.body.classList.remove('theme-transition');
        }, 500);
        
        // Avatar reacts
        this.avatarReact('happy', 'Love the new look! ✨');
    },

    unlockTheme(themeId) {
        const theme = this.availableThemes.find(t => t.id === themeId);
        if (!theme) return;
        
        theme.unlocked = true;
        
        // Save to storage
        const unlockedThemes = JSON.parse(localStorage.getItem('unlockedThemes') || '[]');
        if (!unlockedThemes.includes(themeId)) {
            unlockedThemes.push(themeId);
            localStorage.setItem('unlockedThemes', JSON.stringify(unlockedThemes));
        }
        
        // Show unlock animation
        this.showThemeUnlock(theme);
        
        // Update backend
        this.saveThemeToServer(themeId);
    },

    showThemeUnlock(theme) {
        const modal = document.createElement('div');
        modal.className = 'theme-unlock-modal';
        modal.style.display = 'flex';
        
        // Generate theme preview colors
        const previewColors = this.getThemePreviewColors(theme.id);
        
        modal.innerHTML = `
            <div class="theme-unlock-content">
                <h1 style="font-size: 3rem; margin-bottom: 2rem;">🎨 New Theme Unlocked!</h1>
                <div class="theme-preview" style="background: ${previewColors}"></div>
                <h2 style="font-size: 2.5rem; margin-top: 1rem;">${theme.name}</h2>
                <p style="font-size: 1.2rem; margin-top: 1rem;">
                    Unlocked at Level ${theme.unlockLevel}
                </p>
                <button class="btn btn-primary btn-lg mt-4" onclick="this.closest('.theme-unlock-modal').remove()">
                    Awesome! ✨
                </button>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Avatar reacts
        this.avatarReact('excited', 'New theme unlocked! 🎨');
        
        // Confetti
        if (window.Gamification) {
            Gamification.createConfetti(50);
        }
    },

    getThemePreviewColors(themeId) {
        const previews = {
            'default': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'dark-neon': 'linear-gradient(135deg, #0a0a0a 0%, #00ffff 100%)',
            'retro-terminal': 'linear-gradient(135deg, #000000 0%, #00ff00 100%)',
            'cyber-grid': 'linear-gradient(135deg, #0f0f23 0%, #00d4ff 100%)',
            'sunset': 'linear-gradient(135deg, #1d3557 0%, #e63946 100%)',
            'ocean': 'linear-gradient(135deg, #03045e 0%, #0077b6 100%)',
            'forest': 'linear-gradient(135deg, #1b4332 0%, #52b788 100%)'
        };
        return previews[themeId] || previews['default'];
    },

    // ========== LOOT BOX SYSTEM ========== //
    
    initLootBox() {
        this.lootBoxItems = [
            // XP Boosters
            { id: 'xp_10', name: '+10 XP Bonus', type: 'xp', value: 10, rarity: 'common', icon: '⚡' },
            { id: 'xp_25', name: '+25 XP Bonus', type: 'xp', value: 25, rarity: 'uncommon', icon: '⚡⚡' },
            { id: 'xp_50', name: '+50 XP Bonus', type: 'xp', value: 50, rarity: 'rare', icon: '⚡⚡⚡' },
            
            // Avatar Styles
            { id: 'avatar_robot', name: 'Robot Avatar', type: 'avatar', value: 'robot', rarity: 'uncommon', icon: '🤖' },
            { id: 'avatar_cat', name: 'Cat Avatar', type: 'avatar', value: 'cat', rarity: 'uncommon', icon: '🐱' },
            { id: 'avatar_ghost', name: 'Ghost Avatar', type: 'avatar', value: 'ghost', rarity: 'rare', icon: '👻' },
            { id: 'avatar_wizard', name: 'Wizard Avatar', type: 'avatar', value: 'wizard', rarity: 'rare', icon: '🧙' },
            { id: 'avatar_alien', name: 'Alien Avatar', type: 'avatar', value: 'alien', rarity: 'epic', icon: '👽' },
            
            // Themes
            { id: 'theme_neon', name: 'Dark Neon Theme', type: 'theme', value: 'dark-neon', rarity: 'rare', icon: '🎨' },
            { id: 'theme_retro', name: 'Retro Terminal', type: 'theme', value: 'retro-terminal', rarity: 'rare', icon: '💻' },
            { id: 'theme_cyber', name: 'Cyber Grid', type: 'theme', value: 'cyber-grid', rarity: 'epic', icon: '🌐' },
            
            // Special Items
            { id: 'badge_special', name: 'Lucky Star Badge', type: 'badge', value: 'lucky_star', rarity: 'epic', icon: '⭐' },
            { id: 'title_master', name: 'Code Master Title', type: 'title', value: 'master', rarity: 'legendary', icon: '👑' }
        ];
    },

    openLootBox() {
        // Show opening animation
        this.showLootBoxOpening();
        
        // Determine rewards (1-3 items)
        const numItems = Math.random() < 0.3 ? 3 : (Math.random() < 0.6 ? 2 : 1);
        const rewards = [];
        
        for (let i = 0; i < numItems; i++) {
            const item = this.selectLootBoxItem();
            rewards.push(item);
        }
        
        // Show rewards after delay
        setTimeout(() => {
            this.showLootBoxRewards(rewards);
            this.applyLootBoxRewards(rewards);
        }, 3000);
    },

    selectLootBoxItem() {
        // Rarity chances
        const rarityRoll = Math.random();
        let rarity;
        
        if (rarityRoll < 0.50) rarity = 'common';
        else if (rarityRoll < 0.80) rarity = 'uncommon';
        else if (rarityRoll < 0.95) rarity = 'rare';
        else if (rarityRoll < 0.99) rarity = 'epic';
        else rarity = 'legendary';
        
        // Filter items by rarity
        const availableItems = this.lootBoxItems.filter(item => item.rarity === rarity);
        
        // Random selection
        return availableItems[Math.floor(Math.random() * availableItems.length)];
    },

    showLootBoxOpening() {
        const modal = document.createElement('div');
        modal.id = 'lootbox-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10001;
        `;
        
        modal.innerHTML = `
            <div style="text-align: center; animation: pulse 1s ease-in-out infinite;">
                <div style="font-size: 8rem; animation: spin 2s linear infinite;">🎁</div>
                <h2 style="color: white; font-size: 2.5rem; margin-top: 2rem;">
                    Opening Mystery Box...
                </h2>
                <div class="spinner-border text-light mt-4" style="width: 3rem; height: 3rem;"></div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Avatar reacts
        this.avatarReact('excited', "Ooh, what's inside? 🎁");
        
        // Add CSS for spin animation
        if (!document.getElementById('lootbox-styles')) {
            const style = document.createElement('style');
            style.id = 'lootbox-styles';
            style.textContent = `
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    },

    showLootBoxRewards(rewards) {
        const modal = document.getElementById('lootbox-modal');
        if (!modal) return;
        
        const rarityColors = {
            'common': '#808080',
            'uncommon': '#00ff00',
            'rare': '#0080ff',
            'epic': '#a020f0',
            'legendary': '#ffa500'
        };
        
        modal.innerHTML = `
            <div style="text-align: center; max-width: 800px;">
                <h1 style="color: white; font-size: 3rem; margin-bottom: 3rem;">
                    🎉 Rewards! 🎉
                </h1>
                <div style="display: flex; gap: 30px; justify-content: center; flex-wrap: wrap;">
                    ${rewards.map(item => `
                        <div class="loot-item" style="
                            background: linear-gradient(135deg, ${rarityColors[item.rarity]}, rgba(0,0,0,0.8));
                            padding: 30px;
                            border-radius: 20px;
                            border: 3px solid ${rarityColors[item.rarity]};
                            box-shadow: 0 0 30px ${rarityColors[item.rarity]}80;
                            min-width: 200px;
                            animation: rewardAppear 0.5s ease-out;
                        ">
                            <div style="font-size: 4rem;">${item.icon}</div>
                            <h3 style="color: white; margin-top: 1rem; font-size: 1.3rem;">
                                ${item.name}
                            </h3>
                            <p style="color: ${rarityColors[item.rarity]}; margin-top: 0.5rem; font-weight: bold; text-transform: uppercase;">
                                ${item.rarity}
                            </p>
                        </div>
                    `).join('')}
                </div>
                <button class="btn btn-primary btn-lg mt-5" onclick="document.getElementById('lootbox-modal').remove()">
                    Claim Rewards! ✨
                </button>
            </div>
        `;
        
        // Confetti
        if (window.Gamification) {
            Gamification.createConfetti(100);
        }
        
        // Add reward appear animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes rewardAppear {
                0% {
                    transform: scale(0) rotate(-180deg);
                    opacity: 0;
                }
                100% {
                    transform: scale(1) rotate(0deg);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    },

    applyLootBoxRewards(rewards) {
        rewards.forEach(item => {
            switch(item.type) {
                case 'xp':
                    // Would send to backend to add XP
                    console.log(`Adding ${item.value} XP`);
                    if (window.Gamification) {
                        Gamification.showXPGain(item.value);
                    }
                    break;
                    
                case 'avatar':
                    this.changeAvatarStyle(item.value);
                    break;
                    
                case 'theme':
                    this.unlockTheme(item.value);
                    break;
                    
                case 'badge':
                    console.log(`Unlocking badge: ${item.value}`);
                    break;
                    
                case 'title':
                    console.log(`Unlocking title: ${item.value}`);
                    break;
            }
        });
        
        // Save to backend
        this.saveLootBoxRewardsToServer(rewards);
    },

    // ========== USER PREFERENCES ========== //
    
    loadUserPreferences() {
        const theme = localStorage.getItem('userTheme') || 'default';
        const avatarStyle = localStorage.getItem('avatarStyle') || 'default';
        
        this.applyTheme(theme);
        if (avatarStyle !== 'default') {
            this.changeAvatarStyle(avatarStyle);
        }
    },

    saveUserPreference(key, value) {
        localStorage.setItem(key, value);
    },

    // ========== BACKEND INTEGRATION ========== //
    
    async saveThemeToServer(themeId) {
        try {
            await fetch('/api/unlock-theme', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ theme: themeId })
            });
        } catch (error) {
            console.error('Failed to save theme:', error);
        }
    },

    async saveLootBoxRewardsToServer(rewards) {
        try {
            await fetch('/api/lootbox-rewards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rewards })
            });
        } catch (error) {
            console.error('Failed to save rewards:', error);
        }
    },

    // ========== LEVEL UP ENHANCEMENTS ========== //
    
    enhancedLevelUp(newLevel, oldLevel) {
        // Original level up
        if (window.Gamification) {
            Gamification.showLevelUp(newLevel, oldLevel);
        }
        
        // Avatar reaction
        this.avatarReact('excited', `Level ${newLevel}! You're amazing! 🎉`, 5000);
        this.updateAvatarLevel(newLevel);
        
        // Check for theme unlocks
        this.availableThemes.forEach(theme => {
            if (theme.unlockLevel === newLevel && !theme.unlocked) {
                setTimeout(() => {
                    this.unlockTheme(theme.id);
                }, 6000);
            }
        });
        
        // Award loot box every 5 levels
        if (newLevel % 5 === 0) {
            setTimeout(() => {
                this.awardLootBox('Level Milestone');
            }, 8000);
        }
    },

    awardLootBox(reason) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            padding: 40px;
            border-radius: 20px;
            text-align: center;
            z-index: 10000;
            border: 3px solid #FFD700;
            box-shadow: 0 0 40px rgba(255, 215, 0, 0.5);
        `;
        
        modal.innerHTML = `
            <h2 style="color: white; font-size: 2rem; margin-bottom: 1rem;">
                🎁 Mystery Box Earned! 🎁
            </h2>
            <p style="color: #FFD700; font-size: 1.2rem; margin-bottom: 2rem;">
                ${reason}
            </p>
            <button class="btn btn-primary btn-lg" onclick="AdvancedGamification.openLootBox(); this.closest('div').remove();">
                Open Box! ✨
            </button>
        `;
        
        document.body.appendChild(modal);
        
        this.avatarReact('celebrating', 'Mystery box! Open it! 🎁');
    }
};

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AdvancedGamification.init());
} else {
    AdvancedGamification.init();
}

// Export for global use
window.AdvancedGamification = AdvancedGamification;
