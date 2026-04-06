/**
 * Elegant Shape Background Component
 * Vanilla JavaScript implementation of animated geometric shapes
 */

class ShapeBackgroundAnimation {
    constructor(options = {}) {
        this.containerId = options.containerId || 'projects';
        this.container = document.getElementById(this.containerId);
        
        if (!this.container) {
            console.error('Container not found:', this.containerId);
            return;
        }

        this.shapes = options.shapes || [
            {
                delay: 0.3,
                width: 600,
                height: 140,
                rotate: 12,
                gradient: 'from-indigo-500',
                className: 'left-[-10%] top-[15%]',
                animDelay: '0s'
            },
            {
                delay: 0.5,
                width: 500,
                height: 120,
                rotate: -15,
                gradient: 'from-rose-500',
                className: 'right-[-5%] top-[70%]',
                animDelay: '2s'
            },
            {
                delay: 0.4,
                width: 300,
                height: 80,
                rotate: -8,
                gradient: 'from-violet-500',
                className: 'left-[5%] bottom-[5%]',
                animDelay: '4s'
            },
            {
                delay: 0.6,
                width: 200,
                height: 60,
                rotate: 20,
                gradient: 'from-amber-500',
                className: 'right-[15%] top-[10%]',
                animDelay: '1s'
            },
            {
                delay: 0.7,
                width: 150,
                height: 40,
                rotate: -25,
                gradient: 'from-cyan-500',
                className: 'left-[20%] top-[5%]',
                animDelay: '3s'
            }
        ];

        this.init();
    }

    init() {
        // Create background container
        const bgContainer = document.createElement('div');
        bgContainer.className = 'shape-background-container';
        bgContainer.innerHTML = `
            <div class="shape-gradient-overlay"></div>
            <div class="shape-animated-container"></div>
            <div class="shape-fade-overlay"></div>
        `;

        this.container.insertBefore(bgContainer, this.container.firstChild);
        
        const animContainer = this.container.querySelector('.shape-animated-container');
        
        // Create shapes
        this.shapes.forEach((shapeConfig, index) => {
            const shape = this.createShape(shapeConfig, index);
            animContainer.appendChild(shape);
        });
    }

    createShape(config, index) {
        const shapeDiv = document.createElement('div');
        shapeDiv.className = `elegant-shape ${config.className}`;
        shapeDiv.style.setProperty('--shape-delay', `${config.delay}s`);
        shapeDiv.style.setProperty('--float-delay', config.animDelay);
        shapeDiv.style.setProperty('--rotate', `${config.rotate}deg`);

        const innerDiv = document.createElement('div');
        innerDiv.className = 'shape-inner';
        innerDiv.style.setProperty('--width', `${config.width}px`);
        innerDiv.style.setProperty('--height', `${config.height}px`);

        const gradientDiv = document.createElement('div');
        gradientDiv.className = `shape-gradient ${config.gradient}`;

        innerDiv.appendChild(gradientDiv);
        shapeDiv.appendChild(innerDiv);

        return shapeDiv;
    }

    updateRotation(angle) {
        const shapes = this.container.querySelectorAll('.elegant-shape');
        shapes.forEach((shape, index) => {
            shape.style.transform = `rotate(${angle + (index * 15)}deg)`;
        });
    }

    dispose() {
        const bgContainer = this.container.querySelector('.shape-background-container');
        if (bgContainer) {
            bgContainer.remove();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ShapeBackgroundAnimation({
        containerId: 'projects'
    });
});

// Export for use
window.ShapeBackgroundAnimation = ShapeBackgroundAnimation;
