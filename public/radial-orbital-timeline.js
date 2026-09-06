/**
 * Radial Orbital Timeline Component
 * Vanilla JavaScript implementation for project timeline visualization
 */

class RadialOrbitalTimeline {
    constructor(options = {}) {
        this.containerId = options.containerId || 'radial-timeline';
        this.container = document.getElementById(this.containerId);
        
        if (!this.container) {
            console.error('Container not found:', this.containerId);
            return;
        }

        this.projectData = options.projectData || [];
        this.rotationAngle = 0;
        this.autoRotate = true;
        this.expandedItemId = null;
        this.animationFrameId = null;

        // Color scheme: Purple to Cyan gradient
        this.colors = {
            primary: '#7C3AED',
            secondary: '#06B6D4',
            accent: '#0E7490',
            dark: '#0a0e27',
            white: '#FFFFFF'
        };

        this.init();
    }

    init() {
        this.createTimeline();
        this.setupEventListeners();
        this.animate();
    }

    createTimeline() {
        this.container.innerHTML = `
            <div class="orbital-container">
                <div class="orbital-center">
                    <div class="center-orb"></div>
                    <div class="center-ring"></div>
                </div>
                <div class="orbital-track" id="orbital-track"></div>
            </div>
        `;

        const orbitTrack = this.container.querySelector('#orbital-track');
        
        this.projectData.forEach((project, index) => {
            const nodeElement = this.createNodeElement(project, index);
            orbitTrack.appendChild(nodeElement);
        });
    }

    createNodeElement(project, index) {
        const node = document.createElement('div');
        node.className = 'orbital-node';
        node.dataset.projectId = project.id;
        node.dataset.index = index;

        const iconClass = this.getIconClass(project.category);

        node.innerHTML = `
            <div class="node-outer-ring"></div>
            <div class="node-inner">
                <div class="node-icon">
                    <i class="${iconClass}"></i>
                </div>
            </div>
            <div class="node-label">${project.title}</div>
            <div class="node-popup hidden" id="popup-${project.id}">
                <div class="popup-header">
                    <span class="popup-title">${project.title}</span>
                    <span class="popup-date">${project.date}</span>
                </div>
                <div class="popup-status">
                    <span class="status-badge status-${project.status}">${this.formatStatus(project.status)}</span>
                </div>
                <p class="popup-description">${project.description}</p>
                <div class="popup-tags">
                    ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        `;

        node.addEventListener('click', (e) => this.toggleNodeExpanded(project.id, e));
        node.addEventListener('mouseenter', () => {
            this.autoRotate = false;
            this.onNodeHover(project.id);
        });
        node.addEventListener('mouseleave', () => {
            if (!this.expandedItemId) {
                this.autoRotate = true;
            }
        });

        return node;
    }

    getIconClass(category) {
        const iconMap = {
            'analytics': 'fas fa-chart-line',
            'mobile': 'fas fa-mobile-alt',
            'ecommerce': 'fas fa-shopping-cart',
            'data': 'fas fa-database',
            'web': 'fas fa-code',
            'ai': 'fas fa-brain'
        };
        return iconMap[category] || 'fas fa-star';
    }

    formatStatus(status) {
        const statusMap = {
            'completed': 'COMPLETE',
            'in-progress': 'IN PROGRESS',
            'pending': 'PENDING'
        };
        return statusMap[status] || status;
    }

    toggleNodeExpanded(projectId, event) {
        event.stopPropagation();

        if (this.expandedItemId === projectId) {
            this.collapseNode();
        } else {
            this.expandNode(projectId);
        }
    }

    expandNode(projectId) {
        if (this.expandedItemId) {
            this.collapseNode();
        }

        this.expandedItemId = projectId;
        this.autoRotate = false;

        const nodeElement = this.container.querySelector(`[data-project-id="${projectId}"]`);
        const popup = document.getElementById(`popup-${projectId}`);

        if (nodeElement) {
            nodeElement.classList.add('expanded');
        }
        if (popup) {
            popup.classList.remove('hidden');
        }
    }

    collapseNode() {
        if (!this.expandedItemId) return;

        const nodeElement = this.container.querySelector(`[data-project-id="${this.expandedItemId}"]`);
        const popup = document.getElementById(`popup-${this.expandedItemId}`);

        if (nodeElement) {
            nodeElement.classList.remove('expanded');
        }
        if (popup) {
            popup.classList.add('hidden');
        }

        this.expandedItemId = null;
        this.autoRotate = true;
    }

    onNodeHover(projectId) {
        // Add glow effect to related nodes if needed
        const nodes = this.container.querySelectorAll('.orbital-node');
        nodes.forEach(node => {
            if (node.dataset.projectId != projectId) {
                node.classList.add('dimmed');
            }
        });
    }

    calculatePosition(index, total) {
        const angle = ((index / total) * 360 + this.rotationAngle) % 360;
        const radius = 150;
        const radian = (angle * Math.PI) / 180;

        const x = radius * Math.cos(radian);
        const y = radius * Math.sin(radian);

        return { x, y, angle };
    }

    animate = () => {
        if (this.autoRotate && !this.expandedItemId) {
            this.rotationAngle += 0.3;
            this.rotationAngle %= 360;
        }

        this.updateNodePositions();
        this.animationFrameId = requestAnimationFrame(this.animate);
    }

    updateNodePositions() {
        const nodes = this.container.querySelectorAll('.orbital-node');
        const total = nodes.length;

        nodes.forEach((node, index) => {
            const position = this.calculatePosition(index, total);
            node.style.transform = `translate(${position.x}px, ${position.y}px)`;

            // Calculate z-index and opacity based on angle
            const zIndex = Math.round(100 + 50 * Math.cos((position.angle * Math.PI) / 180));
            const opacity = Math.max(0.4, Math.min(1, 0.4 + 0.6 * ((1 + Math.sin((position.angle * Math.PI) / 180)) / 2)));

            node.style.zIndex = zIndex;
            node.style.opacity = opacity;
        });
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.orbital-node')) {
                this.collapseNode();
            }
        });
    }

    dispose() {
        cancelAnimationFrame(this.animationFrameId);
    }
}

// Export for use
window.RadialOrbitalTimeline = RadialOrbitalTimeline;
