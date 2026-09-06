/**
 * About Page Background Initialization
 * Applies shape background to about page sections
 */

document.addEventListener('DOMContentLoaded', () => {
    // Apply shape background to main content sections
    const aboutSection = document.getElementById('about');
    const skillsSection = document.getElementById('skills');
    const workHistorySection = document.getElementById('work-history');

    if (aboutSection) {
        aboutSection.classList.add('about-with-background');
        // Initialize background for about section
        new ShapeBackgroundAnimation({
            containerId: 'about'
        });
    }
    
    if (skillsSection) {
        skillsSection.classList.add('about-with-background');
        // Initialize background for skills section
        new ShapeBackgroundAnimation({
            containerId: 'skills'
        });
    }
    
    if (workHistorySection) {
        workHistorySection.classList.add('about-with-background');
        // Initialize background for work-history section
        new ShapeBackgroundAnimation({
            containerId: 'work-history'
        });
    }
});
