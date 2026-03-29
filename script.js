// Initialize Vapor Text Effect
document.addEventListener('DOMContentLoaded', function() {
    initVaporTextEffect({
        canvasId: 'vapor-canvas',
        texts: ['Data Analyst', 'Full-Stack Developer', 'AI Solutions Expert'],
        fontFamily: 'Poppins, sans-serif',
        fontSize: 70,
        fontWeight: 800,
        color: 'rgb(255, 255, 255)',
        spread: 10,
        density: 10,
        vaporizeDuration: 0.1,
        fadeInDuration: 0.1,
        waitDuration: 0.1,
        direction: 'left-to-right',
        alignment: 'center'
    });
});

// Initialize Data Grid Hero
document.addEventListener('DOMContentLoaded', function() {
    initDataGridHero({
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
    });
});

// Register ScrollTrigger and Flip
gsap.registerPlugin(ScrollTrigger, Flip);

// Clear ScrollTrigger on page load
window.addEventListener('load', () => {
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    ScrollTrigger.refresh();
});

// Ensure hero is visible
window.addEventListener('load', () => {
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.display = 'flex';
        hero.style.opacity = '1';
        hero.style.transform = 'none';
    }
});

// Testimonial Slider Auto-Rotation
document.addEventListener('DOMContentLoaded', function() {
    const testimonialSlides = document.querySelectorAll('.testimonial-slide');
    console.log('Testimonial slides found:', testimonialSlides.length);
    let currentTestimonialIndex = 0;
    const totalTestimonials = testimonialSlides.length;
    
    function updateTestimonialPositions() {
        testimonialSlides.forEach((slide, index) => {
            // Remove all position classes
            slide.classList.remove('left-slide', 'middle-slide', 'right-slide');
            
            // Calculate position relative to current index
            let position = (index - currentTestimonialIndex + totalTestimonials) % totalTestimonials;
            
            if (position === 0) {
                slide.classList.add('middle-slide');
                console.log('Slide', index, '-> middle');
            } else if (position === totalTestimonials - 1) {
                slide.classList.add('left-slide');
                console.log('Slide', index, '-> left');
            } else if (position === 1) {
                slide.classList.add('right-slide');
                console.log('Slide', index, '-> right');
            }
        });
    }
    
    // Initial update
    updateTestimonialPositions();
    
    // Auto-rotate every 15 seconds
    setInterval(() => {
        currentTestimonialIndex = (currentTestimonialIndex + 1) % totalTestimonials;
        updateTestimonialPositions();
    }, 15000);

    // Projects Carousel
    let currentProjectIndex = 0;
    const projectCards = document.querySelectorAll('.project-card-carousel');
    const projectsTrack = document.querySelector('.projects-track');
    const projectsCarousel = document.querySelector('.projects-carousel');
    
    if (projectsTrack && projectCards.length) {
        const cardWidth = 260;
        const cardGap = 32;
        const cardsPerView = 3;
        const totalSlides = projectCards.length;
        const maxScroll = Math.max(0, totalSlides - cardsPerView);
        
        function updateCardScales() {
            // Update scales and heights for cards based on position relative to center
            const wrappers = document.querySelectorAll('.project-wrapper');
            projectCards.forEach((card, index) => {
                const wrapper = wrappers[index];
                if (index === currentProjectIndex + 1) {
                    // Middle card - tallest
                    card.style.transform = 'scale(1.1)';
                    card.classList.add('middle-card');
                    if (wrapper) wrapper.classList.add('middle-project');
                } else {
                    card.style.transform = 'scale(1)';
                    card.classList.remove('middle-card');
                    if (wrapper) wrapper.classList.remove('middle-project');
                }
            });
        }
        
        function updateProjectsCarousel() {
            const offset = -(currentProjectIndex * (cardWidth + cardGap));
            projectsTrack.style.transform = `translateX(${offset}px)`;
            
            // Update card scales
            updateCardScales();
            
            // Update progress bar
            const progress = ((currentProjectIndex + 1) / projectCards.length) * 100;
            const progressBar = document.querySelector('.progress-bar');
            if (progressBar) {
                progressBar.style.width = progress + '%';
            }
        }
        
        const nextBtn = document.getElementById('projects-next');
        const prevBtn = document.getElementById('projects-prev');
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentProjectIndex < maxScroll) {
                    currentProjectIndex++;
                } else {
                    currentProjectIndex = 0;
                }
                updateProjectsCarousel();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentProjectIndex > 0) {
                    currentProjectIndex--;
                } else {
                    currentProjectIndex = maxScroll;
                }
                updateProjectsCarousel();
            });
        }

        // Initialize
        updateProjectsCarousel();
    }
});

