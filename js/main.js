/**
 * SK MODULAR FURNITURE & INTERIOR DESIGNER
 * Master Interactive Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
    await loadDynamicComponents();
    initHeroSlider();
    initProductFilter();
    initQuickViewModal();
    initGalleryFilterAndLightbox();
    initVideoPageLightbox();
    initCounterAnimation();
    initCollectionsCarousel();
    initTestimonialCarousel();
    initQuoteCalculator();
    initLocationsAccordion();
    initHeroVideos();
    initWhyChooseUsVideo();
    initCardScrollAnimations();
    initCategoryCardAnimations();
    initProcessCardBalloonAnimation();
    initEnquiryQuoteModal();
    initEmailLinksToGmail();
});

/* ==========================================================================
   DYNAMIC COMPONENT LOADER (Header & Footer)
   ========================================================================== */
async function loadDynamicComponents() {
    const headerContainer = document.getElementById('site-header-container');
    const footerContainer = document.getElementById('site-footer-container');

    const tasks = [];

    if (headerContainer && headerContainer.children.length === 0) {
        tasks.push(
            fetch('header.html')
                .then(res => {
                    if (!res.ok) throw new Error('Failed to load header.html');
                    return res.text();
                })
                .then(html => {
                    headerContainer.innerHTML = html;
                    highlightCurrentPageNav();
                    initNavbar();
                })
                .catch(err => {
                    console.warn('Dynamic header loading error:', err);
                    initNavbar();
                })
        );
    } else {
        highlightCurrentPageNav();
        initNavbar();
    }

    if (footerContainer && footerContainer.children.length === 0) {
        tasks.push(
            fetch('footer.html')
                .then(res => {
                    if (!res.ok) throw new Error('Failed to load footer.html');
                    return res.text();
                })
                .then(html => {
                    footerContainer.innerHTML = html;
                    initSlideDrawer();
                    initEnquiryQuoteModal();
                    initBackToTop();
                    initFormHandlers();
                })
                .catch(err => {
                    console.warn('Dynamic footer loading error:', err);
                    initSlideDrawer();
                    initEnquiryQuoteModal();
                    initBackToTop();
                    initFormHandlers();
                })
        );
    } else {
        initSlideDrawer();
        initEnquiryQuoteModal();
        initBackToTop();
        initFormHandlers();
    }

    await Promise.all(tasks);
}

function highlightCurrentPageNav() {
    const bodyPage = document.body.getAttribute('data-page') || '';
    const currentPath = window.location.pathname.toLowerCase();
    const navLinks = document.querySelectorAll('.site-header .nav-link');

    navLinks.forEach(link => {
        link.classList.remove('active');
        const navKey = link.getAttribute('data-nav') || '';
        const href = (link.getAttribute('href') || '').toLowerCase();

        if (bodyPage && navKey === bodyPage) {
            link.classList.add('active');
        } else if (navKey === 'gallery' && (bodyPage === 'videos' || currentPath.endsWith('videos.html'))) {
            link.classList.add('active');
        } else if (
            (currentPath.endsWith('/' + href) || currentPath.endsWith(href)) &&
            href !== 'index.html' && href !== ''
        ) {
            link.classList.add('active');
        } else if (
            (currentPath.endsWith('/') || currentPath.endsWith('/index.html') || currentPath === '') &&
            (navKey === 'home' || href === 'index.html')
        ) {
            link.classList.add('active');
        }
    });
}

/* ==========================================================================
   1. NAVBAR CONTROLLER
   ========================================================================== */
function initNavbar() {
    const header = document.querySelector('.site-header');
    const headerContainer = document.getElementById('site-header-container');
    if (!header && !headerContainer) return;

    // Sticky navbar with threshold
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            if (header) header.classList.add('scrolled');
            if (headerContainer) headerContainer.classList.add('scrolled');
        } else {
            if (header) header.classList.remove('scrolled');
            if (headerContainer) headerContainer.classList.remove('scrolled');
        }
    }, { passive: true });
}

/* ==========================================================================
   2. HERO SLIDER (Moderno Interactive Showcase - Infinite Video Loop)
   ========================================================================== */
function initHeroSlider() {
    const slides = document.querySelectorAll('.moderno-slide, .hero-slide');
    const dots = document.querySelectorAll('.moderno-dot, .hero-dot');
    const prevBtn = document.querySelector('.moderno-prev, .hero-prev');
    const nextBtn = document.querySelector('.moderno-next, .hero-next');
    const soundToggles = document.querySelectorAll('.video-sound-toggle');

    if (!slides.length) return;

    let currentSlide = 0;
    let slideTimeout = null;

    function clearTimer() {
        if (slideTimeout) {
            clearTimeout(slideTimeout);
            slideTimeout = null;
        }
    }

    function showSlide(index) {
        clearTimer();

        // Pause all other videos and clean up listeners
        slides.forEach(slide => {
            const v = slide.querySelector('video');
            if (v) {
                v.onended = null;
                try { v.pause(); } catch(e) {}
            }
            slide.classList.remove('active');
        });

        dots.forEach(d => d.classList.remove('active'));

        // Calculate next slide index (Infinite Loop)
        currentSlide = (index + slides.length) % slides.length;
        slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) dots[currentSlide].classList.add('active');

        // Synchronize dynamic text slides
        const textSlides = document.querySelectorAll('.hero-text-slide');
        if (textSlides.length) {
            textSlides.forEach((ts, idx) => {
                if (idx === currentSlide) {
                    ts.classList.add('active');
                } else {
                    ts.classList.remove('active');
                }
            });
        }

        const activeSlide = slides[currentSlide];
        const activeVideo = activeSlide.querySelector('video');

        if (activeVideo) {
            activeVideo.currentTime = 0;
            const playPromise = activeVideo.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {});
            }

            // Continuous Infinite Loop: Advance to next slide when current video finishes
            activeVideo.onended = () => {
                nextSlide();
            };

            // Fallback: If video duration is available, schedule advance with safety buffer, else 8s fallback
            const scheduleAdvance = () => {
                const dur = (activeVideo.duration && isFinite(activeVideo.duration) && activeVideo.duration > 1)
                    ? (activeVideo.duration * 1000) + 200
                    : 8000;
                clearTimer();
                slideTimeout = setTimeout(nextSlide, dur);
            };

            if (activeVideo.readyState >= 1) {
                scheduleAdvance();
            } else {
                activeVideo.onloadedmetadata = scheduleAdvance;
                slideTimeout = setTimeout(nextSlide, 8000);
            }
        } else {
            // Photo slides: 6 seconds auto-transition
            slideTimeout = setTimeout(nextSlide, 6000);
        }
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            nextSlide();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            prevSlide();
        });
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', (e) => {
            e.preventDefault();
            showSlide(index);
        });
    });

    // Sound toggle buttons for videos
    soundToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const parentSlide = toggle.closest('.moderno-slide');
            if (!parentSlide) return;
            const video = parentSlide.querySelector('video');
            if (!video) return;

            video.muted = !video.muted;
            const icon = toggle.querySelector('i');
            if (icon) {
                if (video.muted) {
                    icon.className = 'fa-solid fa-volume-xmark';
                } else {
                    icon.className = 'fa-solid fa-volume-high';
                }
            }
        });
    });

    // Start with the initial slide
    showSlide(0);
}

