/**
 * Modern Projects Section Interactions
 * Handles animations, hover effects, and scroll-based reveals
 */

// GSAP animations for project cards
function initProjectsInteractions() {
    // Check if GSAP is available
    if (typeof gsap === 'undefined') {
        console.warn('GSAP not loaded, skipping projects animations');
        return;
    }

    const projectCards = document.querySelectorAll('.project-card');
    
    if (projectCards.length === 0) return;

    // Scroll-triggered reveal animation
    projectCards.forEach((card, index) => {
        if (card.dataset.animationBound === 'true') return;

        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top bottom-=50',
                toggleActions: 'play none none reverse',
            },
            opacity: 0,
            y: 30,
            duration: 0.6,
            delay: index * 0.1,
        });

        card.dataset.animationBound = 'true';
    });

    // Enhanced hover parallax effect for images
    projectCards.forEach((card) => {
        if (card.dataset.hoverBound === 'true') return;

        const image = card.querySelector('.project-card-image img');
        if (!image) return;
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) * 0.02;
            const rotateY = (centerX - x) * 0.02;
            
            gsap.to(image, {
                rotationX: rotateX,
                rotationY: rotateY,
                transformPerspective: 800,
                duration: 0.3,
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(image, {
                rotationX: 0,
                rotationY: 0,
                duration: 0.4,
                ease: 'power2.out',
            });
        });

        card.dataset.hoverBound = 'true';
    });

    // Stagger animation on load
    gsap.to('.project-card', {
        scrollTrigger: {
            trigger: '.projects-new',
            start: 'top center+=50',
            toggleActions: 'play none none reverse',
        },
        stagger: 0.1,
        duration: 0.5,
    });
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', initProjectsInteractions);

// Re-initialize on dynamic content load
window.addEventListener('load', initProjectsInteractions);
window.addEventListener('projects:rendered', initProjectsInteractions);

// Mouse tracking for cursor effect
document.addEventListener('mousemove', (e) => {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const isInside = 
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
        
        if (isInside) {
            card.style.cursor = 'pointer';
        }
    });
});

// Smooth scroll behavior for project links
document.addEventListener('click', (e) => {
    const link = e.target.closest('.project-link');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    e.preventDefault();
    const card = link.closest('.project-card');

    if (typeof gsap === 'undefined' || !card) {
        window.location.href = href;
        return;
    }

    gsap.to(card, {
        opacity: 0.7,
        scale: 0.95,
        duration: 0.2,
        onComplete: () => {
            window.open(href, link.target === '_blank' ? '_blank' : '_self', link.target === '_blank' ? 'noopener' : undefined);
        },
    });
});

// Add floating animation on scroll
function addScrollFloatEffect() {
    const projectsSection = document.querySelector('.projects-new');
    
    if (!projectsSection) return;
    
    gsap.to('.project-card', {
        scrollTrigger: {
            trigger: projectsSection,
            start: 'top center',
            end: 'bottom center',
            onUpdate: (self) => {
                const cards = document.querySelectorAll('.project-card');
                cards.forEach((card, index) => {
                    const offset = (index % 3) * 10;
                    gsap.to(card, {
                        y: self.progress * offset,
                        duration: 0.1,
                    });
                });
            },
        },
    });
}

// Initialize scroll float effect
if (typeof gsap !== 'undefined') {
    window.addEventListener('load', addScrollFloatEffect);
}

// Intersection Observer for lazy loading images
function setupLazyLoading() {
    const images = document.querySelectorAll('.project-card-image img');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const img = entry.target;
                
                // Fade in animation
                gsap.from(img, {
                    opacity: 0,
                    duration: 0.6,
                    ease: 'power2.out',
                });
                
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach((img) => imageObserver.observe(img));
}

document.addEventListener('DOMContentLoaded', setupLazyLoading);

// Browse All Projects button functionality
document.addEventListener('DOMContentLoaded', () => {
    const browseBtn = document.getElementById('browse-projects-btn');
    const projectsGrid = document.querySelector('.projects-grid');
    
    if (browseBtn && projectsGrid) {
        let isExpanded = false;
        
        browseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            isExpanded = !isExpanded;
            
            if (isExpanded) {
                projectsGrid.classList.add('show-all');
                browseBtn.textContent = 'Show Less Projects ';
                const arrow = document.createElement('span');
                arrow.className = 'arrow';
                arrow.textContent = '↑';
                browseBtn.appendChild(arrow);
            } else {
                projectsGrid.classList.remove('show-all');
                browseBtn.textContent = 'Browse All Projects ';
                const arrow = document.createElement('span');
                arrow.className = 'arrow';
                arrow.textContent = '→';
                browseBtn.appendChild(arrow);
            }
        });
    }
});