// Contact Modal Functionality
function openContactModal() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeContactModal() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// New Responsive Navigation
document.addEventListener('DOMContentLoaded', function() {
    const navButtons = document.querySelectorAll('[data-section]');
    const navMenu = document.querySelector('.navbar-menu');
    const hamburger = document.querySelector('.hamburger');
    const contactBtn = document.getElementById('contact-btn');
    const modalClose = document.querySelector('.contact-modal-close');
    const contactModal = document.getElementById('contact-modal');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.dataset.section;
            
            // If Contact button, open modal instead of scrolling
            if (sectionId === 'contact') {
                openContactModal();
                // Close mobile menu
                if (navMenu) {
                    const alpineEl = navMenu.__x;
                    if (alpineEl && alpineEl.$data) {
                        alpineEl.$data.navigationOpen = false;
                    }
                }
                return;
            }
            
            const sectionElement = document.getElementById(sectionId);
            
            if (sectionElement) {
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 0;
                const yOffset = sectionElement.offsetTop - navbarHeight - 20;
                
                window.scrollTo({
                    top: yOffset,
                    behavior: 'smooth'
                });
                
                // Close mobile menu after navigation
                if (navMenu) {
                    const alpineEl = navMenu.__x;
                    if (alpineEl && alpineEl.$data) {
                        alpineEl.$data.navigationOpen = false;
                    }
                }
            }
        });
    });
    
    // Contact button opens modal
    if (contactBtn) {
        contactBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openContactModal();
        });
    }

    // Footer Contact button opens modal
    const footerContactBtn = document.getElementById('footer-contact-btn');
    if (footerContactBtn) {
        footerContactBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openContactModal();
        });
    }
    
    // Modal close button
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            closeContactModal();
        });
    }
    
    // Close modal when clicking outside the modal content
    if (contactModal) {
        window.addEventListener('click', function(event) {
            if (event.target === contactModal) {
                closeContactModal();
            }
        });
    }
    
    // Form submission
    const contactForm = document.getElementById('contact_form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // You can add form submission logic here
            // For now, just close the modal
            console.log('Form submitted');
            closeContactModal();
            // Reset form
            this.reset();
        });
    }
    
    // Hamburger animation on click
    if (hamburger) {
        hamburger.addEventListener('click', function() {
            this.classList.toggle('active');
        });
    }
});

// GSAP Animations
// Navigation scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar && window.scrollY > 50) {
        navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.2)';
    } else if (navbar) {
        navbar.style.boxShadow = 'none';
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

// Hero section - ensure elements are always visible
document.addEventListener('DOMContentLoaded', function() {
    const heroElements = document.querySelectorAll('.hero-title, .hero-description, .hero-buttons');
    heroElements.forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.visibility = 'visible';
    });
});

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

// Button hover effects with GSAP
document.querySelectorAll('.btn, .cta-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
        gsap.to(btn, {
            duration: 0.3,
            ease: 'power2.out'
        });
    });
});

// Parallax effect for hero section - disabled to prevent visibility issues
// gsap.to('.hero', {
//     scrollTrigger: {
//         trigger: '.hero',
//         start: 'top top',
//         end: 'bottom top',
//         scrub: 1,
//         markers: false
//     },
//     opacity: 0.8,
//     y: 100
// });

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

// Preload animation on page load
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