function initHeroVideos() {
    const videos = document.querySelectorAll('.hero-split-video, .hero-moderno-section video, .hero-video-section video');
    videos.forEach(v => {
        v.muted = true;
        const playPromise = v.play();
        if (playPromise !== undefined) {
            playPromise.catch(() => { });
        }
    });

    // Sound toggle control for the hero split video
    const soundBtn = document.getElementById('heroSoundToggle');
    const heroVideo = document.getElementById('heroDiningVideo');
    if (soundBtn && heroVideo) {
        soundBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            heroVideo.muted = !heroVideo.muted;
            const icon = soundBtn.querySelector('i');
            const label = soundBtn.querySelector('.sound-status-text');
            if (heroVideo.muted) {
                if (icon) icon.className = 'fa-solid fa-volume-xmark';
                if (label) label.textContent = 'Muted';
                soundBtn.title = 'Sound Muted - Click to Unmute';
            } else {
                if (icon) icon.className = 'fa-solid fa-volume-high';
                if (label) label.textContent = 'Unmuted';
                soundBtn.title = 'Audio Playing - Click to Mute';
            }
        });

        // Ensure playback starts on first touch/click if strict autoplay policy requires interaction
        const ensurePlaying = () => {
            if (heroVideo.paused) {
                heroVideo.play().catch(() => {});
            }
        };
        window.addEventListener('click', ensurePlaying, { once: true });
        window.addEventListener('touchstart', ensurePlaying, { once: true });
    }
}

function initWhyChooseUsVideo() {
    const whyVideos = document.querySelectorAll('#whyChooseUsVideo');
    if (!whyVideos.length) return;

    whyVideos.forEach(whyVideo => {
        whyVideo.muted = true;
        whyVideo.defaultMuted = true;
        whyVideo.playsInline = true;
        whyVideo.setAttribute('playsinline', '');
        whyVideo.setAttribute('webkit-playsinline', '');
        whyVideo.setAttribute('muted', '');

        const safePlay = () => {
            if (whyVideo.paused) {
                const p = whyVideo.play();
                if (p !== undefined) {
                    p.catch(() => {});
                }
            }
        };

        // Start playback immediately from stream
        safePlay();

        // In-memory Blob pre-buffering to eliminate streaming / Live Server buffer hitching
        const rawSrc = whyVideo.querySelector('source')?.getAttribute('src') || whyVideo.getAttribute('src');
        if (rawSrc && window.fetch && window.URL && window.URL.createObjectURL) {
            fetch(rawSrc)
                .then(res => {
                    if (!res.ok) throw new Error('Blob fetch error');
                    return res.blob();
                })
                .then(blob => {
                    const blobUrl = URL.createObjectURL(blob);
                    const curTime = whyVideo.currentTime;
                    const wasPlaying = !whyVideo.paused;
                    whyVideo.src = blobUrl;
                    whyVideo.currentTime = curTime;
                    if (wasPlaying) {
                        safePlay();
                    }
                })
                .catch(() => {});
        }

        // Seamless zero-lag loop
        whyVideo.addEventListener('ended', () => {
            whyVideo.currentTime = 0;
            safePlay();
        });

        // Resume playback if tab was switched or suspended
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                safePlay();
            }
        });

        window.addEventListener('click', safePlay, { once: true });
        window.addEventListener('touchstart', safePlay, { once: true });
    });
}

/* ==========================================================================
   3. SIGNATURE PRODUCTS FILTER
   ========================================================================== */
function initProductFilter() {
    const filterBtns = document.querySelectorAll('.product-filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            productCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    card.classList.add('fade-in');
                } else {
                    card.style.display = 'none';
                    card.classList.remove('fade-in');
                }
            });
        });
    });
}

/* ==========================================================================
   4. PRODUCT QUICK VIEW MODAL
   ========================================================================== */
