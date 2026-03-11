document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // script.js

// 1. Select the elements
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const menuOverlay = document.getElementById('menuOverlay');

// 2. Define the toggle function
function toggleMobileMenu() {
    // Check if the menu is currently active
    const isActive = mobileMenu.classList.contains('active');
    
    if (!isActive) {
        // OPENING THE MENU
        mobileMenu.classList.add('active');
        menuOverlay.classList.add('active');
        menuToggle.classList.add('is-active'); // This turns it RED
    } else {
        // CLOSING THE MENU
        mobileMenu.classList.remove('active');
        menuOverlay.classList.remove('active');
        menuToggle.classList.remove('is-active'); // This turns it back to BLUE
    }
}

// 3. Attach the event listener (Replace the one causing the error)
if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
        e.preventDefault();
        toggleMobileMenu();
    });
}

// 4. Close menu when clicking the overlay
if (menuOverlay) {
    menuOverlay.addEventListener('click', toggleMobileMenu);
}

// Optional: Close menu when clicking a link inside the menu
const navLinks = document.querySelectorAll('.mobile-nav-links a');
navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
});

    // Toggle scroll-snap off when overlays are open. Uses DOM queries so it's safe before modal variable exists.
    function updateSnapDisabled() {
        try {
            const mm = document.getElementById('mobileMenu');
            const md = document.getElementById('quoteModal');
            const anyOpen = (mm && mm.classList.contains('active')) || (md && md.classList.contains('active'));
            if (anyOpen) document.body.classList.add('snap-disabled'); else document.body.classList.remove('snap-disabled');
        } catch (e) {}
    }

    if (menuToggle && mobileMenu && menuIcon) {
        menuToggle.addEventListener('click', () => {
            const willOpen = !mobileMenu.classList.contains('active');
            setMobileOpen(willOpen);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
    // Re-initialize icons for carousel controls
    lucide.createIcons();

    // script.js

const mobileLinks = document.querySelectorAll('.mobile-nav-links a');

mobileLinks.forEach(link => {
    link.addEventListener('click', function() {
        // 1. Remove active class from all links
        mobileLinks.forEach(l => l.classList.remove('active'));
        
        // 2. Add active class to clicked link
        this.classList.add('active');
        
        // 3. Close menu (using the function we created earlier)
        closeMenu();
    });
});

    // Ensure Bootstrap Carousel is active with auto-scroll
    const heroCarousel = document.querySelector('#heroCarousel');
    if (heroCarousel) {
        const carousel = new bootstrap.Carousel(heroCarousel, {
            interval: 5000, // 5 seconds per slide
            ride: 'carousel',
            pause: 'hover'   // Stops auto-scroll when user interacts
        });
    }
});

    // Update Footer Year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Smooth Scroll for anchor links with offset for fixed navbar
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const hash = this.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector(hash);
            if (target) {
                const nav = document.querySelector('.navbar');
                const navHidden = nav && nav.classList.contains('navbar-hidden');
                const navHeight = nav ? (navHidden ? 0 : nav.offsetHeight) : 0;
                const gap = navHidden ? 8 : 12; // slightly different gap when header hidden
                const rect = target.getBoundingClientRect();
                const targetY = window.pageYOffset + rect.top - navHeight - gap;
                window.scrollTo({ top: targetY, behavior: 'smooth' });
                // Close mobile menu if open (keep icon/aria in sync)
                if (typeof setMobileOpen === 'function' && mobileMenu && mobileMenu.classList.contains('active')) setMobileOpen(false);

                // Fallback: if scroll didn't occur (some browsers/overlays), try scrollIntoView after a short delay
                setTimeout(() => {
                    const diff = Math.abs(window.pageYOffset - targetY);
                    if (diff > 8) {
                        try {
                            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } catch (e) {}
                    }
                }, 520);

                // Add focus / highlight after scroll finishes
                try {
                    target.setAttribute('tabindex', '-1');
                    // focus after the smooth scroll (approximate)
                    setTimeout(() => {
                        target.classList.add('scrolled-into-view');
                        target.focus({ preventScroll: true });
                        // remove highlight after a short delay
                        setTimeout(() => target.classList.remove('scrolled-into-view'), 1800);
                    }, 420);
                } catch (err) {
                    // ignore focus errors on non-focusable elements
                }
            }
        });
    });

    

    // Hide header on scroll down, show on scroll up
    const navbar = document.querySelector('.site-navbar') || document.querySelector('.navbar');
    let lastScrollY = window.pageYOffset;
    let ticking = false;
    const scrollIndicator = document.querySelector('.scroll-indicator');

    // Set CSS var for nav height so hero can center correctly beneath the sticky header
    function updateNavHeightVar() {
        try {
            if (navbar) {
                const h = navbar.offsetHeight || 0;
                document.documentElement.style.setProperty('--nav-height', h + 'px');
            }
        } catch (e) {}
    }
    updateNavHeightVar();
    window.addEventListener('resize', updateNavHeightVar);

    function updateNavbar() {
        const currentY = window.pageYOffset;

        // Ensure navbar exists
        if (!navbar) {
            lastScrollY = currentY;
            ticking = false;
            return;
        }

        // If mobile menu is open, keep navbar visible
        if (mobileMenu && mobileMenu.classList.contains('active')) {
            navbar.classList.remove('navbar-hidden');
            lastScrollY = currentY;
            ticking = false;
            return;
        }

        // Always show near the top
        if (currentY <= 50) {
            navbar.classList.remove('navbar-hidden');
            if (scrollIndicator) scrollIndicator.classList.remove('hidden');
            lastScrollY = currentY;
            ticking = false;
            return;
        }

        const delta = currentY - lastScrollY;
        const threshold = 8; // pixels of movement before toggling

        if (Math.abs(delta) < threshold) {
            // not enough movement to change state
            ticking = false;
            return;
        }

        if (delta > 0) {
            // scrolling down
            navbar.classList.add('navbar-hidden');
            if (scrollIndicator) scrollIndicator.classList.add('hidden');
        } else {
            // scrolling up
            navbar.classList.remove('navbar-hidden');
            if (scrollIndicator) scrollIndicator.classList.remove('hidden');
        }

        lastScrollY = currentY;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateNavbar);
            ticking = true;
        }
    });

    // Additional directional input handlers to improve responsiveness
    if (navbar) {
        // Wheel - desktop scroll direction
        window.addEventListener('wheel', (e) => {
            try {
                if (e.deltaY > 0) {
                    navbar.classList.add('navbar-hidden');
                    if (scrollIndicator) scrollIndicator.classList.add('hidden');
                } else if (e.deltaY < 0) {
                    navbar.classList.remove('navbar-hidden');
                    if (scrollIndicator) scrollIndicator.classList.remove('hidden');
                }
            } catch (err) {}
        }, { passive: true });

        // Touch - mobile swipe direction
        let touchStartY = null;
        window.addEventListener('touchstart', (e) => {
            touchStartY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (touchStartY === null) return;
            const touchY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
            if (touchY === null) return;
            const diff = touchStartY - touchY;
            const TH = 8;
            if (Math.abs(diff) > TH) {
                if (diff > 0) {
                    // user swiped up -> content moved up -> scrolling down
                    navbar.classList.add('navbar-hidden');
                    if (scrollIndicator) scrollIndicator.classList.add('hidden');
                } else {
                    // user swiped down -> scrolling up
                    navbar.classList.remove('navbar-hidden');
                    if (scrollIndicator) scrollIndicator.classList.remove('hidden');
                }
                touchStartY = touchY;
            }
        }, { passive: true });

        window.addEventListener('touchend', () => { touchStartY = null; }, { passive: true });
    }

        // Modal Logic (guarded — only attach if modal exists)
        const modal = document.getElementById('quoteModal');
        // Only target elements explicitly marked to open the quote modal
        const quoteBtns = document.querySelectorAll('[data-open-quote]');
        const closeBtn = document.querySelector('.close-modal');

        if (modal) {
            quoteBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden'; // Prevent scroll
                    updateSnapDisabled();
                });
            });

            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    modal.classList.remove('active');
                    document.body.style.overflow = 'auto';
                    updateSnapDisabled();
                });
            }

            // Close on outside click
            window.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    document.body.style.overflow = 'auto';
                    updateSnapDisabled();
                }
            });

