// Register ScrollTrigger and Flip
gsap.registerPlugin(ScrollTrigger, Flip);

// Squishy Navigation
const squishyNav = (nav) => {
    const squish = nav.querySelector('.squish');
    const squishAnimation = squish.querySelector('#squish');
    const unsquishAnimation = squish.querySelector('#unsquish');
    const navLinks = nav.querySelectorAll('.nav-link button');
    const animationDuration = parseInt(getComputedStyle(nav).getPropertyValue('--animation-duration'));

    let noneSelected = true;
    let activeIndex = null;

    navLinks.forEach((navLink, index) => {
        navLink.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Navigation clicked:', this.id);
            nav.dataset.activeIndex = 'none';
            let playTransition = true;

            // Smooth scroll to section
            const sectionId = this.dataset.section;
            console.log('Scrolling to section:', sectionId);
            const sectionElement = document.getElementById(sectionId);
            console.log('Section element found:', !!sectionElement);
            
            if (sectionElement) {
                console.log('Executing scroll...');
                console.log('Section element ID:', sectionElement.id);
                console.log('Section element offsetTop (raw):', sectionElement.offsetTop);
                const nav = document.querySelector('.squishy-nav');
                const navHeight = nav ? nav.offsetHeight : 0;
                const yOffset = sectionElement.offsetTop - navHeight - 20;
                console.log('Scroll to position:', yOffset, '(offsetTop:', sectionElement.offsetTop, '- navHeight:', navHeight, '- 20)');
                window.scrollTo({
                    top: yOffset,
                    behavior: 'smooth'
                });
            } else {
                console.error('Section not found:', sectionId);
            }

            // Update button states
            navLinks.forEach((link, i) => {
                if (link !== this) {
                    if (link.dataset.state == 'active') {
                        link.dataset.state = 'inactive';
                    }
                } else {
                    activeIndex = i;
                    if (link.dataset.state == 'active') {
                        playTransition = false;
                    } else {
                        link.dataset.state = 'active';
                    }
                }
            });

            if (playTransition) {
                const gridColumn = `${activeIndex + 1} / ${activeIndex + 2}`;

                setTimeout(
                    () => {
                        squish.style.gridColumn = gridColumn;
                    },
                    noneSelected ? 0 : animationDuration
                );

                setTimeout(() => {
                    nav.dataset.activeIndex = activeIndex + 1;
                    squishAnimation.beginElement();
                }, animationDuration);

                if (noneSelected) {
                    noneSelected = false;
                } else {
                    unsquishAnimation.beginElement();
                }
            }
        });
    });
};

// Initialize squishy nav
const nav = document.querySelector('.squishy-nav');
if (nav) {
    squishyNav(nav);
    // Click home by default
    document.querySelector('button[data-section="home"]').click();
}

// Rest of animations for other page sections

// Navigation scroll effect
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.squishy-nav');
    if (nav && window.scrollY > 50) {
        nav.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
    } else if (nav) {
        nav.style.boxShadow = 'none';
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Hero section animations
gsap.timeline()
    .from('.hero-title', {
        opacity: 0,
        y: 50,
        duration: 0.8
    })
    .from('.hero-subtitle', {
        opacity: 0,
        y: 30,
        duration: 0.6
    }, '-=0.5')
    .from('.hero-description', {
        opacity: 0,
        y: 30,
        duration: 0.6
    }, '-=0.5')
    .from('.hero-buttons', {
        opacity: 0,
        y: 20,
        duration: 0.6
    }, '-=0.5')
    .from('.social-links', {
        opacity: 0,
        y: 20,
        duration: 0.6
    }, '-=0.5');

// Skill cards animation on scroll
gsap.utils.toArray('.skill-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 30,
        duration: 0.6,
        delay: index * 0.1
    });
});

// Project cards staggered animation
const projectCards = gsap.utils.toArray('.project-card');
projectCards.forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 0.7,
        delay: index * 0.12
    });
});

// About section animation
gsap.from('.about-content', {
    scrollTrigger: {
        trigger: '.about',
        start: 'top 60%'
    },
    opacity: 0,
    y: 50,
    duration: 0.8
});

// Feature items hover animation
document.querySelectorAll('.feature-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
        gsap.to(item.querySelector('i'), {
            rotation: 360,
            duration: 0.6
        });
    });
});

// Contact cards animation
gsap.utils.toArray('.contact-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: '.contact',
            start: 'top 60%'
        },
        opacity: 0,
        y: 50,
        delay: index * 0.1,
        duration: 0.6
    });
});

// CTA section animation
gsap.from('.cta-section', {
    scrollTrigger: {
        trigger: '.cta-section',
        start: 'top 70%'
    },
    opacity: 0,
    scale: 0.95,
    duration: 0.8
});

// Button hover effects with GSAP
document.querySelectorAll('.btn, .cta-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
        gsap.to(btn, {
            duration: 0.3,
            ease: 'power2.out'
        });
    });
});

// Parallax effect for hero section
gsap.to('.hero', {
    scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        markers: false
    },
    opacity: 0.8,
    y: 100
});

// Active navigation link
window.addEventListener('scroll', () => {
    let current = '';
    
    document.querySelectorAll('section').forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link button').forEach(button => {
        button.classList.remove('active');
        if (button.dataset.section === current) {
            button.classList.add('active');
        }
    });
});

// Project card hover animation
document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        gsap.to(card, {
            duration: 0.3,
            y: -15,
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.15)'
        });
    });

    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            duration: 0.3,
            y: 0,
            boxShadow: '0 0 0 rgba(0, 0, 0, 0)'
        });
    });
});

// Skill card highlight effect
document.querySelectorAll('.skill-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        gsap.to(this.querySelectorAll('.skill-tag'), {
            duration: 0.3,
            backgroundColor: 'var(--primary)',
            color: 'white',
            stagger: 0.05
        });
    });

    card.addEventListener('mouseleave', function() {
        gsap.to(this.querySelectorAll('.skill-tag'), {
            duration: 0.3,
            backgroundColor: 'var(--bg-light)',
            color: 'var(--text-light)',
            stagger: 0.05
        });
    });
});

// Text reveal animation for hero
const revealText = (text) => {
    return text.split('').map(char => 
        `<span class="char" style="display: inline-block; opacity: 0;">${char}</span>`
    ).join('');
};

// Mobile menu functionality (for future mobile nav)
const setupMobileMenu = () => {
    // Add mobile menu toggle if needed
};

setupMobileMenu();

// Preload animation on page load
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

// Add smooth scroll to elements
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.skill-card, .project-card, .feature-item').forEach(el => {
    observer.observe(el);
});

// Debug: Log actual section positions and heights
console.log('=== Section Layout Debug ===');
const sections = document.querySelectorAll('section');
sections.forEach(section => {
    console.log(`Section: ${section.id}`);
    console.log(`  offsetTop: ${section.offsetTop}`);
    console.log(`  offsetHeight: ${section.offsetHeight}`);
    console.log(`  offsetParent: ${section.offsetParent?.tagName || 'null'}`);
    console.log(`  computed position: ${getComputedStyle(section).position}`);
    console.log(`  computed display: ${getComputedStyle(section).display}`);
    console.log(`---`);
});
