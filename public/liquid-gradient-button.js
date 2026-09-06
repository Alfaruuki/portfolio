/**
 * Liquid Gradient Button Component
 * Vanilla JavaScript implementation of animated liquid gradient button
 */

class LiquidGradientButton {
    constructor(selector = '#contact-btn') {
        this.button = document.querySelector(selector);
        if (!this.button) {
            console.error('Button not found:', selector);
            return;
        }

        this.isHovered = false;
        this.animationFrameId = null;
        this.gradientRotation = 0;
        this.colors = {
            color1: '#FFFFFF',
            color2: '#1E10C5',
            color3: '#9089E2',
            color4: '#FCFCFE',
            color5: '#F9F9FD',
            color6: '#B2B8E7',
            color7: '#0E2DCB',
            color8: '#0017E9',
            color9: '#4743EF',
            color10: '#7D7BF4',
            color11: '#0B06FC',
            color12: '#C5C1EA',
            color13: '#1403DE',
            color14: '#B6BAF6',
            color15: '#C1BEEB',
            color16: '#290ECB',
            color17: '#3F4CC0',
        };

        this.init();
    }

    init() {
        // Update button styling
        this.button.classList.remove('btn-secondary');
        this.button.classList.add('liquid-gradient-button');
        this.button.style.position = 'relative';
        this.button.style.overflow = 'hidden';

        // Create SVG canvas for gradient
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 70;
        canvas.className = 'liquid-gradient-canvas';
        canvas.style.position = 'absolute';
        canvas.style.top = '50%';
        canvas.style.left = '50%';
        canvas.style.transform = 'translate(-50%, -50%)';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '0';

        this.button.insertBefore(canvas, this.button.firstChild);
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Store button text
        const buttonText = this.button.textContent || 'Get in Touch';
        this.button.textContent = '';

        // Create wrapper for content
        const contentWrapper = document.createElement('span');
        contentWrapper.className = 'liquid-button-content';
        contentWrapper.style.position = 'relative';
        contentWrapper.style.zIndex = '1';
        contentWrapper.textContent = buttonText;
        this.button.appendChild(contentWrapper);

        // Event listeners
        this.button.addEventListener('mouseenter', () => this.onHover());
        this.button.addEventListener('mouseleave', () => this.onLeave());

        // Start animation
        this.animate();
    }

    onHover = () => {
        this.isHovered = true;
    }

    onLeave = () => {
        this.isHovered = false;
    }

    animate = () => {
        const speed = this.isHovered ? 0.02 : 0.008;
        this.gradientRotation += speed;

        this.drawLiquidGradient();
        this.animationFrameId = requestAnimationFrame(this.animate);
    }

    drawLiquidGradient() {
        const { width, height } = this.canvas;
        this.ctx.clearRect(0, 0, width, height);

        // Create multiple animated gradient layers
        for (let i = 0; i < 5; i++) {
            const angle = this.gradientRotation + (i * Math.PI / 2.5);
            const x1 = width / 2 + Math.cos(angle) * width * 0.6;
            const y1 = height / 2 + Math.sin(angle) * height * 0.6;
            const x2 = width / 2 - Math.cos(angle) * width * 0.6;
            const y2 = height / 2 - Math.sin(angle) * height * 0.6;

            const gradient = this.ctx.createLinearGradient(x1, y1, x2, y2);

            // Add color stops
            const colorArray = Object.values(this.colors);
            const stops = [0, 0.25, 0.5, 0.75, 1];
            stops.forEach((stop, index) => {
                const colorIndex = Math.floor((this.gradientRotation * 10 + index * 3) % colorArray.length);
                gradient.addColorStop(stop, colorArray[colorIndex]);
            });

            // Apply gradient with blend mode
            this.ctx.globalCompositeOperation = i === 0 ? 'source-over' : 'lighter';
            this.ctx.globalAlpha = 0.6 + (Math.sin(this.gradientRotation + i) * 0.2);

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(0, 0, width, height);
        }

        this.ctx.globalAlpha = 1;
        this.ctx.globalCompositeOperation = 'source-over';
    }

    dispose() {
        cancelAnimationFrame(this.animationFrameId);
        this.button.removeEventListener('mouseenter', this.onHover);
        this.button.removeEventListener('mouseleave', this.onLeave);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new LiquidGradientButton('#contact-btn');
});