const productDatabase = {
    1: {
        name: "Luxury Living Room & Hall Interior Furniture",
        category: "Living Room",
        badge: "Lounge & Hall",
        image: "assets/images/SK-Img/hall.jpg",
        pageUrl: "product-living-room.html",
        description: "Turnkey hall and living lounge execution crafted by S. K. Enterprises. Integrates fluted teak wood acoustic panelling, bespoke TV console credenzas with concealed cable management, and architectural 3000K warm LED cove lighting.",
        specs: {
            category: "Living Room & Lounge",
            coreMaterial: "IS:710 Marine BWP Plywood",
            wallCladding: "Vertical Fluted Teak Panelling",
            lighting: "3000K Concealed Warm LED Coving",
            warranty: "10 Years Structural Warranty"
        },
        priceEstimate: "Custom Quoted per Room Dimensions"
    },
    2: {
        name: "Designer Dining Room Sets & Dining Tables",
        category: "Dining Room",
        badge: "Bespoke Dining",
        image: "assets/images/SK-Img/dining room.jpg",
        pageUrl: "product-dining-room.html",
        description: "Custom fabricated 6 to 8-seater dining suites featuring imported marble and solid hardwood tabletops, ergonomic upholstered dining chairs, and matching crockery credenzas with soft-closing German runners.",
        specs: {
            configuration: "6-Seater / 8-Seater Dining Set",
            tableTop: "Italian Marble / Natural Teak Core",
            chairs: "High-Density Foam & Stain-Resistant Fabric",
            hardware: "Blum / Hafele Soft-Close Hardware",
            warranty: "10 Years Structural Warranty"
        },
        priceEstimate: "Custom Quoted per Seater & Top"
    },
    3: {
        name: "Architectural Modular Kitchen Solutions",
        category: "Modular Kitchen",
        badge: "Factory Direct",
        image: "assets/images/SK-Img/kitchen1.jpg",
        pageUrl: "product-modular-kitchen.html",
        description: "Precision-engineered modular kitchens manufactured with 100% boiling water-proof (IS:710) BWP marine ply, Blum soft-close tandem drawers, anti-scratch matte acrylic shutters, fluted profile glass cabinets, and quartz stone countertops.",
        specs: {
            carcass: "100% BWP Marine Ply (IS:710 Certified)",
            shutters: "Anti-Scratch Acrylic & Fluted Glass",
            fittings: "Blum Tandembox Soft-Close Runners",
            countertop: "Nano Quartz / Solid Surface",
            warranty: "10 Years Factory Guarantee"
        },
        priceEstimate: "Starting from ₹1,650 / sq. ft."
    },
    4: {
        name: "Executive Home Office & Study Furniture",
        category: "Home Office",
        badge: "Ergonomic Build",
        image: "assets/images/SK-Img/homeoffice1.jpg",
        pageUrl: "product-home-office.html",
        description: "Bespoke executive study desks, concealed cable management raceways, and floor-to-ceiling wooden library bookshelves with warm recessed LED lighting, built for productive luxury work from home spaces across Pune.",
        specs: {
            deskType: "Executive Study Desk & Credenza",
            woodQuality: "Calibrated Marine Ply & HDHMR Core",
            cableManagement: "Integrated Wire Troughs & Flip Grommets",
            bookcase: "Floor-to-Ceiling Shelves with Backlight",
            warranty: "10 Years Comprehensive Warranty"
        },
        priceEstimate: "Custom Quoted per Study Layout"
    },
    5: {
        name: "Architectural Master Bedroom Suites & Panelling",
        category: "Bedroom",
        badge: "Turnkey Suite",
        image: "assets/images/SK-Img/bedroom.jpg",
        pageUrl: "product-master-bedroom.html",
        description: "Bespoke master bedroom suite featuring an upholstered king bed, sage green wall moulding panelling, acoustic wood cladding, floating modular nightstands, and warm cove LED illumination.",
        specs: {
            dimensions: "King Bed (78\" x 84\") + Wall Panelling",
            coreMaterial: "BWP Grade Marine Plywood & Teak Accents",
            finish: "Sage Green Satin PU + Textured Linen",
            lighting: "3000K Warm LED Ambient Strip",
            warranty: "10 Years Structural Warranty"
        },
        priceEstimate: "Custom Quoted per Room Dimensions"
    },
    6: {
        name: "Floor-to-Ceiling Luxury Modular Wardrobes",
        category: "Modular Wardrobes",
        badge: "Precision Storage",
        image: "assets/images/SK-Img/wardrobe bedroom.jpg",
        pageUrl: "product-modular-wardrobe.html",
        description: "Floor-to-ceiling modular wardrobe maximizing vertical apartment height with flush overhead lofts for seasonal storage, acoustic inset doors, tinted profile glass display, and German soft-close sliding runners.",
        specs: {
            dimensions: "Full Height (up to 9.5 ft) x Custom Width",
            doorFinish: "Textured Inset Panels with Edge-Banded Borders",
            hardware: "Hettich Soft-Close Hinges & Channels",
            showcase: "Tinted Profile Glass with Sensor LED",
            warranty: "10 Years Factory Guarantee"
        },
        priceEstimate: "Starting from ₹1,450 / sq. ft."
    }
};

function initQuickViewModal() {
    const modal = document.getElementById('quickViewModal');
    const closeBtn = document.getElementById('quickViewClose');
    const triggers = document.querySelectorAll('.trigger-quick-view');

    if (!modal) return;

    triggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = trigger.getAttribute('data-product-id');
            const data = productDatabase[productId];

            if (data) {
                document.getElementById('modalProductImg').src = data.image;
                document.getElementById('modalProductImg').alt = data.name;
                document.getElementById('modalProductCategory').textContent = data.category;
                document.getElementById('modalProductName').textContent = data.name;
                document.getElementById('modalProductDesc').textContent = data.description;
                document.getElementById('modalProductPrice').textContent = data.priceEstimate;

                const specsContainer = document.getElementById('modalProductSpecs');
                specsContainer.innerHTML = '';
                for (const [key, value] of Object.entries(data.specs)) {
                    const row = document.createElement('div');
                    row.style.display = 'flex';
                    row.style.justifyContent = 'space-between';
                    row.style.padding = '8px 0';
                    row.style.borderBottom = '1px solid #edf2f5';
                    row.style.fontSize = '0.86rem';
                    row.innerHTML = `<span style="color:#5D6B75;text-transform:capitalize;">${key.replace(/([A-Z])/g, ' $1')}:</span> <strong style="color:#1E252B;">${value}</strong>`;
                    specsContainer.appendChild(row);
                }

                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

/* ==========================================================================
   5. GALLERY FILTER & DEDICATED PHOTO LIGHTBOX
   ========================================================================== */
function initGalleryFilterAndLightbox() {
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const photoLightbox = document.getElementById('galleryPhotoLightbox') || document.getElementById('galleryLightbox');
    const closeBtn = document.getElementById('photoLightboxClose') || document.getElementById('lightboxClose');
    const lightboxImg = document.getElementById('photoLightboxImg') || document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('photoLightboxTitle') || document.getElementById('lightboxTitle');

    // Filter
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-gallery-filter');

            galleryItems.forEach(item => {
                const cat = item.getAttribute('data-gallery-cat');
                let matches = (filter === 'all' || cat === filter);

                if (matches) {
                    item.style.display = 'block';
                    item.classList.add('fade-in');
                } else {
                    item.style.display = 'none';
                    item.classList.remove('fade-in');
                }
            });
        });
    });

    // Lightbox click
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const imgElem = item.querySelector('.gallery-img');
            const titleElem = item.querySelector('.gallery-title');

            if (!imgElem) return;

            const imgSrc = imgElem.getAttribute('src') || '';
            const title = titleElem ? titleElem.textContent.trim() : '';

            if (lightboxImg) {
                lightboxImg.src = imgSrc;
                lightboxImg.alt = title;
            }
            if (lightboxTitle) {
                lightboxTitle.textContent = title;
            }

            if (photoLightbox) {
                photoLightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closePhotoLightbox() {
        if (photoLightbox) photoLightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closePhotoLightbox);
    if (photoLightbox) {
        photoLightbox.addEventListener('click', (e) => {
            if (e.target === photoLightbox) closePhotoLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && photoLightbox && photoLightbox.classList.contains('active')) {
            closePhotoLightbox();
        }
    });
}

/* ==========================================================================
   5B. DEDICATED VIDEO PAGE LIGHTBOX
   ========================================================================== */
function initVideoPageLightbox() {
    const videoCards = document.querySelectorAll('.video-card-interactive');
    const videoLightbox = document.getElementById('videoPageLightbox');
    const closeBtn = document.getElementById('videoLightboxClose');
    const videoPlayer = document.getElementById('videoPagePlayer');
    const videoTitle = document.getElementById('videoPageTitle');

    if (!videoLightbox) return;

    videoCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.tagName === 'VIDEO' && e.offsetY > e.target.clientHeight - 50) {
                return;
            }

            const videoSrc = card.getAttribute('data-video-src');
            const title = card.getAttribute('data-video-title') || '';

            if (videoTitle) videoTitle.textContent = title;

            if (videoPlayer && videoSrc) {
                videoPlayer.src = videoSrc;
                videoPlayer.load();
                videoPlayer.play().catch(() => { });
            }

            videoLightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeVideoLightbox() {
        if (videoPlayer) {
            videoPlayer.pause();
            videoPlayer.src = '';
        }
        videoLightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeVideoLightbox);
    videoLightbox.addEventListener('click', (e) => {
        if (e.target === videoLightbox) closeVideoLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoLightbox.classList.contains('active')) {
            closeVideoLightbox();
        }
    });
}

