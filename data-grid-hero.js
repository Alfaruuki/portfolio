/**
 * Data Grid Hero Component - Vanilla JavaScript
 * A generative hero component with animated grid background
 */

class DataGridHero {
    constructor(options = {}) {
        this.rows = options.rows || 25;
        this.cols = options.cols || 35;
        this.spacing = options.spacing || 4;
        this.duration = options.duration || 5.0;
        this.color = options.color || '#4A2375'; // Dark purple default
        this.animationType = options.animationType || 'pulse'; // pulse, wave, random
        this.pulseEffect = options.pulseEffect !== false;
        this.mouseGlow = options.mouseGlow !== false;
        this.opacityMin = options.opacityMin || 0.05;
        this.opacityMax = options.opacityMax || 0.6;
        this.background = options.background || '#000000';
        this.containerSelector = options.containerSelector || '#grid-container';
        
        this.container = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
    }
    
    init() {
        this.container = document.querySelector(this.containerSelector);
        if (!this.container) {
            console.error('Grid container not found:', this.containerSelector);
            return;
        }
        
        this.container.style.background = this.background;
        this.buildGrid();
        
        if (this.mouseGlow) {
            this.setupMouseGlow();
        }
    }
    
    buildGrid() {
        // Clear existing grid
        this.container.innerHTML = '';
        
        // Setup grid layout
        this.container.style.display = 'grid';
        this.container.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        this.container.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;
        this.container.style.gap = `${this.spacing}px`;
        this.container.style.setProperty('--mouse-glow-opacity', this.mouseGlow ? 1 : 0);
        
        const total = this.rows * this.cols;
        const centerRow = Math.floor(this.rows / 2);
        const centerCol = Math.floor(this.cols / 2);
        
        for (let i = 0; i < total; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.style.backgroundColor = this.color;
            cell.style.setProperty('--opacity-min', this.opacityMin);
            cell.style.setProperty('--opacity-max', this.opacityMax);
            cell.style.width = '100%';
            cell.style.height = '100%';
            cell.style.borderRadius = '4px';
            
            if (this.pulseEffect) {
                let delay;
                const r = Math.floor(i / this.cols);
                const c = i % this.cols;
                
                if (this.animationType === 'wave') {
                    delay = (r + c) * 0.1;
                } else if (this.animationType === 'random') {
                    delay = Math.random() * this.duration;
                } else {
                    // Pulse from center
                    const dr = Math.abs(r - centerRow);
                    const dc = Math.abs(c - centerCol);
                    delay = Math.sqrt(dr * dr + dc * dc) * 0.2;
                }
                
                cell.style.animation = `cell-pulse ${this.duration}s infinite alternate`;
                cell.style.animationDelay = `${delay.toFixed(3)}s`;
            }
            
            this.container.appendChild(cell);
        }
    }
    
    setupMouseGlow() {
        window.addEventListener('mousemove', (e) => {
            if (!this.container) return;
            
            const rect = this.container.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
            
            this.container.style.setProperty('--mouse-x', `${this.mouseX}px`);
            this.container.style.setProperty('--mouse-y', `${this.mouseY}px`);
        });
    }
    
    updateConfig(newConfig) {
        Object.assign(this, newConfig);
        this.buildGrid();
    }
    
    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Initialize grid hero on page load
function initDataGridHero(options = {}) {
    const defaultOptions = {
        rows: 20,
        cols: 30,
        spacing: 4,
        duration: 5.0,
        color: '#4A2375', // Dark purple
        animationType: 'pulse',
        pulseEffect: true,
        mouseGlow: true,
        opacityMin: 0.05,
        opacityMax: 0.6,
        background: '#000000',
        containerSelector: '#grid-container'
    };
    
    const config = { ...defaultOptions, ...options };
    return new DataGridHero(config);
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DataGridHero, initDataGridHero };
}
