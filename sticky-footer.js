/**
 * Sticky Footer Component
 * Vanilla JavaScript implementation with smooth reveal animations
 */

class StickyFooter {
    constructor(options = {}) {
        this.footerSelector = options.footerSelector || '.footer';
        this.footer = document.querySelector(this.footerSelector);
        
        if (!this.footer) {
            console.error('Footer not found:', this.footerSelector);
            return;
        }

        this.originalHeight = 0;
        this.init();
    }

    init() {
        this.enhanceFooterStructure();
        this.setupIntersectionObserver();
        this.addAnimationStyles();
    }

    enhanceFooterStructure() {
        // Create wrapper for sticky effect
        const wrapper = document.createElement('div');
        wrapper.className = 'sticky-footer-wrapper';

        // Create background gradient container
        const bgGradient = document.createElement('div');
        bgGradient.className = 'sticky-footer-gradient';
        bgGradient.setAttribute('aria-hidden', 'true');

        // Add gradient orbs
        const orb1 = document.createElement('div');
        orb1.className = 'gradient-orb orb-1';
        const orb2 = document.createElement('div');
        orb2.className = 'gradient-orb orb-2';
        const orb3 = document.createElement('div');
        orb3.className = 'gradient-orb orb-3';

        bgGradient.appendChild(orb1);
        bgGradient.appendChild(orb2);
        bgGradient.appendChild(orb3);
        wrapper.appendChild(bgGradient);

        // Move footer content into wrapper
        const footerContent = this.footer.querySelector('.footer-content');
        if (footerContent) {
            // Enhance footer content with better structure
            this.enhanceFooterContent(footerContent);
            wrapper.appendChild(footerContent.cloneNode(true));
            this.footer.innerHTML = '';
            this.footer.appendChild(wrapper);
        }

        // Apply sticky footer styling
        this.footer.classList.add('sticky-footer-enhanced');
    }

    enhanceFooterContent(content) {
        // Add animation to footer links
        const links = content.querySelectorAll('a');
        links.forEach((link, index) => {
            link.style.setProperty('--link-delay', `${0.1 + index * 0.1}s`);
            link.classList.add('footer-link-animated');
        });

        // Enhance copyright
        const copyright = content.querySelector('p');
        if (copyright) {
            copyright.classList.add('footer-copyright-animated');
        }
    }

    setupIntersectionObserver() {
        const options = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.footer.classList.add('footer-visible');
                }
            });
        }, options);

        observer.observe(this.footer);
    }

    addAnimationStyles() {
        // Animations are handled in CSS file
        // This method can be extended for dynamic animations if needed
    }

    dispose() {
        // Cleanup if needed
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new StickyFooter({
        footerSelector: '.footer'
    });
});

window.StickyFooter = StickyFooter;
