/**
 * Star Button Component
 * Vanilla JavaScript implementation of the star button with animated star particles
 */

class StarButton {
    constructor(selector = '#contact-btn') {
        this.button = document.querySelector(selector);
        if (!this.button) {
            console.error('Button not found:', selector);
            return;
        }

        this.init();
    }

    init() {
        // Add star button styling class
        this.button.classList.add('star-button');

        // Create star SVG template
        const starSVG = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784.11 815.53" class="star-icon">
                <path d="M392.05 0c-20.9,210.08-184.06,378.41-392.05,407.78 207.96,29.37 371.12,197.68 392.05,407.74 20.93-210.06 184.09-378.37 392.05-407.74-207.98-29.38-371.16-197.69-392.06-407.78z" />
            </svg>
        `;

        // Star positions and animations
        const stars = [
            { top: '20%', left: '20%', size: '25px', duration: '1000ms', easing: 'cubic-bezier(0.05,0.83,0.43,0.96)', hoverTop: '-80%', hoverLeft: '-30%' },
            { top: '45%', left: '45%', size: '15px', duration: '1000ms', easing: 'cubic-bezier(0,0.4,0,1.01)', hoverTop: '-25%', hoverLeft: '10%' },
            { top: '40%', left: '40%', size: '5px', duration: '1000ms', easing: 'cubic-bezier(0,0.4,0,1.01)', hoverTop: '55%', hoverLeft: '25%' },
            { top: '20%', left: '40%', size: '8px', duration: '800ms', easing: 'cubic-bezier(0,0.4,0,1.01)', hoverTop: '30%', hoverLeft: '80%' },
            { top: '25%', left: '45%', size: '15px', duration: '600ms', easing: 'cubic-bezier(0,0.4,0,1.01)', hoverTop: '25%', hoverLeft: '115%' },
            { top: '5%', left: '50%', size: '5px', duration: '800ms', easing: 'ease-in-out', hoverTop: '5%', hoverLeft: '60%' }
        ];

        // Create and append stars
        stars.forEach((star, index) => {
            const starDiv = document.createElement('div');
            starDiv.className = 'star-particle';
            starDiv.innerHTML = starSVG;
            
            // Set CSS variables for animation
            starDiv.style.setProperty('--top', star.top);
            starDiv.style.setProperty('--left', star.left);
            starDiv.style.setProperty('--size', star.size);
            starDiv.style.setProperty('--duration', star.duration);
            starDiv.style.setProperty('--easing', star.easing);
            starDiv.style.setProperty('--hover-top', star.hoverTop);
            starDiv.style.setProperty('--hover-left', star.hoverLeft);
            
            this.button.appendChild(starDiv);
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new StarButton('#contact-btn');
});
