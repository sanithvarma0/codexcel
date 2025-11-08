/**
 * CodeXcel Gamification JavaScript Library
 * Handles all animations, effects, and interactive gamification elements
 */

const Gamification = {
    // Initialize gamification effects
    init() {
        this.createParticlesContainer();
        this.setupEventListeners();
    },

    // Create container for particles
    createParticlesContainer() {
        if (!document.getElementById('particles-container')) {
            const container = document.createElement('div');
            container.id = 'particles-container';
            container.className = 'particles-container';
            document.body.appendChild(container);
        }
    },

    // Level Up Animation
    showLevelUp(newLevel, oldLevel = null) {
        // Remove existing modal if any
        const existingModal = document.getElementById('level-up-modal');
        if (existingModal) {
            existingModal.remove();
        }

        // Create level up modal
        const modal = document.createElement('div');
        modal.id = 'level-up-modal';
        modal.className = 'level-up-modal';
        modal.style.display = 'flex';
        
        modal.innerHTML = `
            <div class="level-up-content">
                <div class="level-up-title">🎉 LEVEL UP! 🎉</div>
                <div class="level-up-number">${newLevel}</div>
                <div class="level-up-subtitle">You've reached Level ${newLevel}!</div>
                ${oldLevel ? `<p style="margin-top: 2rem; font-size: 1.2rem; opacity: 0.8;">From Level ${oldLevel}</p>` : ''}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Play sound effect if available
        this.playSound('levelup');
        
        // Create particle burst
        this.createParticleBurst(50);
        
        // Create confetti
        this.createConfetti(100);
        
        // Auto close after 4 seconds
        setTimeout(() => {
            modal.style.animation = 'fadeOut 0.5s ease-out';
            setTimeout(() => modal.remove(), 500);
        }, 4000);
        
        // Close on click
        modal.addEventListener('click', () => {
            modal.style.animation = 'fadeOut 0.5s ease-out';
            setTimeout(() => modal.remove(), 500);
        });
    },

    // XP Gain Animation
    showXPGain(amount, sourceElement = null) {
        const notification = document.createElement('div');
        notification.className = 'xp-gain-notification';
        notification.innerHTML = `+${amount} XP! ⚡`;
        
        if (sourceElement) {
            const rect = sourceElement.getBoundingClientRect();
            notification.style.top = `${rect.top}px`;
            notification.style.left = `${rect.left + rect.width / 2}px`;
        }
        
        document.body.appendChild(notification);
        
        // Play sound
        this.playSound('xpgain');
        
        // Create small particle burst
        this.createParticleBurst(20, '#28a745');
        
        // Remove after animation
        setTimeout(() => notification.remove(), 2000);
    },

    // Badge Unlock Animation
    showBadgeUnlock(badgeName, badgeIcon = '🏆') {
        const modal = document.createElement('div');
        modal.className = 'badge-unlock-modal';
        modal.style.display = 'flex';
        
        modal.innerHTML = `
            <div class="badge-unlock-content">
                <div class="badge-icon">${badgeIcon}</div>
                <div class="badge-title">Achievement Unlocked!</div>
                <div style="font-size: 1.8rem; margin-top: 1rem;">${badgeName}</div>
                <p style="margin-top: 2rem; opacity: 0.8;">Click anywhere to continue</p>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Play sound
        this.playSound('achievement');
        
        // Create golden particles
        this.createParticleBurst(30, '#FFD700');
        
        // Close on click
        modal.addEventListener('click', () => {
            modal.style.animation = 'fadeOut 0.5s ease-out';
            setTimeout(() => modal.remove(), 500);
        });
    },

    // Create Particle Burst
    createParticleBurst(count = 30, color = '#FFD700') {
        const container = document.getElementById('particles-container');
        if (!container) return;
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.background = color;
            particle.style.left = `${50 + Math.random() * 10 - 5}%`;
            particle.style.top = `${50 + Math.random() * 10 - 5}%`;
            particle.style.animationDelay = `${Math.random() * 0.5}s`;
            particle.style.animationDuration = `${1.5 + Math.random()}s`;
            
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 3000);
        }
    },

    // Create Confetti Effect
    createConfetti(count = 100) {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#FFD700'];
        
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.top = `-20px`;
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = `${Math.random() * 10 + 5}px`;
            confetti.style.height = `${Math.random() * 20 + 10}px`;
            confetti.style.animationDelay = `${Math.random() * 2}s`;
            confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
            
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 5000);
        }
    },

    // Challenge Complete Burst
    showChallengeComplete() {
        const burst = document.createElement('div');
        burst.className = 'challenge-complete-burst';
        
        // Create 16 rays in a circle
        for (let i = 0; i < 16; i++) {
            const ray = document.createElement('div');
            ray.className = 'burst-ray';
            ray.style.transform = `rotate(${i * 22.5}deg)`;
            ray.style.animationDelay = `${i * 0.05}s`;
            burst.appendChild(ray);
        }
        
        document.body.appendChild(burst);
        
        setTimeout(() => burst.remove(), 1500);
    },

    // Combo Counter
    showCombo(comboCount) {
        // Remove existing combo
        const existing = document.querySelector('.combo-counter');
        if (existing) existing.remove();
        
        const combo = document.createElement('div');
        combo.className = 'combo-counter';
        combo.innerHTML = `${comboCount}x COMBO! 🔥`;
        
        document.body.appendChild(combo);
        
        setTimeout(() => combo.remove(), 2000);
    },

    // Animate Progress Bar
    animateProgressBar(progressBarElement, targetPercentage, duration = 1000) {
        if (!progressBarElement) return;
        
        let start = parseFloat(progressBarElement.style.width) || 0;
        let startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const current = start + (targetPercentage - start) * easeOutCubic;
            
            progressBarElement.style.width = `${current}%`;
            progressBarElement.textContent = `${Math.round(current)}%`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    },

    // Animate Number Counter
    animateCounter(element, targetValue, duration = 1000, prefix = '', suffix = '') {
        if (!element) return;
        
        const startValue = parseInt(element.textContent) || 0;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(startValue + (targetValue - startValue) * easeOutCubic);
            
            element.textContent = `${prefix}${current}${suffix}`;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    },

    // Shake Element (for errors or attention)
    shakeElement(element) {
        if (!element) return;
        
        element.style.animation = 'shake 0.5s ease-in-out';
        
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    },

    // Add shake animation to CSS if not exists
    addShakeAnimation() {
        const styleSheet = document.styleSheets[0];
        const shakeKeyframes = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
                20%, 40%, 60%, 80% { transform: translateX(10px); }
            }
        `;
        styleSheet.insertRule(shakeKeyframes, styleSheet.cssRules.length);
    },

    // Star Rating Animation
    showStarRating(rating, container) {
        if (!container) return;
        
        container.innerHTML = '';
        container.className = 'star-rating';
        
        for (let i = 1; i <= 5; i++) {
            const star = document.createElement('span');
            star.className = 'star' + (i <= rating ? ' filled' : '');
            star.innerHTML = '⭐';
            star.style.animationDelay = `${i * 0.1}s`;
            container.appendChild(star);
        }
    },

    // Success Checkmark Animation
    showSuccessCheckmark(container) {
        if (!container) return;
        
        container.innerHTML = `
            <div class="success-checkmark">
                <div class="check-icon">
                    <span class="icon-line line-tip"></span>
                    <span class="icon-line line-long"></span>
                    <div class="icon-circle"></div>
                    <div class="icon-fix"></div>
                </div>
            </div>
        `;
    },

    // Play Sound Effect
    playSound(soundType) {
        // Sound effects would require audio files
        // For now, using Web Audio API to create simple beeps
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            switch(soundType) {
                case 'levelup':
                    oscillator.frequency.value = 800;
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.3);
                    break;
                case 'xpgain':
                    oscillator.frequency.value = 600;
                    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.15);
                    break;
                case 'achievement':
                    oscillator.frequency.value = 1000;
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.4);
                    break;
            }
        } catch (e) {
            // Silent fail if audio not supported
            console.log('Audio not supported');
        }
    },

    // Setup Event Listeners
    setupEventListeners() {
        // Add ripple effect to all buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn')) {
                this.createRipple(e);
            }
        });
    },

    // Button Ripple Effect
    createRipple(event) {
        const button = event.target.closest('.btn');
        if (!button) return;
        
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
        circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
        circle.classList.add('ripple');
        
        const ripple = button.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }
        
        button.appendChild(circle);
    },

    // Toast Notification
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    // Streak Counter Animation
    updateStreak(days) {
        const streakElement = document.getElementById('streak-counter');
        if (!streakElement) return;
        
        streakElement.innerHTML = `<span class="streak-flame">🔥</span> ${days} Day Streak!`;
        streakElement.style.animation = 'pulse 0.5s ease-in-out';
        
        setTimeout(() => {
            streakElement.style.animation = '';
        }, 500);
    },

    // Create Floating XP Numbers
    createFloatingNumber(value, x, y, color = '#28a745') {
        const floater = document.createElement('div');
        floater.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            font-size: 1.5rem;
            font-weight: bold;
            color: ${color};
            pointer-events: none;
            z-index: 9999;
            animation: floatUp 1.5s ease-out forwards;
        `;
        floater.textContent = `+${value}`;
        
        document.body.appendChild(floater);
        
        setTimeout(() => floater.remove(), 1500);
    }
};

// CSS for additional animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes floatUp {
        0% {
            transform: translateY(0);
            opacity: 1;
        }
        100% {
            transform: translateY(-100px);
            opacity: 0;
        }
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Gamification.init());
} else {
    Gamification.init();
}

// Export for use in other scripts
window.Gamification = Gamification;
