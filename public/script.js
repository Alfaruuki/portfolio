// Utility to truncate text to a max length, cutting at the last space for better UX
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    const truncated = text.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    return truncated.slice(0, lastSpace > 40 ? lastSpace : maxLength) + '...';
}

// Initialize Vapor Text Effect
document.addEventListener('DOMContentLoaded', function() {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    if (isMobile) return;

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

    // Stagger role word animations
    const roleWords = document.querySelectorAll('.role-word');
    roleWords.forEach((word, idx) => {
        word.style.animationDelay = `${0.3 + idx * 0.1}s`;
    });

    // Rotate role highlights with smooth cycling
    const roleHighlights = document.querySelectorAll('.role-highlight');
    if (roleHighlights.length > 0) {
        const cycleRoles = () => {
            roleHighlights.forEach((role, idx) => {
                role.style.animationDelay = `${1.2 + idx * 1.2}s`;
            });
        };
        cycleRoles();
    }
});

// Initialize Data Grid Hero
document.addEventListener('DOMContentLoaded', function() {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    initDataGridHero({
        rows: isMobile ? 12 : 20,
        cols: isMobile ? 18 : 30,
        spacing: 4,
        duration: isMobile ? 3.5 : 5.0,
        color: '#4A2375', // Dark purple
        animationType: 'pulse',
        pulseEffect: true,
        mouseGlow: !isMobile,
        opacityMin: 0.05,
        opacityMax: isMobile ? 0.35 : 0.6,
        background: '#000000',
        containerSelector: '#grid-container'
    });
});

function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let featuredProjectsCache = [];
let lockedScrollY = 0;

function hasUsableProjectUrl(projectUrl = '') {
    return Boolean(projectUrl && projectUrl.trim() && projectUrl.trim() !== '#');
}

function renderProjectModal(project) {
    const title = document.getElementById('project-modal-title');
    const image = document.getElementById('project-modal-image');
    const description = document.getElementById('project-modal-description');
    const tags = document.getElementById('project-modal-tags');
    const icon = document.getElementById('project-modal-icon');
    const liveLink = document.getElementById('project-modal-live-link');

    if (!title || !image || !description || !tags || !icon || !liveLink || !project) {
        return;
    }

    title.textContent = project.title || 'Project details';
    image.src = project.image_url || '';
    image.alt = project.image_alt || project.title || 'Project preview';
    description.textContent = project.description || 'More details coming soon.';
    icon.className = project.icon_class || 'fas fa-code';

    // Render all tags in the modal, not just the first 3
    const allTagsMarkup = (project.tags || [])
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join('');
    tags.innerHTML = allTagsMarkup;

    if (hasUsableProjectUrl(project.project_url)) {
        liveLink.href = project.project_url;
        liveLink.removeAttribute('aria-disabled');
        liveLink.removeAttribute('tabindex');
        liveLink.classList.remove('is-disabled');
    } else {
        liveLink.removeAttribute('href');
        liveLink.setAttribute('aria-disabled', 'true');
        liveLink.setAttribute('tabindex', '-1');
        liveLink.classList.add('is-disabled');
    }

    // Ensure clicking the live project link always opens in a new tab
    liveLink.addEventListener('click', function(e) {
        if (hasUsableProjectUrl(project.project_url)) {
            window.open(project.project_url, '_blank', 'noopener');
            e.preventDefault();
        }
    });
}

function openProjectModal(project) {
    const modal = document.getElementById('project-modal');
    if (!modal || !project) {
        return;
    }

    renderProjectModal(project);
    modal.style.display = 'block';
    updateBodyScrollLock();
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (modal) {
        modal.style.display = 'none';
        updateBodyScrollLock();
    }
}

