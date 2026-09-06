/**
 * Initialize Radial Orbital Timeline with Project Data
 */

// Project data for your portfolio
const projectData = [
    {
        id: 1,
        title: 'Sales Analytics',
        date: 'Mar 2024',
        description: 'Built comprehensive sales dashboard using Power BI with real-time data visualization and automated reporting.',
        category: 'analytics',
        tags: ['Power BI', 'SQL', 'Data'],
        status: 'completed'
    },
    {
        id: 2,
        title: 'Mobile App',
        date: 'Feb 2024',
        description: 'Developed cross-platform expense tracking mobile application with cloud synchronization.',
        category: 'mobile',
        tags: ['React Native', 'Firebase'],
        status: 'completed'
    },
    {
        id: 3,
        title: 'E-Commerce',
        date: 'Apr 2024',
        description: 'Full-stack e-commerce platform with product management, payments, and inventory tracking.',
        category: 'ecommerce',
        tags: ['React', 'PostgreSQL', 'Node.js'],
        status: 'completed'
    },
    {
        id: 4,
        title: 'Data Pipeline',
        date: 'May 2024',
        description: 'Built automated ETL pipeline for customer segmentation using machine learning models.',
        category: 'data',
        tags: ['Python', 'scikit-learn', 'Airflow'],
        status: 'in-progress'
    },
    {
        id: 5,
        title: 'AI Solutions',
        date: 'Jun 2024',
        description: 'Implemented predictive analytics system for business intelligence and forecasting.',
        category: 'ai',
        tags: ['Python', 'TensorFlow', 'AWS'],
        status: 'pending'
    }
];

// Initialize timeline when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Create container for timeline
    const timelineContainer = document.createElement('div');
    timelineContainer.id = 'radial-timeline';
    
    // Find projects section and insert timeline
    const projectsSection = document.querySelector('.projects .container');
    if (projectsSection) {
        // Insert after subtitle
        const subtitle = projectsSection.querySelector('.section-subtitle');
        if (subtitle) {
            subtitle.insertAdjacentElement('afterend', timelineContainer);
        } else {
            projectsSection.appendChild(timelineContainer);
        }
    }

    // Initialize the timeline with project data
    const timeline = new RadialOrbitalTimeline({
        containerId: 'radial-timeline',
        projectData: projectData
    });

    window.orbitalTimeline = timeline;
});
