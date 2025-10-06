/**
 * Saveur Restaurant Website JavaScript
 * Handles mobile navigation, smooth scrolling, and interactive features
 */

// DOM Content Loaded Event Listener
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality once DOM is ready
    initializeNavigation();
    initializeSmoothScrolling();
    initializeScrollEffects();
    initializeAccessibility();
    initializeImageHandling();
    initializeColorContrastEnhancements();
});

/**
 * Mobile Navigation Functionality
 * Handles hamburger menu toggle and responsive navigation
 */
function initializeNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Return early if elements don't exist
    if (!navToggle || !navMenu) {
        return;
    }
    
    // Toggle mobile menu function
    function toggleMobileMenu() {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        
        // Toggle menu state
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = !isExpanded ? 'hidden' : '';
        
        // Add/remove event listener for clicks outside menu
        if (!isExpanded) {
            document.addEventListener('click', handleOutsideClick);
        } else {
            document.removeEventListener('click', handleOutsideClick);
        }
    }
    
    // Handle clicks outside the mobile menu
    function handleOutsideClick(event) {
        const isClickInsideNav = navToggle.contains(event.target) || navMenu.contains(event.target);
        
        if (!isClickInsideNav) {
            closeMobileMenu();
        }
    }
    
    // Close mobile menu
    function closeMobileMenu() {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
        document.removeEventListener('click', handleOutsideClick);
    }
    
    // Event listeners
    navToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMobileMenu();
    });
    
    // Close mobile menu when navigation link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            // Small delay to allow smooth scroll to start
            setTimeout(closeMobileMenu, 100);
        });
    });
    
    // Close mobile menu on window resize if open
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // Handle keyboard navigation
    navToggle.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMobileMenu();
        }
    });
}

/**
 * Smooth Scrolling for Navigation Links
 * Provides smooth scroll behavior for internal anchor links
 */
function initializeSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Handle empty hash or just '#'
            if (href === '#' || href === '') {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
                return;
            }
            
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                // Calculate offset for fixed header
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update browser URL without jumping
                history.pushState(null, null, href);
                
                // Set focus to target element for accessibility
                targetElement.setAttribute('tabindex', '-1');
                targetElement.focus();
                
                // Remove tabindex after focus
                setTimeout(() => {
                    targetElement.removeAttribute('tabindex');
                }, 100);
            }
        });
    });
}

/**
 * Scroll Effects and Header Behavior
 * Handles header transparency and scroll-based effects
 */
function initializeScrollEffects() {
    const header = document.querySelector('.header');
    let lastScrollTop = 0;
    let ticking = false;
    
    if (!header) return;
    
    // Throttled scroll handler for better performance
    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add/remove scrolled class based on scroll position
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScrollTop = scrollTop;
        ticking = false;
    }
    
    // Request animation frame for smooth performance
    function requestScrollUpdate() {
        if (!ticking) {
            requestAnimationFrame(handleScroll);
            ticking = true;
        }
    }
    
    // Add scroll event listener
    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    
    // Add CSS for scrolled header state
    const style = document.createElement('style');
    style.textContent = `
        .header.scrolled {
            background-color: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
        }
        
        @supports not (backdrop-filter: blur(10px)) {
            .header.scrolled {
                background-color: rgba(255, 255, 255, 0.98);
            }
        }
    `;
    document.head.appendChild(style);
}

/**
 * Image Handling and Accessibility
 * Manages image loading, error states, and lazy loading
 */
