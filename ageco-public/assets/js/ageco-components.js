/**
 * ==========================================================================
 * AGECO GLOBAL PUBLIC WEBSITE COMPONENTS (ageco-components.js)
 * Shared client component behaviors for navigation, search, and interactions
 * ==========================================================================
 */

(function () {
    'use strict';

    // Authoritative 10-Category Customer-Facing Professional Navigation
    const professionalMenuData = [
        { title: "Solar", href: "professional-solar.html" },
        { title: "Cables", href: "professional-cables.html" },
        { title: "Switchgears", href: "professional-switchgears.html" },
        { title: "Panels", href: "professional-panels.html" },
        { title: "Metering", href: "professional-metering.html" },
        { title: "Lighting", href: "professional-lighting.html" },
        { title: "Motors", href: "professional-motors.html" },
        { title: "Heavy Duty Fans", href: "professional-heavy-duty-fans.html" },
        { title: "CNC – Controller & Retrofitting", href: "professional-cnc-controller-retrofitting.html" },
        { title: "Lubricants", href: "professional-lubricants.html" }
    ];

    const fallbackProMenuData = professionalMenuData;

    const fallbackConsumerMenuData = [
        { title: "Home Appliances", subs: ["Fans", "Air Conditioners", "Air Coolers", "Refrigerators", "Washing Machines", "Water Heaters & Geysers", "Room Heaters", "Televisions", "Air Purifiers", "Water Purifiers", "Sound Bar", "Garment Care", "Small Home Appliances", "Personal Grooming"] },
        { title: "Electrical Solutions", subs: ["Switches & Sockets", "MCBs & Protection Devices", "Distribution Boards", "Wires & Cables", "Plugs & Adapters", "Extension Boards", "Modular Electrical Accessories", "Doorbells & Chimes", "Electrical Safety Products", "Home Distribution Solutions"] },
        { title: "Lighting Solutions", subs: ["LED Bulbs", "LED Tubelights", "Downlights / Panel Lights", "Surface Light", "Spotlights", "Pendant Lights / Hanging Light", "Decorative Lights", "Outdoor Lighting", "Garden & Landscape Lighting", "Smart Lighting", "Emergency Lighting", "Commercial Lighting"] },
        { title: "Kitchen Solutions", subs: ["Chimneys", "Built-in Hobs", "Gas & Induction Cooktops", "Ovens", "Microwave Ovens", "Dishwashers", "Refrigerators & Freezers", "Kitchen Exhaust Solutions", "Water Purification", "Small Kitchen Appliances", "Kitchen Electrical Accessories", "Modular Kitchen Solutions"] },
        { title: "Bathroom Solutions", subs: ["Faucets & Taps", "Showers", "Hand Showers", "Sanitaryware", "Wash Basins", "Toilets & WC", "Bathtubs", "Bathroom Accessories", "Health Faucets", "Bathroom Fittings", "Premium Bathroom Solutions"] },
        { title: "Smart Home Solutions", subs: ["Smart Switches", "Smart Lighting", "Smart Plugs", "Smart Doorbells", "Home Automation", "Energy Monitoring", "Smart Climate Control"] }
    ];

    const consumerCategoryPages = {
        'Home Appliances': 'consumer-home-appliances.html',
        'Electrical Solutions': 'consumer-electrical.html',
        'Lighting Solutions': 'consumer-lighting.html',
        'Kitchen Solutions': 'consumer-kitchen.html',
        'Bathroom Solutions': 'consumer-bathroom.html',
        'Smart Home Solutions': 'consumer-smart-home.html',
        'cat-c-home': 'consumer-home-appliances.html',
        'cat-c-elec': 'consumer-electrical.html',
        'cat-c-light': 'consumer-lighting.html',
        'cat-c-kitchen': 'consumer-kitchen.html',
        'cat-c-bath': 'consumer-bathroom.html',
        'cat-c-smart': 'consumer-smart-home.html',
        'cat_home_appliances': 'consumer-home-appliances.html',
        'cat_electrical_solutions': 'consumer-electrical.html',
        'cat_lighting_solutions': 'consumer-lighting.html',
        'cat_kitchen_solutions': 'consumer-kitchen.html',
        'cat_bathroom_solutions': 'consumer-bathroom.html',
        'cat_smart_home_solutions': 'consumer-smart-home.html'
    };

    const professionalCategoryPages = {
        'Solar': 'professional-solar.html',
        'Cables': 'professional-cables.html',
        'Switchgears': 'professional-switchgears.html',
        'Panels': 'professional-panels.html',
        'Metering': 'professional-metering.html',
        'Lighting': 'professional-lighting.html',
        'Motors': 'professional-motors.html',
        'Heavy Duty Fans': 'professional-heavy-duty-fans.html',
        'CNC – Controller & Retrofitting': 'professional-cnc-controller-retrofitting.html',
        'Lubricants': 'professional-lubricants.html'
    };

    function categoryHref(cat) {
        if (!cat) return 'product-list.html';
        if (cat.href) return cat.href;
        const title = cat.title || cat.name || '';
        const id = cat.id || '';
        if (professionalCategoryPages[title]) {
            return professionalCategoryPages[title];
        }
        if (consumerCategoryPages[title]) {
            return consumerCategoryPages[title];
        }
        if (consumerCategoryPages[id]) {
            return consumerCategoryPages[id];
        }
        return 'professional.html';
    }

    /**
     * Dedicated renderer for Professional Mega-Menu (10-category multi-column layout)
     */
    function renderProfessionalMegaMenu(data, leftContainerId, rightContainerId) {
        const left = document.getElementById(leftContainerId);
        const right = document.getElementById(rightContainerId);
        if (!right) return;

        if (left) {
            left.style.display = 'none';
            left.innerHTML = '';
        }

        const parentMega = right.closest('.mega-menu');
        if (parentMega) {
            parentMega.classList.add('pro-mega-menu');
        }

        right.innerHTML = '';
        right.className = 'mega-menu-right pro-mega-grid';

        const currentPath = window.location.pathname.split('/').pop().toLowerCase();

        data.forEach(cat => {
            const a = document.createElement('a');
            a.href = cat.href || categoryHref(cat);
            a.className = 'pro-mega-item mega-menu-l2-item';
            if (currentPath === (cat.href || '').toLowerCase()) {
                a.classList.add('active');
            }
            a.textContent = cat.title;
            right.appendChild(a);
        });
    }

    /**
     * Dedicated renderer for Professional Mobile Accordion (10-category vertical list)
     */
    function renderMobileProMenu(data, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';

        const currentPath = window.location.pathname.split('/').pop().toLowerCase();

        data.forEach(cat => {
            const a = document.createElement('a');
            a.className = 'mobile-pro-link';
            a.href = cat.href || categoryHref(cat);
            a.textContent = cat.title;
            if (currentPath === (cat.href || '').toLowerCase()) {
                a.classList.add('active');
            }
            container.appendChild(a);
        });
    }

    /**
     * Render desktop mega menu
     */
    function renderMegaMenu(data, leftContainerId, rightContainerId) {
        if (leftContainerId === 'pro-menu-left') {
            renderProfessionalMegaMenu(data, leftContainerId, rightContainerId);
            return;
        }

        const left = document.getElementById(leftContainerId);
        const right = document.getElementById(rightContainerId);
        if (!left || !right) return;

        left.innerHTML = '';

        function activate(index) {
            Array.from(left.children).forEach((btn, i) => {
                btn.classList.toggle('active', i === index);
            });
            right.innerHTML = '';

            const current = data[index];
            if (current && Array.isArray(current.subs)) {
                current.subs.forEach(sub => {
                    const a = document.createElement('a');
                    a.href = `product-list.html?subcategory=${encodeURIComponent(sub)}&category=${encodeURIComponent(current.title || '')}`;
                    a.className = 'mega-menu-l2-item fade-in';
                    a.textContent = sub;
                    right.appendChild(a);
                });
            }
        }

        data.forEach((cat, index) => {
            const link = document.createElement('a');
            link.className = `mega-menu-l1-item ${index === 0 ? 'active' : ''}`;
            link.href = categoryHref(cat);
            link.innerHTML = `${cat.title || 'Category'} <span style="font-size:16px; margin-left:auto;">›</span>`;
            link.addEventListener('mouseenter', () => activate(index));
            link.addEventListener('focus', () => activate(index));
            left.appendChild(link);
        });

        if (data.length > 0) {
            activate(0);
        }
    }

    /**
     * Render mobile accordion menu
     */
    function renderMobileMenu(data, containerId) {
        if (containerId === 'mobile-pro-content') {
            renderMobileProMenu(data, containerId);
            return;
        }

        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        data.forEach(cat => {
            const acc = document.createElement('div');
            acc.className = 'mobile-sub-accordion';

            const row = document.createElement('div');
            row.style.cssText = 'display:flex; align-items:center; width:100%;';

            const categoryLink = document.createElement('a');
            categoryLink.className = 'mobile-sub-accordion-btn';
            categoryLink.href = categoryHref(cat);
            categoryLink.style.cssText = 'flex:1; text-decoration:none;';
            categoryLink.textContent = cat.title || 'Category';

            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'mobile-sub-accordion-toggle';
            toggleBtn.setAttribute('aria-label', `Toggle ${cat.title} subcategories`);
            toggleBtn.innerHTML = '<span class="sub-acc-icon" style="font-size:1.2rem;">+</span>';

            const content = document.createElement('div');
            content.className = 'mobile-sub-accordion-content';

            if (Array.isArray(cat.subs)) {
                cat.subs.forEach(sub => {
                    const a = document.createElement('a');
                    a.href = `product-list.html?subcategory=${encodeURIComponent(sub)}&category=${encodeURIComponent(cat.title || '')}`;
                    a.textContent = sub;
                    content.appendChild(a);
                });
            }

            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                acc.classList.toggle('active');
                const icon = toggleBtn.querySelector('.sub-acc-icon');
                if (icon) {
                    icon.textContent = acc.classList.contains('active') ? '−' : '+';
                }
            });

            row.appendChild(categoryLink);
            row.appendChild(toggleBtn);
            acc.appendChild(row);
            acc.appendChild(content);
            container.appendChild(acc);
        });
    }

    /**
     * Update active nav item state (underlines active section)
     */
    function updateActiveNavState() {
        const path = window.location.pathname.split('/').pop().toLowerCase() || 'index.html';
        const isPro = path === 'professional.html' || path.startsWith('professional-');
        const isCons = path === 'consumer.html' || path.startsWith('consumer-');

        document.querySelectorAll('.nav-dropdown-wrapper').forEach(wrapper => {
            const btn = wrapper.querySelector('.nav-item');
            if (!btn) return;
            const text = (btn.textContent || '').trim().toLowerCase();
            if (isPro && text.includes('professional')) {
                btn.classList.add('active');
            } else if (isCons && text.includes('consumer')) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    /**
     * Universal Navigation Initialization (Dynamic API with safe fallback)
     */
    async function initUniversalNavigation() {
        // Authoritative Professional 10-category navigation
        const pro = professionalMenuData;
        let cons = fallbackConsumerMenuData;

        renderMegaMenu(pro, 'pro-menu-left', 'pro-menu-right');
        renderMegaMenu(cons, 'cons-menu-left', 'cons-menu-right');
        renderMobileMenu(pro, 'mobile-pro-content');
        renderMobileMenu(cons, 'mobile-cons-content');
        updateActiveNavState();

        // Check for window.api for Consumer navigation
        const getApi = () => (window.api && typeof window.api.getMenuStructure === 'function') ? window.api : null;
        let activeApi = getApi();

        if (!activeApi) {
            for (let i = 0; i < 10; i++) {
                await new Promise(r => setTimeout(r, 50));
                activeApi = getApi();
                if (activeApi) break;
            }
        }

        if (activeApi) {
            try {
                // Dynamically fetch Consumer catalogue structure
                const consApi = await activeApi.getMenuStructure('cons');
                if (Array.isArray(consApi) && consApi.length) {
                    cons = consApi;
                    renderMegaMenu(cons, 'cons-menu-left', 'cons-menu-right');
                    renderMobileMenu(cons, 'mobile-cons-content');
                }
            } catch (e) {
                console.warn('AGECO Consumer API navigation unavailable; using design-system fallbacks.', e);
            }
        }
    }

    /**
     * Single shared direct-entry header search.
     * Exactly one visible header input per page:
     *   <form id="headerSearchForm" class="header-search-form" role="search" action="product-list.html" method="get">
     *     <span class="header-search-icon" aria-hidden="true">🔍</span>
     *     <input id="headerSearchInput" class="header-search-input" ... />
     *   </form>
     * `searchInput` is intentionally NOT used because product detail/list pages
     * may legitimately reuse that id for page-local search fields, while the
     * global header must remain exactly one control.
     */
    function submitSearch(inputEl) {
        const input = inputEl || document.getElementById('headerSearchInput');
        const query = input ? input.value.trim() : '';
        if (query) {
            window.location.href = `product-list.html?search=${encodeURIComponent(query)}`;
        }
    }

    /**
     * Mobile Menu Overlay Toggle
     */
    function toggleMobileMenu() {
        const overlay = document.getElementById('mobileMenuOverlay');
        const btn = document.querySelector('.mobile-menu-btn');
        if (!overlay) return;

        const isActive = overlay.classList.toggle('active');
        if (btn) {
            btn.textContent = isActive ? '✕' : '☰';
        }
    }

    // Expose helpers globally
    window.AgecoDesignSystem = {
        initUniversalNavigation,
        renderMegaMenu,
        renderMobileMenu,
        renderProfessionalMegaMenu,
        renderMobileProMenu,
        updateActiveNavState,
        submitSearch,
        toggleMobileMenu,
        professionalMenuData,
        fallbackConsumerMenuData
    };

    window.submitSearch = submitSearch;
    window.toggleMobileMenu = toggleMobileMenu;
    window.initNavigation = initUniversalNavigation;
    window.initUniversalNavigation = initUniversalNavigation;
    window.professionalMenuData = professionalMenuData;

    // Automatic DOM setup
    function onReady() {
        initUniversalNavigation();

        // Sticky header behavior
        const header = document.getElementById('main-header');
        if (header) {
            window.addEventListener('scroll', () => {
                header.classList.toggle('sticky', window.scrollY > 40);
            }, { passive: true });
        }

        // Single shared direct-entry header search (no popup/dropdown).
        document.querySelectorAll('.header-search-form').forEach((form) => {
            if (form.dataset.agecoSearchBound === 'true') return;
            form.dataset.agecoSearchBound = 'true';
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = form.querySelector('input');
                submitSearch(input);
            });
        });

        // Fallback: Enter key on the shared header input (form submit already covers this).
        document.querySelectorAll('#headerSearchInput').forEach((headerSearchInput) => {
            if (headerSearchInput.dataset.agecoSearchBound === 'true') return;
            headerSearchInput.dataset.agecoSearchBound = 'true';
            headerSearchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    submitSearch(headerSearchInput);
                }
            });
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            const wrappers = document.querySelectorAll('.nav-dropdown-wrapper');
            wrappers.forEach(w => {
                if (!w.contains(e.target)) {
                    w.classList.remove('active');
                    w.querySelector('.nav-item')?.setAttribute('aria-expanded', 'false');
                }
            });
        });

        // Mobile menu button toggle
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        const mobileOverlay = document.getElementById('mobileMenuOverlay');
        if (mobileBtn && mobileOverlay) {
            mobileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleMobileMenu();
            });
        }

        // Universal navigation dropdown interaction: hover with grace period + click toggle & landing navigation
        document.querySelectorAll('.nav-dropdown-wrapper').forEach(wrapper => {
            const btn = wrapper.querySelector('.nav-item');
            if (!btn) return;

            let leaveTimeout = null;

            function openMenu() {
                if (leaveTimeout) {
                    clearTimeout(leaveTimeout);
                    leaveTimeout = null;
                }
                // Close other open menus
                document.querySelectorAll('.nav-dropdown-wrapper').forEach(other => {
                    if (other !== wrapper) {
                        other.classList.remove('active');
                        other.querySelector('.nav-item')?.setAttribute('aria-expanded', 'false');
                    }
                });
                wrapper.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
            }

            function closeMenu(delay = 0) {
                if (leaveTimeout) clearTimeout(leaveTimeout);
                if (delay > 0) {
                    leaveTimeout = setTimeout(() => {
                        wrapper.classList.remove('active');
                        btn.setAttribute('aria-expanded', 'false');
                        leaveTimeout = null;
                    }, delay);
                } else {
                    wrapper.classList.remove('active');
                    btn.setAttribute('aria-expanded', 'false');
                }
            }

            // Pointer hover with grace period (prevents "racing the disappearing menu")
            wrapper.addEventListener('mouseenter', () => openMenu());
            wrapper.addEventListener('mouseleave', () => closeMenu(280));

            // Keyboard accessibility
            wrapper.addEventListener('focusin', () => openMenu());
            wrapper.addEventListener('focusout', (e) => {
                if (!wrapper.contains(e.relatedTarget)) {
                    closeMenu(200);
                }
            });

            // Click / Tap behavior (reliable across desktop, tablet, and touch)
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const text = (btn.textContent || '').trim().toLowerCase();
                const isPro = text.includes('professional');
                const isCons = text.includes('consumer');
                const isAlreadyOpen = wrapper.classList.contains('active');

                if (!isAlreadyOpen) {
                    // First click opens and pins the menu
                    openMenu();
                } else {
                    // Second click navigates to landing page
                    if (isPro) window.location.href = 'professional.html';
                    else if (isCons) window.location.href = 'consumer.html';
                }
            });
        });

        // Mobile main accordions
        document.querySelectorAll('.mobile-accordion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const parent = btn.parentElement;
                if (!parent) return;
                parent.classList.toggle('active');
                const icon = btn.querySelector('.acc-icon');
                if (icon) {
                    icon.textContent = parent.classList.contains('active') ? '−' : '+';
                }
            });
        });

        // Escape key closes menus
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.nav-dropdown-wrapper').forEach(w => {
                    w.classList.remove('active');
                    w.querySelector('.nav-item')?.setAttribute('aria-expanded', 'false');
                });
                if (mobileOverlay) mobileOverlay.classList.remove('active');
                if (mobileBtn) mobileBtn.textContent = '☰';
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();
