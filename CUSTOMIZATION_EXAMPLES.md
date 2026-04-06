# Projects Section - Customization Examples

## Adding a New Project Card

### Step 1: Basic Card Template
Copy this HTML and paste it inside `.projects-grid`:

```html
<div class="project-card" data-project="7">
    <div class="project-card-inner">
        <div class="project-card-image">
            <img src="https://images.unsplash.com/photo-YOUR-IMAGE-ID?w=600&h=400&fit=crop" alt="Your Project Title" loading="lazy">
            <div class="project-overlay"></div>
        </div>
        <div class="project-card-content">
            <div class="project-card-header">
                <h3 class="project-card-title">Your Project Title</h3>
                <div class="project-card-icon">
                    <i class="fas fa-icon-name"></i>
                </div>
            </div>
            <p class="project-card-description">Brief description of your project and what it accomplishes in 1-2 sentences.</p>
            <div class="project-card-tags">
                <span class="tag">Tech 1</span>
                <span class="tag">Tech 2</span>
                <span class="tag">Tech 3</span>
            </div>
            <a href="your-project-url" class="project-link">
                <span>View Project</span>
                <i class="fas fa-arrow-right"></i>
            </a>
        </div>
    </div>
</div>
```

### Step 2: Customize Each Section

#### Image
```html
<!-- Use real images or Unsplash URLs -->
<img src="https://images.unsplash.com/photo-1234567890?w=600&h=400&fit=crop" alt="Project Name">
```

#### Icon (Choose from Font Awesome)
```html
<!-- Common icons for projects -->
<i class="fas fa-chart-line"></i>       <!-- Analytics -->
<i class="fas fa-mobile-alt"></i>       <!-- Mobile App -->
<i class="fas fa-shopping-cart"></i>    <!-- E-commerce -->
<i class="fas fa-code"></i>             <!-- Development -->
<i class="fas fa-database"></i>         <!-- Backend/Data -->
<i class="fas fa-rocket"></i>           <!-- Startup -->
<i class="fas fa-lock"></i>             <!-- Security -->
<i class="fas fa-user-check"></i>       <!-- Auth/User -->
<i class="fas fa-cloud"></i>            <!-- Cloud/Hosting -->
<i class="fas fa-chart-bar"></i>        <!-- Analytics/Dashboard -->
```

#### Technologies
```html
<!-- Use 2-4 tags per project -->
<span class="tag">React</span>
<span class="tag">Node.js</span>
<span class="tag">MongoDB</span>
<span class="tag">AWS</span>
```

---

## Color Customization

### Change Primary Color (Purple)
In `styles.css`:
```css
:root {
    --primary: #7c3aed;      /* Change from purple to your color */
}
```

### Change Secondary Color (Cyan)
In `styles.css`:
```css
:root {
    --secondary: #06b6d4;    /* Change from cyan to your color */
}
```

### Custom Gradient for Cards
In `styles.css`, find `.project-card-inner`:
```css
.project-card-inner {
    background: rgba(255, 255, 255, 0.03);  /* Change this */
    border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### Tag Colors
In `styles.css`, find `.tag`:
```css
.tag {
    background: rgba(124, 58, 237, 0.15);  /* Tag background */
    border: 1px solid rgba(124, 58, 237, 0.3);  /* Tag border */
    color: #a78bfa;  /* Tag text color */
}
```

---

## Animation Customization

### Change Hover Scale Amount
In `styles.css`:
```css
.project-card:hover .project-card-image img {
    transform: scale(1.08);  /* Change 1.08 to your value (1.1, 1.15, etc) */
}
```

### Change Card Lift Height
In `styles.css`:
```css
.project-card:hover .project-card-inner {
    transform: translateY(-8px);  /* Change -8px to -12px, -6px, etc */
}
```

### Change Animation Speed
In `styles.css`:
```css
.project-card-inner {
    transition: all 0.3s cubic-bezier(0.23, 1, 0.320, 1);
                     ↑
                  Change this (0.2s = faster, 0.5s = slower)
}
```

### Change Image Parallax Intensity
In `projects-interactions.js`:
```javascript
const rotateX = (y - centerY) * 0.02;  // Change 0.02 (0.01 = subtle, 0.05 = intense)
const rotateY = (centerX - x) * 0.02;  // Same here
```

---

## Layout Customization

### Change Grid Columns
In `styles.css`:
```css
@media (max-width: 1200px) {
    .projects-grid {
        grid-template-columns: repeat(2, 1fr);  /* Change 2 to 3, 4, etc */
    }
}
```

### Change Gap Between Cards
In `styles.css`:
```css
.projects-grid {
    gap: 2.5rem;  /* Change this (larger = more space, smaller = less space) */
}
```

### Change Card Image Height
In `styles.css`:
```css
.project-card-image {
    height: 280px;  /* Change this (280px, 350px, 400px, etc) */
}
```

### Change Padding Inside Cards
In `styles.css`:
```css
.project-card-content {
    padding: 2rem;  /* Change this (1.5rem = less, 2.5rem = more) */
}
```

---

## Typography Customization

### Change Title Size
In `styles.css`:
```css
.projects-title {
    font-size: clamp(2rem, 5vw, 3.5rem);
                           ↑
                   Change vw percentage (7vw = larger, 3vw = smaller)
}
```

### Change Description Text
In `styles.css`:
```css
.projects-description {
    font-size: 1.1rem;  /* Change this */
    color: rgba(255, 255, 255, 0.7);  /* Change opacity (0.5 = lighter) */
}
```

### Change Card Title Size
In `styles.css`:
```css
.project-card-title {
    font-size: 1.35rem;  /* Change this (1.2rem = smaller, 1.5rem = larger) */
}
```

---

## Advanced - Custom Theme

### Dark Blue Theme
```css
:root {
    --primary: #1e3a8a;      /* Dark blue */
    --secondary: #0369a1;    /* Light blue */
}