function renderFeaturedProjects(projects = []) {
    const grid = document.getElementById('featured-projects-grid');
    if (!grid) return;

    featuredProjectsCache = Array.isArray(projects) ? projects : [];

    if (!projects.length) {
        grid.innerHTML = `
            <div class="project-card project-card-loading">
                <div class="project-card-inner">
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">Featured projects coming soon</h3>
                        </div>
                        <p class="project-card-description">There are no featured projects available right now.</p>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    grid.innerHTML = projects.map((project, index) => {
        const tagsMarkup = (project.tags || [])
            .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
            .join('');

        return `
            <div class="project-card" data-project="${index + 1}">
                <div class="project-card-inner">
                    <div class="project-card-image">
                        <img src="${escapeHtml(project.image_url)}" alt="${escapeHtml(project.image_alt || project.title)}" loading="lazy">
                        <div class="project-overlay"></div>
                    </div>
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">${escapeHtml(project.title)}</h3>
                            <div class="project-card-icon">
                                <i class="${escapeHtml(project.icon_class)}"></i>
                            </div>
                        </div>
                        <p class="project-card-description">${escapeHtml(truncateText(project.description, 90))}</p>
                        <div class="project-card-tags">${tagsMarkup}</div>
                        <button class="project-link project-details-trigger" type="button" data-project-index="${index}">
                            <span>View Project</span>
                            <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    window.dispatchEvent(new CustomEvent('projects:rendered'));
}

async function loadFeaturedProjects() {
    const grid = document.getElementById('featured-projects-grid');
    if (!grid || typeof API_BASE_URL === 'undefined') return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/projects`);
        const result = await response.json();

        if (!response.ok || !result.ok) {
            throw new Error(result.error || 'Could not load featured projects.');
        }

        renderFeaturedProjects(result.projects || []);
    } catch (error) {
        console.error('Featured projects load failed:', error);
        grid.innerHTML = `
            <div class="project-card project-card-loading">
                <div class="project-card-inner">
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">Could not load featured projects</h3>
                        </div>
                        <p class="project-card-description">Please refresh the page and try again.</p>
                    </div>
                </div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', loadFeaturedProjects);

function updateProductCategoryTabCounts(products = []) {
    const labels = {
        all: 'All',
        education: 'Education',
        productivity: 'Productivity',
        research: 'Research & Analysis',
        ecommerce: 'E-commerce',
        lifestyle: 'Lifestyle',
    };

    const counts = {
        all: products.length,
        education: 0,
        productivity: 0,
        research: 0,
        ecommerce: 0,
        lifestyle: 0,
    };

    products.forEach((product) => {
        (product.categories || []).forEach((category) => {
            if (Object.prototype.hasOwnProperty.call(counts, category)) {
                counts[category] += 1;
            }
        });
    });

    document.querySelectorAll('.products-category-tab').forEach((tab) => {
        const category = tab.dataset.category;
        if (!labels[category]) return;
        tab.textContent = `${labels[category]} (${counts[category] || 0})`;
    });
}

function renderProducts(products = []) {
    const grid = document.getElementById('products-catalog-grid');
    if (!grid) return;

    updateProductCategoryTabCounts(products);

    if (!products.length) {
        grid.innerHTML = `
            <div class="project-card product-catalog-card project-card-loading">
                <div class="project-card-inner">
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">Products coming soon</h3>
                        </div>
                        <p class="project-card-description">There are no products available right now.</p>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    grid.innerHTML = products.map((product) => {
        const tagsMarkup = (product.tags || [])
            .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
            .join('');
        const categories = (product.categories || []).join(' ');

        return `
            <div class="project-card product-catalog-card" data-category="${escapeHtml(categories)}">
                <div class="project-card-inner">
                    <div class="project-card-image">
                        <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.image_alt || product.title)}" loading="lazy">
                        <div class="project-overlay"></div>
                    </div>
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">${escapeHtml(product.title)}</h3>
                            <div class="project-card-icon">
                                <i class="${escapeHtml(product.icon_class)}"></i>
                            </div>
                        </div>
                        <p class="project-card-description">${escapeHtml(product.description)}</p>
                        <div class="project-card-tags">${tagsMarkup}</div>
                        <div class="product-badge">${escapeHtml(product.badge_text)}</div>
                        <button class="project-link product-demo-link" type="button">
                            <span>Request Demo</span>
                            <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

async function loadProductsCatalog() {
    const grid = document.getElementById('products-catalog-grid');
    if (!grid || typeof API_BASE_URL === 'undefined') return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/products`);
        const result = await response.json();

        if (!response.ok || !result.ok) {
            throw new Error(result.error || 'Could not load products.');
        }

        renderProducts(result.products || []);
    } catch (error) {
        console.error('Products catalog load failed:', error);
        grid.innerHTML = `
            <div class="project-card product-catalog-card project-card-loading">
                <div class="project-card-inner">
                    <div class="project-card-content">
                        <div class="project-card-header">
                            <h3 class="project-card-title">Could not load products</h3>
                        </div>
                        <p class="project-card-description">Please refresh the page and try again.</p>
                    </div>
                </div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', loadProductsCatalog);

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

function renderTestimonials(testimonials = []) {
    const slider = document.getElementById('testimonials-slider');
    if (!slider) return;

    if (!testimonials.length) {
        slider.innerHTML = `
            <div class="testimonial-slide testimonial-slide-loading">
                <div class="testimonial_box">
                    <div class="testimonial_box-inner">
                        <div class="testimonial_box-top">
                            <div class="testimonial_box-text">
                                <p>No testimonials available right now.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    slider.innerHTML = testimonials.map((testimonial) => `
        <div class="testimonial-slide">
            <div class="testimonial_box">
                <div class="testimonial_box-inner">
                    <div class="testimonial_box-top">
                        <div class="testimonial_box-icon">
                            <i class="fas fa-quote-right"></i>
                        </div>
                        <div class="testimonial_box-text">
                            <p>${escapeHtml(testimonial.quote)}</p>
                        </div>
                        <div class="testimonial_box-img">
                            <img src="${escapeHtml(testimonial.avatar_url)}" alt="${escapeHtml(testimonial.avatar_alt || testimonial.name)}" loading="lazy">
                        </div>
                        <div class="testimonial_box-name">
                            <h4>${escapeHtml(testimonial.name)}</h4>
                        </div>
                        <div class="testimonial_box-job">
                            <p>${escapeHtml(testimonial.role)}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    document.dispatchEvent(new CustomEvent('testimonials:rendered'));
}

async function loadTestimonials() {
    const slider = document.getElementById('testimonials-slider');
    if (!slider || typeof API_BASE_URL === 'undefined') return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/testimonials`);
        const result = await response.json();

        if (!response.ok || !result.ok) {
            throw new Error(result.error || 'Could not load testimonials.');
        }

        renderTestimonials(result.testimonials || []);
    } catch (error) {
        console.error('Testimonials load failed:', error);
        slider.innerHTML = `
            <div class="testimonial-slide testimonial-slide-loading">
                <div class="testimonial_box">
                    <div class="testimonial_box-inner">
                        <div class="testimonial_box-top">
                            <div class="testimonial_box-text">
                                <p>Could not load testimonials right now.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

document.addEventListener('DOMContentLoaded', loadTestimonials);

let testimonialRotationTimer = null;

function initTestimonialsSlider() {
    const slider = document.getElementById('testimonials-slider');
    const prevBtn = document.getElementById('testimonials-prev');
    const nextBtn = document.getElementById('testimonials-next');
    const testimonialSlides = document.querySelectorAll('.testimonial-slide:not(.testimonial-slide-loading)');
    if (!slider) return;

    if (!testimonialSlides.length) return;

    let currentTestimonialIndex = 0;
    const totalTestimonials = testimonialSlides.length;

    function clearAutoRotate() {
        if (testimonialRotationTimer) {
            clearInterval(testimonialRotationTimer);
            testimonialRotationTimer = null;
        }
    }

    function startAutoRotate() {
        if (totalTestimonials < 2) return;
        clearAutoRotate();
        testimonialRotationTimer = setInterval(() => {
            currentTestimonialIndex = (currentTestimonialIndex + 1) % totalTestimonials;
            updateTestimonialPositions();
        }, 7000);
    }

    clearAutoRotate();

    function updateTestimonialPositions() {
        testimonialSlides.forEach((slide, index) => {
            slide.classList.remove('left-slide', 'middle-slide', 'right-slide', 'is-hidden');

            if (index === currentTestimonialIndex) {
                slide.classList.add('middle-slide');
                slide.setAttribute('aria-hidden', 'false');
            } else {
                slide.classList.add('is-hidden');
                slide.setAttribute('aria-hidden', 'true');
            }
        });
    }

    updateTestimonialPositions();

    if (totalTestimonials < 2) {
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        return;
    }

    if (prevBtn) prevBtn.disabled = false;
    if (nextBtn) nextBtn.disabled = false;

    function goToNextTestimonial() {
        currentTestimonialIndex = (currentTestimonialIndex + 1) % totalTestimonials;
        updateTestimonialPositions();
    }

    function goToPrevTestimonial() {
        currentTestimonialIndex = (currentTestimonialIndex - 1 + totalTestimonials) % totalTestimonials;
        updateTestimonialPositions();
    }

    let touchStartX = 0;
    const swipeThreshold = 45;

    if (slider._testimonialTouchStartHandler) {
        slider.removeEventListener('touchstart', slider._testimonialTouchStartHandler);
    }
    if (slider._testimonialTouchEndHandler) {
        slider.removeEventListener('touchend', slider._testimonialTouchEndHandler);
    }

    slider._testimonialTouchStartHandler = (event) => {
        touchStartX = event.changedTouches[0].clientX;
    };

    slider._testimonialTouchEndHandler = (event) => {
        const touchEndX = event.changedTouches[0].clientX;
        const deltaX = touchEndX - touchStartX;

        if (Math.abs(deltaX) < swipeThreshold) return;

        if (deltaX < 0) {
            goToNextTestimonial();
        } else {
            goToPrevTestimonial();
        }

        startAutoRotate();
    };

    slider.addEventListener('touchstart', slider._testimonialTouchStartHandler, { passive: true });
    slider.addEventListener('touchend', slider._testimonialTouchEndHandler, { passive: true });

    if (prevBtn) {
        if (prevBtn._testimonialClickHandler) {
            prevBtn.removeEventListener('click', prevBtn._testimonialClickHandler);
        }
        prevBtn._testimonialClickHandler = () => {
            goToPrevTestimonial();
            startAutoRotate();
        };
        prevBtn.addEventListener('click', prevBtn._testimonialClickHandler);
    }

    if (nextBtn) {
        if (nextBtn._testimonialClickHandler) {
            nextBtn.removeEventListener('click', nextBtn._testimonialClickHandler);
        }
        nextBtn._testimonialClickHandler = () => {
            goToNextTestimonial();
            startAutoRotate();
        };
        nextBtn.addEventListener('click', nextBtn._testimonialClickHandler);
    }

    startAutoRotate();
}

document.addEventListener('DOMContentLoaded', initTestimonialsSlider);
document.addEventListener('testimonials:rendered', initTestimonialsSlider);

document.addEventListener('DOMContentLoaded', function() {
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
function updateBodyScrollLock() {
    const contactModal = document.getElementById('contact-modal');
    const productsModal = document.getElementById('products-modal');
    const projectModal = document.getElementById('project-modal');
    const isContactOpen = contactModal && contactModal.style.display === 'block';
    const isProductsOpen = productsModal && productsModal.style.display === 'block';
    const isProjectOpen = projectModal && projectModal.style.display === 'block';
    const shouldLock = Boolean(isContactOpen || isProductsOpen || isProjectOpen);
    const wasLocked = document.body.classList.contains('modal-open');

    if (shouldLock && !wasLocked) {
        lockedScrollY = window.scrollY || window.pageYOffset || 0;
        document.body.style.top = `-${lockedScrollY}px`;
    }

    document.body.classList.toggle('modal-open', shouldLock);
    document.documentElement.classList.toggle('modal-open', shouldLock);

    if (!shouldLock && wasLocked) {
        document.body.style.top = '';
        window.scrollTo(0, lockedScrollY);
    }
}

function openContactModal() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.style.display = 'block';
        updateBodyScrollLock();
    }
}

function closeContactModal() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.style.display = 'none';
        updateBodyScrollLock();
    }
}

function openProductsModal() {
    const modal = document.getElementById('products-modal');
    if (modal) {
        modal.style.display = 'block';
    }

    const tabs = document.querySelectorAll('.products-category-tab');
    const cards = document.querySelectorAll('.product-catalog-card');

    tabs.forEach(tab => tab.classList.remove('is-active'));
    const topPicksTab = document.querySelector('.products-category-tab[data-category="all"]');
    if (topPicksTab) {
        topPicksTab.classList.add('is-active');
    }

    cards.forEach(card => card.classList.remove('is-hidden'));
    updateBodyScrollLock();
}

function closeProductsModal() {
    const modal = document.getElementById('products-modal');
    if (modal) {
        modal.style.display = 'none';
        updateBodyScrollLock();
    }
}

// New Responsive Navigation
document.addEventListener('DOMContentLoaded', function() {
    const navButtons = document.querySelectorAll('[data-section]');
    const navMenu = document.querySelector('.navbar-menu');
    const hamburger = document.querySelector('.hamburger');
    const contactBtn = document.getElementById('contact-btn');
    const productsBtn = document.getElementById('products-btn');
    const modalClose = document.querySelector('.contact-modal-close');
    const contactModal = document.getElementById('contact-modal');
    const productsModal = document.getElementById('products-modal');
    const productsModalClose = document.querySelector('.products-modal-close');
    const projectModal = document.getElementById('project-modal');
    const projectModalClose = document.querySelector('.project-modal-close');
    const projectModalContactBtn = document.querySelector('.project-modal-contact-btn');
    const productCategoryTabs = document.querySelectorAll('.products-category-tab');

    function closeMobileMenu() {
        if (navMenu) {
            const alpineEl = navMenu.__x;
            if (alpineEl && alpineEl.$data) {
                alpineEl.$data.navigationOpen = false;
            }
        }
    }


    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.dataset.section;
            
            // If Contact button, open modal instead of scrolling
            if (sectionId === 'contact') {
                openContactModal();
                closeMobileMenu();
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
                
                closeMobileMenu();
            }
        });
    });

    if (productsBtn) {
        productsBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openProductsModal();
            closeMobileMenu();
        });
    }
    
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

    if (productsModalClose) {
        productsModalClose.addEventListener('click', function() {
            closeProductsModal();
        });
    }

    if (projectModalClose) {
        projectModalClose.addEventListener('click', function() {
            closeProjectModal();
        });
    }

    if (projectModalContactBtn) {
        projectModalContactBtn.addEventListener('click', function() {
            closeProjectModal();
            openContactModal();
        });
    }


    // Close modal when clicking outside the modal content
    if (contactModal) {
        window.addEventListener('click', function(event) {
            if (event.target === contactModal) {
                closeContactModal();
            }
            if (event.target === productsModal) {
                closeProductsModal();
            }
            if (event.target === projectModal) {
                closeProjectModal();
            }
        });
    }

    document.addEventListener('click', function(e) {
        // Handle explicit "View Project" button clicks
        const projectTrigger = e.target.closest('.project-details-trigger');
        if (projectTrigger) {
            const projectIndex = Number(projectTrigger.dataset.projectIndex);
            const project = featuredProjectsCache[projectIndex];
            if (!project) return;

            e.preventDefault();
            openProjectModal(project);
            return;
        }

        // Handle clicks on the entire project card (but not on the button)
        const projectCard = e.target.closest('.project-card:not(.product-catalog-card)');
        if (!projectCard || e.target.closest('.project-details-trigger')) return;

        const cardProjectIndex = Number(projectCard.dataset.project) - 1;
        const cardProject = featuredProjectsCache[cardProjectIndex];
        if (!cardProject) return;

        openProjectModal(cardProject);
    });

    document.addEventListener('click', function(e) {
        const liveProjectLink = e.target.closest('#project-modal-live-link[aria-disabled="true"]');
        if (!liveProjectLink) return;

        e.preventDefault();
    });

    document.addEventListener('click', function(e) {
        const productDemoLink = e.target.closest('.product-demo-link');
        if (!productDemoLink) return;

        e.preventDefault();
        closeProductsModal();
        openContactModal();
    });

    productCategoryTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const selectedCategory = this.dataset.category;
            const productCatalogCards = document.querySelectorAll('.product-catalog-card');
            const productCategoryTabs = document.querySelectorAll('.products-category-tab');

            productCategoryTabs.forEach(item => item.classList.remove('is-active'));
            this.classList.add('is-active');

            let visibleCount = 0;

            productCatalogCards.forEach(card => {
                if (selectedCategory === 'all') {
                    card.classList.remove('is-hidden');
                    visibleCount++;
                    return;
                }

                const cardCategories = (card.dataset.category || '')
                    .toLowerCase()
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean);

                if (cardCategories.includes(selectedCategory)) {
                    card.classList.remove('is-hidden');
                    visibleCount++;
                } else {
                    card.classList.add('is-hidden');
                }
            });

            // Failsafe: if no card matches, show all cards.
            if (visibleCount === 0) {
                productCatalogCards.forEach(card => card.classList.remove('is-hidden'));
                const topPicksTab = document.querySelector('.products-category-tab[data-category="all"]');
                productCategoryTabs.forEach(item => item.classList.remove('is-active'));
                if (topPicksTab) {
                    topPicksTab.classList.add('is-active');
                }
            }
        });
    });

    if (window.location.hash === '#products-modal') {
        openProductsModal();
        history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeProductsModal();
            closeContactModal();
            closeProjectModal();
        }
    });
    
    // Form submission
    const contactForm = document.getElementById('contact_form');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const submitButton = this.querySelector('#form_button');
            const originalLabel = submitButton ? submitButton.value : '';
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.value = 'Sending...';
            }

            const payload = {
                name: this.querySelector('#name_input')?.value || '',
                email: this.querySelector('#email_input')?.value || '',
                country_code: this.querySelector('#country_code_input')?.value || '',
                telephone: this.querySelector('#telephone_input')?.value || '',
                subject: this.querySelector('#subject_input')?.value || '',
                message: this.querySelector('#message_input')?.value || '',
                sourcePage: window.location.pathname.split('/').pop() || 'index.html',
                sourceContext: 'contact_form'
            };

            try {
                const response = await fetch(`${API_BASE_URL}/api/contact`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (!response.ok || !result.ok) {
                    throw new Error(result.error || 'Failed to submit form.');
                }

                closeContactModal();
                this.reset();
                alert('Thanks! Your message has been received.');
            } catch (error) {
                console.error('Contact form submission failed:', error);
                alert(error.message || 'Could not send message right now. Please try again.');
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.value = originalLabel || 'Send Message';
                }
            }
        });
    }
    
    // Hamburger active state is managed by Alpine (`navigationOpen`)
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