/* ==========================================================================
   6. STATS COUNTER ANIMATION
   ========================================================================== */
function initCounterAnimation() {
    const counterElements = document.querySelectorAll('.counter-val');
    if (!counterElements.length) return;

    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                counterElements.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target'), 10);
                    const duration = 2000;
                    const stepTime = 20;
                    const steps = duration / stepTime;
                    const increment = target / steps;
                    let current = 0;

                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            counter.textContent = target.toLocaleString();
                            clearInterval(timer);
                        } else {
                            counter.textContent = Math.floor(current).toLocaleString();
                        }
                    }, stepTime);
                });
            }
        });
    }, { threshold: 0.3 });

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) observer.observe(statsSection);
}

/* ==========================================================================
   7. TESTIMONIALS CAROUSEL
   ========================================================================== */
function initTestimonialCarousel() {
    const track = document.getElementById('testimonialTrack');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('testPrev');
    const nextBtn = document.getElementById('testNext');

    if (!track || !slides.length) return;

    let currentIndex = 0;
    let autoTimer;

    function updateSlide(index) {
        currentIndex = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
    }

    function next() {
        updateSlide(currentIndex + 1);
    }

    function prev() {
        updateSlide(currentIndex - 1);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            next();
            restartTimer();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prev();
            restartTimer();
        });
    }

    function startTimer() {
        autoTimer = setInterval(next, 5500);
    }

    function restartTimer() {
        clearInterval(autoTimer);
        startTimer();
    }

    startTimer();
}

/* ==========================================================================
   8. INTERACTIVE FURNITURE QUOTE ESTIMATOR
   ========================================================================== */
function initQuoteCalculator() {
    const projectTypeSelect = document.getElementById('calcProjectType');
    const spaceSizeSelect = document.getElementById('calcSpaceSize');
    const finishSelect = document.getElementById('calcFinish');
    const estimateDisplay = document.getElementById('calcEstimateResult');

    if (!projectTypeSelect || !estimateDisplay) return;

    function calculateEstimate() {
        const type = projectTypeSelect.value;
        const size = spaceSizeSelect.value;
        const finish = finishSelect.value;

        let baseMin = 150000;
        let baseMax = 220000;

        // Type multiplier
        if (type === 'living') {
            baseMin = 90000; baseMax = 160000;
        } else if (type === 'kitchen') {
            baseMin = 140000; baseMax = 250000;
        } else if (type === 'bedroom') {
            baseMin = 110000; baseMax = 190000;
        } else if (type === 'full_home') {
            baseMin = 350000; baseMax = 650000;
        } else if (type === 'office') {
            baseMin = 200000; baseMax = 450000;
        }

        // Size multiplier
        let sizeMultiplier = 1.0;
        if (size === '1bhk') sizeMultiplier = 0.8;
        else if (size === '2bhk') sizeMultiplier = 1.0;
        else if (size === '3bhk') sizeMultiplier = 1.45;
        else if (size === '4bhk') sizeMultiplier = 2.1;
        else if (size === 'commercial') sizeMultiplier = 1.6;

        // Finish multiplier
        let finishMultiplier = 1.0;
        if (finish === 'laminate') finishMultiplier = 1.0;
        else if (finish === 'veneer') finishMultiplier = 1.4;
        else if (finish === 'acrylic') finishMultiplier = 1.3;
        else if (finish === 'pu_lacquer') finishMultiplier = 1.7;

        const finalMin = Math.round((baseMin * sizeMultiplier * finishMultiplier) / 5000) * 5000;
        const finalMax = Math.round((baseMax * sizeMultiplier * finishMultiplier) / 5000) * 5000;

        function formatINR(val) {
            if (val >= 100000) {
                return '₹' + (val / 100000).toFixed(2) + ' Lakh';
            }
            return '₹' + val.toLocaleString('en-IN');
        }

        estimateDisplay.textContent = `${formatINR(finalMin)} – ${formatINR(finalMax)}*`;
    }

    projectTypeSelect.addEventListener('change', calculateEstimate);
    spaceSizeSelect.addEventListener('change', calculateEstimate);
    finishSelect.addEventListener('change', calculateEstimate);

    calculateEstimate();
}

/* ==========================================================================
   9. LOCATIONS ACCORDION
   ========================================================================== */
function initLocationsAccordion() {
    const toggleBtn = document.getElementById('locationsToggleBtn');
    const body = document.getElementById('locationsAccordionBody');
    const icon = document.getElementById('locationsToggleIcon');

    if (!toggleBtn || !body) return;

    toggleBtn.addEventListener('click', () => {
        const isOpen = body.classList.contains('open');
        if (isOpen) {
            body.classList.remove('open');
            icon.className = 'fa-solid fa-chevron-down';
        } else {
            body.classList.add('open');
            icon.className = 'fa-solid fa-chevron-up';
        }
    });
}

/* ==========================================================================
   10. SLIDE-OUT ENQUIRY DRAWER
   ========================================================================== */