// script.js

const initScrollReveal = () => {
    const reveals = document.querySelectorAll('.reveal');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Stop observing once it has revealed once
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null, // use the viewport
        threshold: 0.1, // trigger when 10% is visible
        rootMargin: "0px 0px -50px 0px" // trigger slightly before it hits the bottom
    });

    reveals.forEach(el => revealObserver.observe(el));
};

// Initialize when the DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal);
} else {
    initScrollReveal();
}

    const quoteForm = document.getElementById('quoteForm');
    
    if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const btn = quoteForm.querySelector('button[type="submit"]');
            const originalBtnText = btn.innerHTML;
            
            // Visual feedback: Start sending
            btn.innerHTML = 'Sending...';
            btn.disabled = true;

            // Prepare form data
            const formData = new FormData(quoteForm);

            // POST to your PHP script
            fetch('send_email.php', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                if (!response.ok) throw new Error('Network response was not ok');
                return response.json();
            })
            .then(data => {
                if(data.status === 'success') {
                    // Success visual feedback
                    btn.innerHTML = 'Success! We will call you.';
                    btn.style.background = '#28a745';

                    const name = quoteForm.elements['name'].value;
                    const service = quoteForm.elements['service'].value;
                    const message = quoteForm.elements['message'].value;
                    const whatsappMessage = `Hello, my name is ${name}. I am interested in ${service}. Message: ${message}`;
                    const whatsappUrl = `https://wa.me/254113333045?text=${encodeURIComponent(whatsappMessage)}`;
                    // Optional: Automatically open WhatsApp after email is sent
                    // window.open(whatsappUrl, '_blank');

                    setTimeout(() => {
                        // Close modal
                        const modal = document.getElementById('quoteModal');
                        if (modal) modal.classList.remove('active');
                        document.body.style.overflow = '';
                        
                        // Reset form and button
                        quoteForm.reset();
                        btn.innerHTML = originalBtnText;
                        btn.style.background = '';
                        btn.disabled = false;
                        
                        // Re-initialize icons if necessary
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }, 2500);
                } else {
                    throw new Error('Server returned an error');
                }
            })
            .catch(err => {
                console.error('Submission Error:', err);
                btn.innerHTML = 'Error. Try Again';
                btn.style.background = '#bd0000';
                btn.disabled = false;
                
                setTimeout(() => {
                    btn.innerHTML = originalBtnText;
                    btn.style.background = '';
                }, 3000);
            });
        });
    }
}
});