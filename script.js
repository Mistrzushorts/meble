(() => {
    'use strict';

    const SELECTORS = {
        reveal: '.reveal',
        counter: '.stat-number[data-target]',
        anchors: 'a[href^="#"]',
        showcase: '.showcase',
        showcaseImage: '.showcase-bg img'
    };

    const SCROLL_THRESHOLD = 50;
    const COUNTER_DURATION = 2000;

    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const stickyCta = document.getElementById('stickyCta');
    const contactForm = document.getElementById('contactForm');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModal');
    const submitBtn = document.getElementById('submitBtn');
    const heroSection = document.getElementById('hero');
    const contactSection = document.getElementById('kontakt');
    const showcaseSection = document.querySelector(SELECTORS.showcase);
    const showcaseImage = document.querySelector(SELECTORS.showcaseImage);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isTicking = false;

    const setModalState = (isOpen) => {
        if (!successModal) return;

        successModal.classList.toggle('active', isOpen);
        successModal.setAttribute('aria-hidden', String(!isOpen));
    };

    const setMobileNavState = (isOpen) => {
        if (!navToggle || !navLinks) return;

        navToggle.classList.toggle('active', isOpen);
        navLinks.classList.toggle('active', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    const toggleMobileNav = () => {
        setMobileNavState(!navLinks.classList.contains('active'));
    };

    const handleNavbarScroll = () => {
        navbar?.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
    };

    const handleStickyCta = () => {
        if (!stickyCta || !heroSection || !contactSection) return;

        const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
        const contactTop = contactSection.offsetTop - window.innerHeight;
        stickyCta.classList.toggle('visible', window.scrollY > heroBottom && window.scrollY < contactTop);
    };

    const handleParallax = () => {
        if (!showcaseSection || !showcaseImage || prefersReducedMotion) return;

        const rect = showcaseSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        if (rect.top >= windowHeight || rect.bottom <= 0) return;

        const progress = (windowHeight - rect.top) / (windowHeight + rect.height);
        const offset = (progress - 0.5) * 40;
        showcaseImage.style.transform = `translateY(${offset}px) scale(1.05)`;
    };

    const onScroll = () => {
        if (isTicking) return;

        window.requestAnimationFrame(() => {
            handleNavbarScroll();
            handleStickyCta();
            handleParallax();
            isTicking = false;
        });

        isTicking = true;
    };

    const observeOnce = (elements, callback, options) => {
        if (!('IntersectionObserver' in window)) {
            elements.forEach(callback);
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                callback(entry.target);
                observer.unobserve(entry.target);
            });
        }, options);

        elements.forEach((element) => observer.observe(element));
    };

    const initScrollReveal = () => {
        const revealElements = document.querySelectorAll(SELECTORS.reveal);

        observeOnce(
            revealElements,
            (element) => element.classList.add('visible'),
            { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
        );
    };

    const animateCounter = (counter) => {
        const target = Number.parseInt(counter.dataset.target, 10);

        if (!Number.isFinite(target) || prefersReducedMotion) {
            counter.textContent = counter.dataset.target || '0';
            return;
        }

        const startTime = performance.now();

        const updateCounter = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / COUNTER_DURATION, 1);
            const easedProgress = 1 - ((1 - progress) ** 3);

            counter.textContent = Math.round(easedProgress * target);

            if (progress < 1) {
                window.requestAnimationFrame(updateCounter);
            }
        };

        window.requestAnimationFrame(updateCounter);
    };

    const initCounters = () => {
        observeOnce(
            document.querySelectorAll(SELECTORS.counter),
            animateCounter,
            { threshold: 0.5 }
        );
    };

    const handleFormSubmit = (event) => {
        event.preventDefault();
        if (!submitBtn || submitBtn.disabled) return;

        const originalContent = submitBtn.innerHTML;

        submitBtn.innerHTML = `
            <span class="btn-loader">
                <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke-dasharray="30 70"/></svg>
                Wysyłanie...
            </span>
        `;
        submitBtn.disabled = true;

        window.setTimeout(() => {
            submitBtn.innerHTML = originalContent;
            submitBtn.disabled = false;
            contactForm.reset();
            setModalState(true);
        }, 1500);
    };

    const handleDocumentClick = (event) => {
        const navLink = event.target.closest('#navLinks a');
        const anchor = event.target.closest(SELECTORS.anchors);

        if (navLink && navLinks?.classList.contains('active')) {
            setMobileNavState(false);
        }

        if (anchor) {
            const targetId = anchor.getAttribute('href');

            if (targetId !== '#') {
                const targetElement = document.querySelector(targetId);

                if (targetElement) {
                    event.preventDefault();
                    const navHeight = navbar?.offsetHeight || 0;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navHeight;

                    window.scrollTo({ top: targetPosition, behavior: 'smooth' });
                }
            }
        }

        if (event.target === successModal) {
            setModalState(false);
        }
    };

    const handleKeydown = (event) => {
        if (event.key !== 'Escape') return;

        setModalState(false);

        if (navLinks?.classList.contains('active')) {
            setMobileNavState(false);
        }
    };

    const init = () => {
        handleNavbarScroll();
        handleStickyCta();
        handleParallax();
        initScrollReveal();
        initCounters();

        navToggle?.setAttribute('aria-expanded', 'false');
        successModal?.setAttribute('aria-hidden', 'true');
    };

    navToggle?.addEventListener('click', toggleMobileNav);
    closeModalBtn?.addEventListener('click', () => setModalState(false));
    contactForm?.addEventListener('submit', handleFormSubmit);
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
