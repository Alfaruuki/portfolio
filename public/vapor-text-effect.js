/**
 * Vapor Text Effect - Vanilla JavaScript
 * A text vaporization animation effect that cycles through multiple texts
 */

class VaporTextEffect {
    constructor(options = {}) {
        this.canvasId = options.canvasId || 'vapor-canvas';
        this.texts = options.texts || ['Data Analyst', 'Full-Stack Developer', 'AI Solutions Expert'];
        this.fontFamily = options.fontFamily || 'Poppins, sans-serif';
        this.fontSize = options.fontSize || 70;
        this.fontWeight = options.fontWeight || 800;
        this.color = options.color || 'rgb(255, 255, 255)';
        this.spread = options.spread || 5;
        this.density = options.density || 5;
        this.vaporizeDuration = (options.vaporizeDuration || 2) * 1000;
        this.fadeInDuration = (options.fadeInDuration || 1) * 1000;
        this.waitDuration = (options.waitDuration || 0.5) * 1000;
        this.direction = options.direction || 'left-to-right';
        this.alignment = options.alignment || 'center';
        
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.currentTextIndex = 0;
        this.animationState = 'static'; // static, vaporizing, fadingIn, waiting
        this.vaporizeProgress = 0;
        this.fadeOpacity = 0;
        this.animationFrameId = null;
        this.isInView = false;
        this.lastTime = 0;
        
        this.globalDpr = window.devicePixelRatio * 1.5 || 1;
        this.transformedDensity = this.transformValue(this.density, [0, 10], [0.3, 1], true);
        
        this.init();
    }
    