function initSlideDrawer() {
    const drawer = document.getElementById('enquiryDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (!drawer || !backdrop) return;

    function openDrawer(prefillNote = '') {
        if (prefillNote) {
            const msgField = drawer.querySelector('#drawerMessage');
            if (msgField) msgField.value = `Enquiry about: ${prefillNote}`;
        }
        drawer.classList.add('active');
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        drawer.classList.remove('active');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }

    document.addEventListener('click', (e) => {
        const mobileToggle = e.target.closest('.mobile-toggle');
        if (mobileToggle) {
            e.preventDefault();
            openDrawer();
            return;
        }

        const closeBtn = e.target.closest('#closeEnquiryDrawer');
        if (closeBtn || e.target === backdrop) {
            e.preventDefault();
            closeDrawer();
        }
    });
}

/* ==========================================================================
   10B. CUSTOMER ENQUIRY QUOTE POPUP MODAL FORM
   ========================================================================== */
function initEnquiryQuoteModal() {
    if (window._enquiryModalInitialized) return;
    window._enquiryModalInitialized = true;

    function getModal() {
        let modal = document.getElementById('enquiryQuoteModal');
        if (!modal) {
            const div = document.createElement('div');
            div.id = 'enquiryQuoteModal';
            div.className = 'eq-modal-backdrop';
            div.setAttribute('role', 'dialog');
            div.setAttribute('aria-modal', 'true');
            div.setAttribute('aria-labelledby', 'eqModalTitle');
            div.innerHTML = `
  <div class="eq-modal-dialog">
    <button type="button" class="eq-modal-close" id="closeEnquiryQuoteModal" aria-label="Close Enquiry Form">
      <i class="fa-solid fa-xmark"></i>
    </button>
    
    <div class="eq-modal-header">
      <h3 class="eq-modal-title" id="eqModalTitle">Enquiry Quote</h3>
      <p class="eq-modal-subtitle">Share your details and our design team will contact you shortly.</p>
    </div>

    <form class="eq-modal-form" id="enquiryQuoteForm" action="https://formsubmit.co/skenterprises3232@gmail.com" method="POST">
      <input type="hidden" name="_captcha" value="false">
      <input type="hidden" name="_template" value="table">
      <input type="hidden" name="_subject" id="eqHiddenSubject" value="New Customer Enquiry Quote">
      <input type="hidden" name="InquiringProduct" id="eqHiddenProduct" value="Interior Furniture">

      <div class="eq-form-group">
        <label for="eqCustomerName" class="eq-form-label"><i class="fa-solid fa-user"></i> Full Name *</label>
        <input type="text" id="eqCustomerName" name="fullName" class="eq-form-input" placeholder="Enter your full name" required autocomplete="name">
      </div>

      <div class="eq-form-row">
        <div class="eq-form-group">
          <label for="eqCustomerPhone" class="eq-form-label"><i class="fa-solid fa-phone"></i> Mobile / WhatsApp *</label>
          <input type="tel" id="eqCustomerPhone" name="phoneNumber" class="eq-form-input" placeholder="10-digit mobile number" required pattern="[0-9]{10}" autocomplete="tel">
        </div>
        <div class="eq-form-group">
          <label for="eqCustomerLocality" class="eq-form-label"><i class="fa-solid fa-location-dot"></i> Pune Area / City *</label>
          <input type="text" id="eqCustomerLocality" name="locality" class="eq-form-input" placeholder="e.g. Wakad, Baner, Kothrud" required>
        </div>
      </div>

      <div class="eq-form-group">
        <label for="eqProductCategory" class="eq-form-label"><i class="fa-solid fa-couch"></i> Interior Category</label>
        <select id="eqProductCategory" name="category" class="eq-form-select">
          <option value="Living Room Furniture">Living Room &amp; Hall Interior</option>
          <option value="Modular Kitchen">Architectural Modular Kitchen</option>
          <option value="Master Bedroom Suite">Master Bedroom Suite</option>
          <option value="Modular Wardrobe">Modular Wardrobe</option>
          <option value="Dining Room & Table">Designer Dining Table</option>
          <option value="Executive Home Office">Home Office &amp; Study</option>
          <option value="Complete Home Interior">Full 2 / 3 / 4 BHK Home Interior</option>
        </select>
      </div>

      <div class="eq-form-group">
        <label for="eqCustomerMessage" class="eq-form-label"><i class="fa-solid fa-comment-dots"></i> Requirements / Room Size (Optional)</label>
        <textarea id="eqCustomerMessage" name="message" class="eq-form-textarea" rows="2" placeholder="Tell us about your room size, finishes or requirements..."></textarea>
      </div>

      <div class="eq-form-actions">
        <button type="submit" class="eq-submit-btn" id="eqSubmitBtn">
          <i class="fa-solid fa-paper-plane"></i> Submit Enquiry
        </button>
      </div>

      <div class="eq-success-msg" id="eqSuccessMessage" style="display: none;">
        <div class="eq-success-icon"><i class="fa-solid fa-circle-check"></i></div>
        <h4>Enquiry Submitted!</h4>
        <p>Thank you! Our design team will contact you within 2 hours with pricing and guidance.</p>
        <div style="display: flex; gap: 8px; justify-content: center; margin-top: 8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="eqCloseAfterSuccess" style="padding: 6px 16px;">Close</button>
        </div>
      </div>
    </form>
  </div>`;
            document.body.appendChild(div);
            modal = div;
            bindFormSubmission(modal);
        }
        return modal;
    }

    function openEnquiryQuoteModal(note = '') {
        const modal = getModal();
        if (!modal) return;

        let detected = note;
        if (!detected) {
            const singleTitle = document.querySelector('.sn-single-title') || document.querySelector('h1');
            if (singleTitle) {
                detected = singleTitle.textContent.trim();
            } else if (document.title) {
                detected = document.title.split('|')[0].trim();
            }
        }

        const hiddenProd = modal.querySelector('#eqHiddenProduct');
        if (hiddenProd && detected) {
            hiddenProd.value = detected;
        }

        const hiddenSubject = modal.querySelector('#eqHiddenSubject');
        if (hiddenSubject && detected) {
            hiddenSubject.value = `New Interior Enquiry: ${detected}`;
        }

        const catSelect = modal.querySelector('#eqProductCategory');
        if (catSelect && detected) {
            const low = detected.toLowerCase();
            for (let i = 0; i < catSelect.options.length; i++) {
                const optVal = catSelect.options[i].value.toLowerCase();
                if (low.includes('kitchen') && optVal.includes('kitchen')) { catSelect.selectedIndex = i; break; }
                if (low.includes('living') && optVal.includes('living')) { catSelect.selectedIndex = i; break; }
                if (low.includes('bedroom') && optVal.includes('bedroom')) { catSelect.selectedIndex = i; break; }
                if (low.includes('wardrobe') && optVal.includes('wardrobe')) { catSelect.selectedIndex = i; break; }
                if (low.includes('dining') && optVal.includes('dining')) { catSelect.selectedIndex = i; break; }
                if ((low.includes('office') || low.includes('study')) && optVal.includes('office')) { catSelect.selectedIndex = i; break; }
            }
        }

        const successMsg = modal.querySelector('#eqSuccessMessage');
        const formEl = modal.querySelector('#enquiryQuoteForm');
        if (successMsg) successMsg.style.display = 'none';
        if (formEl) formEl.style.display = 'flex';

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        const firstInput = modal.querySelector('#eqCustomerName');
        if (firstInput) setTimeout(() => firstInput.focus(), 200);

        bindFormSubmission(modal);
    }

    function closeEnquiryQuoteModal() {
        const modal = getModal();
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Global click delegation for enquiry triggers
    document.addEventListener('click', (e) => {
        // Exclude mobile hamburger toggle which belongs to drawer menu
        if (e.target.closest('.mobile-toggle')) return;

        const trigger = e.target.closest('.open-enquiry-drawer, .header-quote-btn, .open-quote-modal, .open-enquiry-modal, #modalEnquiryBtn');
        if (trigger) {
            e.preventDefault();
            const note = trigger.getAttribute('data-enquiry-note') || trigger.getAttribute('data-product-name') || '';
            openEnquiryQuoteModal(note);
            return;
        }

        const closeBtn = e.target.closest('#closeEnquiryQuoteModal, #eqCloseAfterSuccess');
        const modal = getModal();
        if (closeBtn || (modal && e.target === modal)) {
            e.preventDefault();
            closeEnquiryQuoteModal();
        }
    });

    // ESC key support
    document.addEventListener('keydown', (e) => {
        const modal = getModal();
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeEnquiryQuoteModal();
        }
    });

    function bindFormSubmission(modalTarget) {
        if (!modalTarget) return;
        const form = modalTarget.querySelector('#enquiryQuoteForm');
        if (form && !form.getAttribute('data-bound')) {
            form.setAttribute('data-bound', 'true');
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const submitBtn = form.querySelector('#eqSubmitBtn');
                const name = (form.querySelector('#eqCustomerName') || {}).value || '';
                const phone = (form.querySelector('#eqCustomerPhone') || {}).value || '';
                const locality = (form.querySelector('#eqCustomerLocality') || {}).value || '';
                const category = (form.querySelector('#eqProductCategory') || {}).value || '';
                const message = (form.querySelector('#eqCustomerMessage') || {}).value || '';
                const hiddenProd = (form.querySelector('#eqHiddenProduct') || {}).value || document.title;

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
                }

                const adminEmail = 'skenterprises3232@gmail.com';
                const emailPayload = {
                    _subject: `New Customer Interior Enquiry: ${name} (${category})`,
                    _captcha: "false",
                    _template: "table",
                    "Customer Name": name,
                    "Mobile / WhatsApp": phone,
                    "Pune Area / Locality": locality,
                    "Category": category,
                    "Requirements": message || "Standard design enquiry",
                    "Product / Page": hiddenProd,
                    "Submission Time": new Date().toLocaleString(),
                    "URL": window.location.href
                };

                // Dispatch customer information to admin email
                fetch(`https://formsubmit.co/ajax/${adminEmail}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(emailPayload)
                }).then(res => res.json())
                  .then(data => {
                      console.log("Enquiry emailed to admin:", data);
                  }).catch(err => {
                      console.warn("Email dispatch notification:", err);
                  });

                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Enquiry';
                    }
                    const successMsg = modalTarget.querySelector('#eqSuccessMessage');
                    if (successMsg) {
                        successMsg.style.display = 'block';
                        successMsg.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 750);
            });
        }
    }
}

/* ==========================================================================
   11. BACK TO TOP
   ========================================================================== */
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/* ==========================================================================
   12. FORM HANDLERS & TOAST NOTIFICATIONS
   ========================================================================== */
function initFormHandlers() {
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn ? submitBtn.innerHTML : 'Submit';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Request...';
            }

            setTimeout(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Request Received!';
                }

                showToastNotification("Thank you! Your inquiry has been forwarded to our master furniture designers. We will contact you within 2 hours.");
                form.reset();

                setTimeout(() => {
                    if (submitBtn) submitBtn.innerHTML = originalText;
                    const drawer = document.getElementById('enquiryDrawer');
                    const backdrop = document.getElementById('drawerBackdrop');
                    if (drawer && drawer.classList.contains('active')) {
                        drawer.classList.remove('active');
                        if (backdrop) backdrop.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                }, 2200);
            }, 1000);
        });
    });
}

function showToastNotification(message) {
    let toast = document.getElementById('appToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'appToast';
        toast.style.position = 'fixed';
        toast.style.bottom = '95px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        toast.style.backgroundColor = '#162B36';
        toast.style.color = '#FFFFFF';
        toast.style.padding = '16px 28px';
        toast.style.borderRadius = '50px';
        toast.style.boxShadow = '0 14px 40px rgba(0,0,0,0.3)';
        toast.style.fontSize = '0.94rem';
        toast.style.fontWeight = '600';
        toast.style.zIndex = '3000';
        toast.style.border = '1.5px solid #C8A87E';
        toast.style.display = 'flex';
        toast.style.alignItems = 'center';
        toast.style.gap = '12px';
        toast.style.transition = 'all 0.4s ease';
        toast.style.opacity = '0';
        toast.style.pointerEvents = 'none';
        toast.style.maxWidth = '90%';
        toast.style.textAlign = 'center';
        document.body.appendChild(toast);
    }

    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#C8A87E;font-size:1.25rem;"></i> <span>${message}</span>`;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
    }, 4500);
}

/* ==========================================================================
   CLIENT TESTIMONIALS SEAMLESS CIRCULAR INFINITE LOOP CAROUSEL (2 Cards View)
   ========================================================================== */
function initTestimonialCarousel() {
    const track = document.getElementById('testimonialTrack');
    if (!track) return;

    const originalSlides = Array.from(track.querySelectorAll('.testimonial-slide'));
    const totalOriginal = originalSlides.length;
    if (totalOriginal === 0) return;

    const prevBtn = document.getElementById('testPrev');
    const nextBtn = document.getElementById('testNext');
    const dotsContainer = document.getElementById('testimonialDots');

    // Build seamless circular clone buffers
    const prependHtml = originalSlides.map(s => s.outerHTML).join('');
    const appendHtml = originalSlides.map(s => s.outerHTML).join('');
    track.innerHTML = prependHtml + track.innerHTML + appendHtml;

    const allSlides = Array.from(track.querySelectorAll('.testimonial-slide'));
    let currentIndex = totalOriginal; // Start at first original slide (index 4)
    let isTransitioning = false;
    let autoPlayTimer = null;
    let touchStartX = 0;
    let touchEndX = 0;

    function getGap() {
        return 24;
    }

    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';
        for (let i = 0; i < totalOriginal; i++) {
            const dot = document.createElement('button');
            dot.className = `testimonial-dot ${i === 0 ? 'active' : ''}`;
            dot.setAttribute('aria-label', `Go to testimonial slide ${i + 1}`);
            dot.addEventListener('click', () => {
                if (isTransitioning) return;
                goToOriginalIndex(i);
                resetAutoPlay();
            });
            dotsContainer.appendChild(dot);
        }
    }

    function updateDots() {
        if (!dotsContainer) return;
        const activeOriginal = (currentIndex - totalOriginal + totalOriginal * 10) % totalOriginal;
        const dots = dotsContainer.querySelectorAll('.testimonial-dot');
        dots.forEach((dot, idx) => {
            if (idx === activeOriginal) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function setPosition(animate = true) {
        if (!allSlides[0]) return;
        const slideWidth = allSlides[0].getBoundingClientRect().width;
        const gap = getGap();
        const offset = currentIndex * (slideWidth + gap);

        if (animate) {
            track.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
            isTransitioning = true;
        } else {
            track.style.transition = 'none';
            isTransitioning = false;
        }

        track.style.transform = `translateX(-${offset}px)`;
        updateDots();
    }

    track.addEventListener('transitionend', () => {
        isTransitioning = false;
        // Seamless teleport forward when hitting the appended clones
        if (currentIndex >= totalOriginal * 2) {
            currentIndex = currentIndex - totalOriginal;
            setPosition(false);
        }
        // Seamless teleport backward when hitting the prepended clones
        else if (currentIndex < totalOriginal) {
            currentIndex = currentIndex + totalOriginal;
            setPosition(false);
        }
    });

    function nextSlide() {
        if (isTransitioning) return;
        currentIndex++;
        setPosition(true);
    }

    function prevSlide() {
        if (isTransitioning) return;
        currentIndex--;
        setPosition(true);
    }

    function goToOriginalIndex(targetOriginal) {
        const currentOriginal = (currentIndex - totalOriginal + totalOriginal * 10) % totalOriginal;
        const diff = targetOriginal - currentOriginal;
        currentIndex += diff;
        setPosition(true);
    }

    function startAutoPlay() {
        stopAutoPlay();
        autoPlayTimer = setInterval(() => {
            nextSlide();
        }, 3600);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    }

    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            nextSlide();
            resetAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            prevSlide();
            resetAutoPlay();
        });
    }

    // Pause on hover
    const container = track.closest('.testimonial-container');
    if (container) {
        container.addEventListener('mouseenter', stopAutoPlay);
        container.addEventListener('mouseleave', startAutoPlay);
    }

    // Touch Swipe Support
    track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoPlay();
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }
        startAutoPlay();
    }, { passive: true });

    // Handle Window Resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            setPosition(false);
        }, 120);
    });

    // Initialize
    createDots();
    setPosition(false);
    startAutoPlay();
}

