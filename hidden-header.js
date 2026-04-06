/**
 * Hidden Header on Scroll Component
 * Hides navbar when scrolling down, shows when scrolling up
 */

class HiddenHeaderOnScroll {
    constructor(options = {}) {
        this.navbarSelector = options.navbarSelector || '.navbar';
        this.navbar = document.querySelector(this.navbarSelector);
        
        if (!this.navbar) {
            console.error('Navbar not found:', this.navbarSelector);
            return;
        }

        this.lastScrollTop = 0;
        this.scrollThreshold = options.scrollThreshold || 50;
        this.isHidden = false;

        this.init();
    }

    init() {
        this.navbar.classList.add('navbar-scroll-aware');
        window.addEventListener('scroll', () => this.handleScroll(), false);
    }

    handleScroll = () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Only trigger hide/show after scrolling past threshold
        if (Math.abs(scrollTop - this.lastScrollTop) < this.scrollThreshold) {
            return;
        }

        // Scrolling down - hide navbar
        if (scrollTop > this.lastScrollTop && scrollTop > 100) {
            if (!this.isHidden) {
                this.navbar.classList.add('navbar-hidden');
                this.isHidden = true;
            }
        } 
        // Scrolling up - show navbar
        else {
            if (this.isHidden) {
                this.navbar.classList.remove('navbar-hidden');
                this.isHidden = false;
            }
        }

        this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }

    dispose() {
        window.removeEventListener('scroll', this.handleScroll);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new HiddenHeaderOnScroll({
        navbarSelector: '.navbar',
        scrollThreshold: 5
    });
});

window.HiddenHeaderOnScroll = HiddenHeaderOnScroll;