    init() {
        this.canvas = document.getElementById(this.canvasId);
        if (!this.canvas) {
            console.error('Canvas element not found:', this.canvasId);
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        if (!this.ctx) {
            console.error('Could not get canvas 2D context');
            return;
        }
        
        // Set up intersection observer for in-view detection
        this.setupIntersectionObserver();
        
        // Initial size setup
        this.setupCanvas();
        
        // Listen for resize
        window.addEventListener('resize', () => this.setupCanvas());
        
        // Start animation loop
        this.lastTime = performance.now();
        this.animate();
    }
    
    setupIntersectionObserver() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.isInView) {
                        this.isInView = true;
                        this.animationState = 'vaporizing';
                        this.vaporizeProgress = 0;
                    } else if (!entry.isIntersecting) {
                        this.isInView = false;
                        this.animationState = 'static';
                    }
                });
            },
            { threshold: 0, rootMargin: '50px' }
        );
        
        if (this.canvas.parentElement) {
            observer.observe(this.canvas.parentElement);
        }
    }
    
    setupCanvas() {
        if (!this.canvas) return;
        
        const container = this.canvas.parentElement;
        if (!container) return;
        
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        this.canvas.width = Math.floor(width * this.globalDpr);
        this.canvas.height = Math.floor(height * this.globalDpr);
        
        this.renderText();
    }
    
    renderText() {
        if (!this.ctx || !this.canvas) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const font = `${this.fontWeight} ${this.fontSize * this.globalDpr}px ${this.fontFamily}`;
        const color = this.parseColor(this.color);
        
        const textX = this.alignment === 'center' 
            ? this.canvas.width / 2 
            : this.alignment === 'left' 
            ? 0 
            : this.canvas.width;
        
        const textY = this.canvas.height / 2;
        const currentText = this.texts[this.currentTextIndex] || this.texts[0];
        
        // Create particles from text
        const { particles, textBoundaries } = this.createParticles(
            this.ctx,
            this.canvas,
            currentText,
            textX,
            textY,
            font,
            color,
            this.alignment
        );
        
        this.particles = particles;
        this.canvas.textBoundaries = textBoundaries;
    }
    
    createParticles(ctx, canvas, text, textX, textY, font, color, alignment) {
        const particles = [];
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = alignment;
        ctx.textBaseline = 'middle';
        
        // Measure text
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        
        let textLeft;
        if (alignment === 'center') {
            textLeft = textX - textWidth / 2;
        } else if (alignment === 'left') {
            textLeft = textX;
        } else {
            textLeft = textX - textWidth;
        }
        
        const textBoundaries = {
            left: textLeft,
            right: textLeft + textWidth,
            width: textWidth
        };
        
        // Render text for sampling
        ctx.fillText(text, textX, textY);
        
        // Sample pixels
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        const baseDPR = 3;
        const currentDPR = canvas.width / parseInt(canvas.style.width);
        const baseSampleRate = Math.max(1, Math.round(currentDPR / baseDPR));
        const sampleRate = baseSampleRate;
        
        // Create particles from sampled pixels
        for (let y = 0; y < canvas.height; y += sampleRate) {
            for (let x = 0; x < canvas.width; x += sampleRate) {
                const index = (y * canvas.width + x) * 4;
                const alpha = data[index + 3];
                
                if (alpha > 0) {
                    const originalAlpha = alpha / 255 * (sampleRate / currentDPR);
                    const particle = {
                        x: x,
                        y: y,
                        originalX: x,
                        originalY: y,
                        color: `rgba(${data[index]}, ${data[index + 1]}, ${data[index + 2]}, ${originalAlpha})`,
                        opacity: originalAlpha,
                        originalAlpha: originalAlpha,
                        velocityX: 0,
                        velocityY: 0,
                        angle: 0,
                        speed: 0,
                        shouldFadeQuickly: false
                    };
                    
                    particles.push(particle);
                }
            }
        }
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        return { particles, textBoundaries };
    }
    
    updateParticles(deltaTime) {
        if (this.particles.length === 0) return false;
        
        const textBoundaries = this.canvas.textBoundaries;
        if (!textBoundaries) return false;
        
        const MULTIPLIED_VAPORIZE_SPREAD = this.calculateVaporizeSpread(this.fontSize) * this.spread;
        
        // Calculate vaporize position
        this.vaporizeProgress += deltaTime * 1000 / this.vaporizeDuration;
        const progress = Math.min(100, this.vaporizeProgress);
        
        const vaporizeX = this.direction === 'left-to-right'
            ? textBoundaries.left + textBoundaries.width * progress / 100
            : textBoundaries.right - textBoundaries.width * progress / 100;
        
        let allVaporized = true;
        
        this.particles.forEach(particle => {
            const shouldVaporize = this.direction === 'left-to-right'
                ? particle.originalX <= vaporizeX
                : particle.originalX >= vaporizeX;
            
            if (shouldVaporize) {
                // Initialize particle motion on first vaporization
                if (particle.speed === 0) {
                    particle.angle = Math.random() * Math.PI * 2;
                    particle.speed = (Math.random() * 1 + 0.5) * MULTIPLIED_VAPORIZE_SPREAD;
                    particle.velocityX = Math.cos(particle.angle) * particle.speed;
                    particle.velocityY = Math.sin(particle.angle) * particle.speed;
                    particle.shouldFadeQuickly = Math.random() > this.transformedDensity;
                }
                
                if (particle.shouldFadeQuickly) {
                    particle.opacity = Math.max(0, particle.opacity - deltaTime);
                } else {
                    // Apply particle physics
                    const dx = particle.originalX - particle.x;
                    const dy = particle.originalY - particle.y;
                    const distanceFromOrigin = Math.sqrt(dx * dx + dy * dy);
                    
                    const dampingFactor = Math.max(0.95, 1 - distanceFromOrigin / (100 * MULTIPLIED_VAPORIZE_SPREAD));
                    
                    const randomSpread = MULTIPLIED_VAPORIZE_SPREAD * 3;
                    const spreadX = (Math.random() - 0.5) * randomSpread;
                    const spreadY = (Math.random() - 0.5) * randomSpread;
                    
                    particle.velocityX = (particle.velocityX + spreadX + dx * 0.002) * dampingFactor;
                    particle.velocityY = (particle.velocityY + spreadY + dy * 0.002) * dampingFactor;
                    
                    const maxVelocity = MULTIPLIED_VAPORIZE_SPREAD * 2;
                    const currentVelocity = Math.sqrt(particle.velocityX * particle.velocityX + particle.velocityY * particle.velocityY);
                    
                    if (currentVelocity > maxVelocity) {
                        const scale = maxVelocity / currentVelocity;
                        particle.velocityX *= scale;
                        particle.velocityY *= scale;
                    }
                    
                    particle.x += particle.velocityX * deltaTime * 20;
                    particle.y += particle.velocityY * deltaTime * 10;
                    
                    const baseFadeRate = 0.25;
                    const durationBasedFadeRate = baseFadeRate * (2000 / this.vaporizeDuration);
                    particle.opacity = Math.max(0, particle.opacity - deltaTime * durationBasedFadeRate);
                }
                
                if (particle.opacity > 0.01) {
                    allVaporized = false;
                }
            } else {
                allVaporized = false;
            }
        });
        
        return allVaporized;
    }
    
    renderParticles() {
        if (!this.ctx) return;
        
        this.ctx.save();
        this.ctx.scale(this.globalDpr, this.globalDpr);
        
        this.particles.forEach(particle => {
            if (particle.opacity > 0) {
                const color = particle.color.replace(/[\d.]+\)$/, `${particle.opacity})`);
                this.ctx.fillStyle = color;
                this.ctx.fillRect(particle.x / this.globalDpr, particle.y / this.globalDpr, 1, 1);
            }
        });
        
        this.ctx.restore();
    }
    
    animate = () => {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        if (!this.canvas || !this.ctx) {
            this.animationFrameId = requestAnimationFrame(this.animate);
            return;
        }
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (!this.isInView) {
            this.renderParticles();
            this.animationFrameId = requestAnimationFrame(this.animate);
            return;
        }
        
        switch (this.animationState) {
            case 'static': {
                this.renderParticles();
                break;
            }
            case 'vaporizing': {
                const allVaporized = this.updateParticles(deltaTime);
                this.renderParticles();
                
                if (this.vaporizeProgress >= 100 && allVaporized) {
                    this.currentTextIndex = (this.currentTextIndex + 1) % this.texts.length;
                    this.animationState = 'fadingIn';
                    this.fadeOpacity = 0;
                    this.renderText();
                }
                break;
            }
            case 'fadingIn': {
                this.fadeOpacity += deltaTime * 1000 / this.fadeInDuration;
                
                this.ctx.save();
                this.ctx.scale(this.globalDpr, this.globalDpr);
                this.particles.forEach(particle => {
                    particle.x = particle.originalX;
                    particle.y = particle.originalY;
                    const opacity = Math.min(this.fadeOpacity, 1) * particle.originalAlpha;
                    const color = particle.color.replace(/[\d.]+\)$/, `${opacity})`);
                    this.ctx.fillStyle = color;
                    this.ctx.fillRect(particle.x / this.globalDpr, particle.y / this.globalDpr, 1, 1);
                });
                this.ctx.restore();
                
                if (this.fadeOpacity >= 1) {
                    this.animationState = 'waiting';
                    setTimeout(() => {
                        this.animationState = 'vaporizing';
                        this.vaporizeProgress = 0;
                        this.resetParticles();
                    }, this.waitDuration);
                }
                break;
            }
            case 'waiting': {
                this.renderParticles();
                break;
            }
        }
        
        this.animationFrameId = requestAnimationFrame(this.animate);
    }
    
    resetParticles() {
        this.particles.forEach(particle => {
            particle.x = particle.originalX;
            particle.y = particle.originalY;
            particle.opacity = particle.originalAlpha;
            particle.speed = 0;
            particle.velocityX = 0;
            particle.velocityY = 0;
        });
    }
    
    calculateVaporizeSpread(fontSize) {
        const size = typeof fontSize === 'string' ? parseInt(fontSize) : fontSize;
        const points = [
            { size: 20, spread: 0.2 },
            { size: 50, spread: 0.5 },
            { size: 100, spread: 1.5 }
        ];
        
        if (size <= points[0].size) return points[0].spread;
        if (size >= points[points.length - 1].size) return points[points.length - 1].spread;
        
        let i = 0;
        while (i < points.length - 1 && points[i + 1].size < size) i++;
        
        const p1 = points[i];
        const p2 = points[i + 1];
        
        return p1.spread + (size - p1.size) * (p2.spread - p1.spread) / (p2.size - p1.size);
    }
    
    parseColor(color) {
        const rgbaMatch = color.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/);
        const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        
        if (rgbaMatch) {
            const [_, r, g, b, a] = rgbaMatch;
            return `rgba(${r}, ${g}, ${b}, ${a})`;
        } else if (rgbMatch) {
            const [_, r, g, b] = rgbMatch;
            return `rgba(${r}, ${g}, ${b}, 1)`;
        }
        
        return 'rgba(255, 255, 255, 1)';
    }
    
    transformValue(input, inputRange, outputRange, clamp = false) {
        const [inputMin, inputMax] = inputRange;
        const [outputMin, outputMax] = outputRange;
        
        const progress = (input - inputMin) / (inputMax - inputMin);
        let result = outputMin + progress * (outputMax - outputMin);
        
        if (clamp) {
            if (outputMax > outputMin) {
                result = Math.min(Math.max(result, outputMin), outputMax);
            } else {
                result = Math.min(Math.max(result, outputMax), outputMin);
            }
        }
        
        return result;
    }
    
    destroy() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        window.removeEventListener('resize', () => this.setupCanvas());
    }
}

// Initialize vapor text effect
function initVaporTextEffect(options = {}) {
    return new VaporTextEffect(options);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VaporTextEffect, initVaporTextEffect };
}