/* ==========================================================================
   FURNITURE COLLECTIONS 3D COVERFLOW FOCUS CAROUSEL (Center Image Clear & Prominent)
   ========================================================================== */
function initCollectionsCarousel() {
    const track = document.getElementById('collectionsTrack');
    if (!track) return;

    const slides = Array.from(track.querySelectorAll('.collection-slide'));
    const total = slides.length;
    if (total === 0) return;

    const prevBtn = document.getElementById('colPrev');
    const nextBtn = document.getElementById('colNext');
    const trackWrapper = track.closest('.collections-track-wrapper') || track;

    let activeIndex = 0;
    let autoPlayTimer = null;
    let isInteracting = false;

    function updateCoverflow() {
        slides.forEach((slide, i) => {
            slide.classList.remove(
                'is-active',
                'is-prev',
                'is-next',
                'is-prev-2',
                'is-next-2',
                'is-prev-3',
                'is-next-3',
                'is-hidden-left',
                'is-hidden-right'
            );

            // Calculate circular distance
            let diff = i - activeIndex;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;

            if (diff === 0) {
                slide.classList.add('is-active');
                slide.setAttribute('aria-hidden', 'false');
            } else if (diff === -1) {
                slide.classList.add('is-prev');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff === 1) {
                slide.classList.add('is-next');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff === -2) {
                slide.classList.add('is-prev-2');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff === 2) {
                slide.classList.add('is-next-2');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff === -3) {
                slide.classList.add('is-prev-3');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff === 3) {
                slide.classList.add('is-next-3');
                slide.setAttribute('aria-hidden', 'true');
            } else if (diff < -3) {
                slide.classList.add('is-hidden-left');
                slide.setAttribute('aria-hidden', 'true');
            } else {
                slide.classList.add('is-hidden-right');
                slide.setAttribute('aria-hidden', 'true');
            }
        });
    }

    function goTo(index) {
        activeIndex = (index % total + total) % total;
        updateCoverflow();
    }

    function next() {
        goTo(activeIndex + 1);
    }

    function prev() {
        goTo(activeIndex - 1);
    }

    // Navigation buttons
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            next();
            restartAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            prev();
            restartAutoPlay();
        });
    }

    // Clicking any side slide brings it directly to the center
    slides.forEach((slide, index) => {
        slide.addEventListener('click', (e) => {
            if (index !== activeIndex) {
                e.preventDefault();
                goTo(index);
                restartAutoPlay();
            }
        });
    });

    // Touch swipe support for mobile & tablet
    let touchStartX = 0;
    let touchEndX = 0;

    trackWrapper.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
            touchStartX = e.touches[0].clientX;
            stopAutoPlay();
        }
    }, { passive: true });

    trackWrapper.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
            touchEndX = e.changedTouches[0].clientX;
            const deltaX = touchStartX - touchEndX;
            if (Math.abs(deltaX) > 40) {
                if (deltaX > 0) next();
                else prev();
            }
            startAutoPlay();
        }
    }, { passive: true });

    // Fast motion autoplay: changes every 1.2 seconds automatically
    function startAutoPlay() {
        stopAutoPlay();
        autoPlayTimer = setInterval(() => {
            next();
        }, 1200);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    }

    function restartAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    // Initial render & start fast motion autoplay
    updateCoverflow();
    startAutoPlay();
}