.project-card:hover .project-card-inner {
    border-color: rgba(30, 58, 138, 0.3);
}

.tag {
    background: rgba(30, 58, 138, 0.15);
    border: 1px solid rgba(30, 58, 138, 0.3);
    color: #60a5fa;
}
```

### Green Theme
```css
:root {
    --primary: #059669;      /* Green */
    --secondary: #10b981;    /* Emerald */
}

.project-card-icon {
    background: linear-gradient(135deg, rgba(5, 150, 105, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%);
    color: #34d399;
}
```

### Warm Orange Theme
```css
:root {
    --primary: #ea580c;      /* Orange */
    --secondary: #f97316;    /* Yellow-orange */
}

.projects-new {
    background: linear-gradient(135deg, rgba(234, 88, 12, 0.08) 0%, rgba(249, 115, 22, 0.04) 100%);
}
```

---

## Responsive Customization

### Adjust Mobile Card Height
In `styles.css` (@media max-width: 768px):
```css
.project-card-image {
    height: 220px;  /* Change this for tablet */
}
```

In `styles.css` (@media max-width: 480px):
```css
.project-card-image {
    height: 180px;  /* Change this for mobile */
}
```

### Hide Elements on Mobile
```css
@media (max-width: 480px) {
    .project-card-description {
        display: none;  /* Hide description on mobile */
    }
    
    .tag {
        display: none;  /* Hide tags on mobile */
    }
}
```

### Show Extra Elements on Desktop
```css
@media (min-width: 1200px) {
    .project-card-extended {
        display: block;  /* Show on desktop only */
    }
}
```

---

## Animation Keyframes - Custom Entrance

### Slide In from Left
```css
@keyframes slideInLeft {
    from {
        opacity: 0;
        transform: translateX(-50px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.project-card {
    animation: slideInLeft 0.8s ease-out forwards;
}
```

### Bounce In
```css
@keyframes bounceIn {
    0% { opacity: 0; transform: scale(0.3); }
    50% { opacity: 1; }
    100% { transform: scale(1); }
}

.project-card {
    animation: bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
}
```

### Flip In
```css
@keyframes flipIn {
    from {
        opacity: 0;
        transform: rotateY(90deg);
    }
    to {
        opacity: 1;
        transform: rotateY(0deg);
    }
}
```

---

## JavaScript Customization

### Disable Parallax Effect
In `projects-interactions.js`, comment out:
```javascript
// card.addEventListener('mousemove', (e) => {
//     // parallax code here
// });
```

### Change Animation Delay
In `projects-interactions.js`:
```javascript
gsap.from(card, {
    delay: index * 0.1,  // Change 0.1 (0.05 = faster, 0.2 = slower)
});
```

### Disable Scroll-Triggered Animations
In `projects-interactions.js`:
```javascript
// Comment out this section to disable
// gsap.from(card, {
//     scrollTrigger: { ... }
// });
```

---

## Common Modifications Quick Reference

| Want to... | Where to Change | What to Edit |
|-----------|-----------------|--------------|
| Add project | `index.html` | Add new `.project-card` div |
| Change colors | `styles.css` `:root` | CSS variables |
| Speed up animations | `styles.css` | `transition` times |
| Adjust card width | `styles.css` | `.projects-grid` grid-template-columns |
| Change image height | `styles.css` | `.project-card-image` height |
| Modify hover effect | `styles.css` | `.project-card:hover` |
| Add/remove tags | `index.html` | `.project-card-tags` span elements |
| Change icon | `index.html` | `<i class="fas fa-..."></i>` |

---

**Pro Tips:**
1. Test changes in mobile view (DevTools)
2. Use `transform` and `opacity` for smooth animations
3. Keep animation times under 400ms for snappy feel
4. Use `cubic-bezier` for natural motion
5. Test with real images for accurate performance
6. Keep tag count to 2-4 per project
7. Use descriptive project descriptions (50-80 words)

Happy customizing! 🚀