// Cookie Consent Management
class CookieConsent {
    constructor() {
        this.banner = document.getElementById('cookie-consent-banner');
        this.acceptBtn = document.getElementById('cookie-accept');
        this.declineBtn = document.getElementById('cookie-decline');
        this.cookieKey = 'faruk_cookie_consent';
        this.init();
    }

    init() {
        // Check if user has already made a choice
        if (!this.hasConsentChoice()) {
            this.showBanner();
        }

        // Add event listeners
        this.acceptBtn.addEventListener('click', () => this.acceptCookies());
        this.declineBtn.addEventListener('click', () => this.declineCookies());
    }

    hasConsentChoice() {
        return localStorage.getItem(this.cookieKey) !== null;
    }

    showBanner() {
        if (this.banner) {
            this.banner.classList.add('show');
        }
    }

    hideBanner() {
        if (this.banner) {
            this.banner.classList.remove('show');
        }
    }

    acceptCookies() {
        localStorage.setItem(this.cookieKey, JSON.stringify({
            status: 'accepted',
            timestamp: new Date().toISOString()
        }));
        
        // Enable analytics cookies, marketing cookies, etc.
        this.enableCookies();
        this.hideBanner();
    }

    declineCookies() {
        localStorage.setItem(this.cookieKey, JSON.stringify({
            status: 'declined',
            timestamp: new Date().toISOString()
        }));
        
        // Disable non-essential cookies
        this.disableCookies();
        this.hideBanner();
    }

    enableCookies() {
        // Enable analytics, marketing, and other non-essential cookies
        console.log('Cookies enabled');
        // You can add your tracking code here (Google Analytics, etc.)
    }

    disableCookies() {
        // Disable non-essential cookies
        console.log('Cookies declined - only essential cookies active');
    }

    resetConsent() {
        localStorage.removeItem(this.cookieKey);
        this.showBanner();
    }
}

// Initialize Cookie Consent on page load
document.addEventListener('DOMContentLoaded', () => {
    new CookieConsent();
});

// Preload animation on page load
window.addEventListener('load', () => {
    document.body.style.opacity = '1';
});