/* ==========================================================================
   SCROLL CARD ENTRANCE ANIMATIONS (Left & Right Glides Across All Pages)
   ========================================================================== */
function initCardScrollAnimations() {
    const containerSelectors = [
        '.collections-grid',
        '.products-grid',
        '.features-grid',
        '.about-grid',
        '.why-architectural-grid',
        '.why-arch-list',
        '.why-split-container',
        '.why-pro-features',
        '.process-cards-grid',
        '.process-grid',
        '.stats-grid',
        '.gallery-grid',
        '.videos-grid',
        '.contact-section-grid',
        '.sn-projects-list',
        '.sn-projects-section',
        '.testimonials-slider',
        '.vm-grid',
        '.pillars-grid',
        '.branches-grid',
        '.certs-grid'
    ];

    const cardSelectors = [
        '.collection-card',
        '.product-card',
        '.sn-project-card',
        '.about-visual',
        '.about-content',
        '.why-editorial-card',
        '.why-video-visual',
        '.why-arch-content',
        '.why-architectural-visual',
        '.why-arch-item',
        '.why-visual-showcase',
        '.why-content-side',
        '.why-pro-item',
        '.stat-box',
        '.feature-card',
        '.process-card-item',
        '.process-card',
        '.process-step',
        '.testimonial-card',
        '.gallery-item',
        '.video-card',
        '.contact-info-panel',
        '.contact-form-panel',
        '.branch-card',
        '.vm-card',
        '.pillar-card',
        '.cert-card'
    ];

    const animatedElements = [];

    // 0. Automatically include all elements that already have explicit animation classes
    document.querySelectorAll('.card-animate-left, .card-animate-right').forEach(item => {
        if (!animatedElements.includes(item)) {
            animatedElements.push(item);
        }
    });

    // 1. Process structured grid containers to alternate left and right with stagger
    containerSelectors.forEach(containerSel => {
        document.querySelectorAll(containerSel).forEach(container => {
            const items = container.querySelectorAll(cardSelectors.join(', '));
            items.forEach((item, idx) => {
                if (!animatedElements.includes(item)) {
                    animatedElements.push(item);
                    // Left-column panels vs Right-column panels
                    if (container.classList.contains('about-grid') || container.classList.contains('contact-section-grid') || container.classList.contains('why-split-container')) {
                        if (idx % 2 === 0) {
                            item.classList.add('card-animate-left');
                        } else {
                            item.classList.add('card-animate-right');
                        }
                    } else if (item.classList.contains('about-visual') || item.classList.contains('contact-info-panel') || item.classList.contains('why-visual-showcase')) {
                        item.classList.add('card-animate-left');
                    } else if (item.classList.contains('about-content') || item.classList.contains('contact-form-panel') || item.classList.contains('why-content-side')) {
                        item.classList.add('card-animate-right');
                    } else {
                        // Alternate left and right
                        if (idx % 2 === 0) {
                            item.classList.add('card-animate-left');
                        } else {
                            item.classList.add('card-animate-right');
                        }
                    }
                    // Add subtle staggered delay within rows
                    const stagger = (idx % 3) * 0.1;
                    if (stagger > 0) {
                        item.style.transitionDelay = `${stagger}s`;
                    }
                }
            });
        });
    });

    // 2. Catch any standalone cards not inside known grid containers
    cardSelectors.forEach(sel => {
        document.querySelectorAll(sel).forEach((item, idx) => {
            if (!animatedElements.includes(item)) {
                animatedElements.push(item);
                if (idx % 2 === 0) {
                    item.classList.add('card-animate-left');
                } else {
                    item.classList.add('card-animate-right');
                }
            }
        });
    });

    // 3. Trigger animations with IntersectionObserver
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('card-animated');
                    obs.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.04,
            rootMargin: '0px 0px -15px 0px'
        });

        animatedElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            // If element is already in the viewport upon load, animate smoothly
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                setTimeout(() => el.classList.add('card-animated'), 60);
            } else {
                observer.observe(el);
            }
        });

        // Re-arm About Us & Why Choose Us split-from-center animations when scrolled back to top
        window.addEventListener('scroll', () => {
            if (window.scrollY < 40) {
                const centerSplitEls = document.querySelectorAll('.about-visual, .about-content, .why-editorial-card, .why-architectural-visual, .why-video-visual');
                centerSplitEls.forEach(el => {
                    if (el.classList.contains('card-animated')) {
                        el.classList.remove('card-animated');
                        observer.observe(el);
                    }
                });
            }
        }, { passive: true });
    } else {
        animatedElements.forEach(el => el.classList.add('card-animated'));
    }
}