function initializeImageHandling() {
    // Handle image loading states
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        // Add loading class initially
        img.classList.add('loading');
        
        // Handle successful image load
        img.addEventListener('load', function() {
            this.classList.remove('loading');
            this.classList.add('loaded');
        });
        
        // Handle image load errors
        img.addEventListener('error', function() {
            this.classList.remove('loading');
            this.classList.add('error');
            
            // Create fallback content
            const fallback = document.createElement('div');
            fallback.className = 'image-fallback';
            fallback.innerHTML = `
                <span class="fallback-icon">🖼️</span>
                <span class="fallback-text">Image not available</span>
            `;
            fallback.setAttribute('role', 'img');
            fallback.setAttribute('aria-label', this.alt || 'Image placeholder');
            
            this.parentNode.insertBefore(fallback, this);
            this.style.display = 'none';
        });
        
        // Optimize loading for images above the fold
        if (img.loading !== 'lazy') {
            img.loading = 'eager';
        }
    });
    
    // Implement intersection observer for lazy loading
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.loading = 'eager';
                    observer.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }
    
    // Add image placeholder styles
    const style = document.createElement('style');
    style.textContent = `
        .image-fallback {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background-color: #f5f5f5;
            border: 2px dashed #cccccc;
            border-radius: 8px;
            padding: 2rem;
            text-align: center;
            color: #666666;
            min-height: 200px;
        }
        
        .fallback-icon {
            font-size: 3rem;
            margin-bottom: 1rem;
            opacity: 0.6;
        }
        
        .fallback-text {
            font-size: 1rem;
            font-weight: 500;
        }
        
        img.loading {
            opacity: 0.6;
            transition: opacity 0.3s ease;
        }
        
        img.loaded {
            opacity: 1;
        }
        
        img.error {
            display: none;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Color Contrast and Accessibility Enhancements
 * Provides enhanced accessibility features and contrast adjustments
 */
function initializeColorContrastEnhancements() {
    // Check for user's color scheme preference
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Apply high contrast mode if preferred
    function applyHighContrast(enable) {
        const root = document.documentElement;
        if (enable) {
            root.classList.add('high-contrast');
        } else {
            root.classList.remove('high-contrast');
        }
    }
    
    // Apply reduced motion if preferred
    function applyReducedMotion(enable) {
        const root = document.documentElement;
        if (enable) {
            root.classList.add('reduced-motion');
        } else {
            root.classList.remove('reduced-motion');
        }
    }
    
    // Initial application
    applyHighContrast(prefersHighContrast.matches);
    applyReducedMotion(prefersReducedMotion.matches);
    
    // Listen for changes
    prefersHighContrast.addListener(e => applyHighContrast(e.matches));
    prefersReducedMotion.addListener(e => applyReducedMotion(e.matches));
    
    // Add enhanced focus management
    enhanceFocusManagement();
    
    // Add keyboard shortcuts for accessibility
    addAccessibilityKeyboardShortcuts();
    
    // Add custom CSS for enhanced accessibility
    const style = document.createElement('style');
    style.textContent = `
        /* High contrast mode */
        .high-contrast {
            --color-orange: #ff8800;
            --color-text-primary: #000000;
            --color-text-secondary: #000000;
        }
        
        .high-contrast .btn-primary {
            background-color: #000000;
            border-color: #000000;
            color: #ffffff;
        }
        
        .high-contrast .btn-secondary {
            background-color: #ffffff;
            border-color: #000000;
            color: #000000;
        }
        
        /* Reduced motion mode */
        .reduced-motion *,
        .reduced-motion *::before,
        .reduced-motion *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
        
        /* Enhanced focus indicators */
        .enhanced-focus *:focus {
            outline: 3px solid #0066cc !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 0 2px #ffffff, 0 0 0 5px #0066cc !important;
        }
        
        /* Screen reader announcements */
        .sr-announcement {
            position: absolute;
            left: -10000px;
            width: 1px;
            height: 1px;
            overflow: hidden;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Enhanced Focus Management
 * Provides better focus handling for keyboard navigation
 */
function enhanceFocusManagement() {
    let isKeyboardNavigation = false;
    
    // Detect keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            isKeyboardNavigation = true;
            document.body.classList.add('keyboard-navigation');
        }
    });
    
    // Detect mouse navigation
    document.addEventListener('mousedown', function() {
        isKeyboardNavigation = false;
        document.body.classList.remove('keyboard-navigation');
    });
    
    // Enhanced focus trap for mobile menu
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    
    if (navMenu && navToggle) {
        navToggle.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                e.preventDefault();
                closeMobileMenu();
                this.focus();
            }
        });
        
        // Focus trap within mobile menu
        navMenu.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeMobileMenu();
                navToggle.focus();
            }
            
            if (e.key === 'Tab') {
                const focusableElements = this.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                
                if (e.shiftKey && document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                } else if (!e.shiftKey && document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        });
    }
}

/**
 * Accessibility Keyboard Shortcuts
 * Provides keyboard shortcuts for common accessibility features
 */
function addAccessibilityKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Alt + 1: Skip to main content
        if (e.altKey && e.key === '1') {
            e.preventDefault();
            const main = document.querySelector('#main, main, .main');
            if (main) {
                main.focus();
                main.scrollIntoView({ behavior: 'smooth' });
                announceToScreenReader('Skipped to main content');
            }
        }
        
        // Alt + 2: Skip to navigation
        if (e.altKey && e.key === '2') {
            e.preventDefault();
            const nav = document.querySelector('nav, .nav');
            if (nav) {
                const firstLink = nav.querySelector('a, button');
                if (firstLink) {
                    firstLink.focus();
                    announceToScreenReader('Skipped to navigation');
                }
            }
        }
        
        // Alt + H: Toggle high contrast (for demonstration)
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            document.documentElement.classList.toggle('high-contrast');
            const isHighContrast = document.documentElement.classList.contains('high-contrast');
            announceToScreenReader(`High contrast mode ${isHighContrast ? 'enabled' : 'disabled'}`);
        }
    });
}

/**
 * Screen Reader Announcements
 * Provides announcements for screen readers
 */
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-announcement';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    // Remove after announcement
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

/**
 * Accessibility Enhancements
 * Improves keyboard navigation and screen reader support
 */
function initializeAccessibility() {
    // Skip to main content link
    createSkipLink();
    
    // Enhanced keyboard navigation for buttons and links
    enhanceKeyboardNavigation();
    
    // Announce page changes for screen readers
    announcePageChanges();
}

/**
 * Create skip to main content link for accessibility
 */
function createSkipLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    
    // Add skip link styles
    const style = document.createElement('style');
    style.textContent = `
        .skip-link {
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--color-anthracite-dark);
            color: var(--color-white);
            padding: 8px;
            text-decoration: none;
            border-radius: 0 0 4px 4px;
            z-index: 1001;
            transition: top 0.3s;
        }
        
        .skip-link:focus {
            top: 0;
        }
    `;
    document.head.appendChild(style);
    
    // Insert skip link as first element in body
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add id to main content if it doesn't exist
    const main = document.querySelector('.main');
    if (main && !main.id) {
        main.id = 'main';
    }
}

/**
 * Enhance keyboard navigation for interactive elements
 */
function enhanceKeyboardNavigation() {
    const interactiveElements = document.querySelectorAll('button, a, [tabindex]');
    
    interactiveElements.forEach(element => {
        // Add visual feedback for keyboard focus
        element.addEventListener('focus', function() {
            this.classList.add('keyboard-focused');
        });
        
        element.addEventListener('blur', function() {
            this.classList.remove('keyboard-focused');
        });
        
        // Remove focus class on mouse interaction
        element.addEventListener('mousedown', function() {
            this.classList.remove('keyboard-focused');
        });
    });
    
    // Add keyboard focus styles
    const style = document.createElement('style');
    style.textContent = `
        .keyboard-focused {
            outline: 2px solid var(--color-orange) !important;
            outline-offset: 2px !important;
        }
    `;
    document.head.appendChild(style);
}

/**
 * Announce page changes for screen readers
 */
function announcePageChanges() {
    // Create live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    
    // Add screen reader only styles
    const style = document.createElement('style');
    style.textContent = `
        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(liveRegion);
    
    // Announce navigation changes
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            const targetText = this.textContent;
            setTimeout(() => {
                liveRegion.textContent = `Navigated to ${targetText} section`;
            }, 500);
        });
    });
}

/**
 * Utility Functions
 */

// Debounce function for performance optimization
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction() {
        const context = this;
        const args = arguments;
        
        const later = function() {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };
        
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        
        if (callNow) func.apply(context, args);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Error Handling and Fallbacks
 */

// Global error handler for graceful degradation
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    
    // Ensure basic functionality works even if JS fails
    const navMenu = document.getElementById('nav-menu');
    if (navMenu) {
        navMenu.style.display = 'flex';
        navMenu.style.position = 'static';
        navMenu.style.flexDirection = 'row';
    }
});

// Ensure mobile menu is properly closed on page load
window.addEventListener('load', function() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
});

/**
 * Performance Optimizations
 */

// Preload critical resources
function preloadCriticalResources() {
    // Preload font if using web fonts
    const fontPreload = document.createElement('link');
    fontPreload.rel = 'preload';
    fontPreload.as = 'font';
    fontPreload.type = 'font/woff2';
    fontPreload.crossOrigin = 'anonymous';
    
    // Add to head if font URL is available
    // document.head.appendChild(fontPreload);
}

// Initialize performance optimizations
preloadCriticalResources();

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initializeNavigation,
        initializeSmoothScrolling,
        initializeScrollEffects,
        initializeImageHandling,
        initializeColorContrastEnhancements,
        enhanceFocusManagement,
        announceToScreenReader,
        debounce,
        throttle
    };
}