/* ==========================================================================
   CATEGORY CARDS ENTRANCE ANIMATION (Sequential One-by-One Cascade on Scroll)
   ========================================================================== */
function initCategoryCardAnimations() {
    const categoryCards = document.querySelectorAll('.category-room-card');
    const categoryGrid = document.querySelector('.category-cards-grid') || document.getElementById('categories');
    if (!categoryCards.length) return;

    let hasAnimated = false;
    let cardTimeouts = [];

    const revealCardsSequentially = () => {
        if (hasAnimated) return;
        hasAnimated = true;

        // Clear any prior pending timeouts
        cardTimeouts.forEach(t => clearTimeout(t));
        cardTimeouts = [];

        // Display cards one by one with a distinct staggered delay (200ms apart)
        categoryCards.forEach((card, index) => {
            const t = setTimeout(() => {
                card.classList.add('category-card-animated');
            }, index * 200);
            cardTimeouts.push(t);
        });
    };

    const resetCategoryCards = () => {
        if (!hasAnimated) return;
        hasAnimated = false;
        cardTimeouts.forEach(t => clearTimeout(t));
        cardTimeouts = [];
        categoryCards.forEach(card => {
            card.classList.remove('category-card-animated');
        });
    };

    if ('IntersectionObserver' in window) {
        const targetToObserve = categoryGrid || categoryCards[0];

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    revealCardsSequentially();
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px'
        });

        if (targetToObserve) {
            observer.observe(targetToObserve);
        }

        // When user scrolls back up to the very top (Hero section), reset so scrolling down replays smoothly
        window.addEventListener('scroll', () => {
            if (window.scrollY < 40 && hasAnimated) {
                resetCategoryCards();
            }
        }, { passive: true });
    } else {
        // Fallback for browsers without IntersectionObserver
        revealCardsSequentially();
    }
}

/* ==========================================================================
   PROCESS CARDS INTERACTIVE STATE ON CLICK
   ========================================================================== */
function initProcessCardBalloonAnimation() {
    const processCards = document.querySelectorAll('.process-card-item');
    if (!processCards.length) return;

    processCards.forEach((card) => {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        const handleCardActivation = () => {
            const isCurrentlyActive = card.classList.contains('is-balloon-active');

            // Deactivate other cards
            processCards.forEach(c => {
                if (c !== card) {
                    c.classList.remove('is-balloon-active');
                }
            });

            // Toggle active state
            if (!isCurrentlyActive) {
                card.classList.add('is-balloon-active');
            } else {
                card.classList.remove('is-balloon-active');
            }
        };

        card.addEventListener('click', handleCardActivation);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardActivation();
            }
        });
    });
}
/* ==========================================================================
   GLOBAL GMAIL COMPOSITION HANDLER
   Ensures clicking any email link opens Gmail compose in a new tab
   ========================================================================== */
function initEmailLinksToGmail() {
    document.addEventListener('click', (e) => {
        const emailLink = e.target.closest('a[href^="mailto:"], a[href*="skenterprises3232@gmail.com"]');
        if (!emailLink) return;

        const href = emailLink.getAttribute('href') || '';
        // If it's already an explicit mail.google.com link with target=_blank, browser handles it cleanly
        if (href.includes('mail.google.com')) {
            emailLink.setAttribute('target', '_blank');
            emailLink.setAttribute('rel', 'noopener noreferrer');
            return;
        }

        // Intercept mailto or raw email links and open in Gmail in a new tab
        if (href.startsWith('mailto:') || href.includes('@')) {
            e.preventDefault();
            const email = href.replace(/^mailto:/, '').split('?')[0] || 'skenterprises3232@gmail.com';
            const gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email);
            window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        }
    });
}
