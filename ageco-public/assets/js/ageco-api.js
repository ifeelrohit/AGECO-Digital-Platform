/**
 * AGECO Public Website API Client
 * Connects directly to the real AGECO Backend & PostgreSQL database.
 * No localStorage catalogues, no mock data.
 */

class AgecoPublicAPI {
    constructor() {
        // Determine base API endpoint:
        // 1. Explicit window override (e.g. window.AGECO_API_BASE = 'https://api.example.com')
        // 2. If running locally on development static server (ports 5500, 3000, 8080), route to backend port 5000
        // 3. In production reverse proxy environments, use relative '/api/v1'
        if (window.AGECO_API_BASE) {
            this.BASE_URL = window.AGECO_API_BASE.replace(/\/$/, '') + '/api/v1';
        } else if (typeof window !== 'undefined' && window.location) {
            const port = window.location.port;
            const hostname = window.location.hostname;
            if (hostname === 'localhost' || hostname === '127.0.0.1') {
                if (port === '5500' || port === '3000' || port === '8080') {
                    this.BASE_URL = 'http://localhost:5000/api/v1';
                } else if (port === '5000') {
                    this.BASE_URL = '/api/v1';
                } else {
                    this.BASE_URL = '/api/v1';
                }
            } else {
                // Production domain behind reverse proxy (e.g. NGINX routing /api/ to backend)
                this.BASE_URL = '/api/v1';
            }
        } else {
            this.BASE_URL = 'http://localhost:5000/api/v1';
        }
        this._audiencesCache = null;
        this._categoriesCache = null;
    }

    /**
     * Internal HTTP request wrapper
     */
    async request(endpoint, method = 'GET', body = null) {
        let normalizedEndpoint = endpoint || '';
        if (!normalizedEndpoint.startsWith('/')) {
            normalizedEndpoint = '/' + normalizedEndpoint;
        }

        // Map shorthand paths to canonical /catalogue routes if needed
        const cataloguePrefixes = [
            '/categories',
            '/subcategories',
            '/brands',
            '/audiences',
            '/products',
            '/product-types',
            '/attributes'
        ];
        for (const prefix of cataloguePrefixes) {
            if (
                normalizedEndpoint === prefix ||
                normalizedEndpoint.startsWith(prefix + '?') ||
                normalizedEndpoint.startsWith(prefix + '/')
            ) {
                normalizedEndpoint = '/catalogue' + normalizedEndpoint;
                break;
            }
        }

        let url = `${this.BASE_URL}${normalizedEndpoint}`;

        const options = {
            method,
            headers: {
                'Accept': 'application/json'
            }
        };
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        options.signal = controller.signal;

        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const msg = errorData.error?.message || errorData.message || `HTTP error ${response.status}`;
                throw new Error(msg);
            }
            const resData = await response.json();
            // Handle { success: true, message, data: {...} } format
            if (resData.data !== undefined) {
                if (typeof resData.data === 'object' && resData.data !== null && !Array.isArray(resData.data)) {
                    return {
                        success: resData.success !== undefined ? resData.success : true,
                        message: resData.message,
                        ...resData.data,
                        data: resData.data
                    };
                }
                return resData.data;
            }
            return resData;
        } catch (error) {
            console.error(`[AGECO API Error] ${method} ${url}:`, error);
            if (error.name === 'AbortError') {
                throw new Error('The AGECO catalogue request timed out. Please retry.');
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    /**
     * Audience normalization helper
     */
    _normalizeAudienceId(aud) {
        if (!aud) return null;
        const lower = String(aud).toLowerCase().trim();
        if (
            lower === 'consumer' ||
            lower === 'cons' ||
            lower === 'aud-consumer' ||
            lower === 'audience-consumer' ||
            lower === 'audience_consumer' ||
            lower.includes('cons')
        ) {
            return 'audience_consumer';
        }
        if (
            lower === 'professional' ||
            lower === 'pro' ||
            lower === 'aud-professional' ||
            lower === 'audience-professional' ||
            lower === 'audience_professional' ||
            lower.includes('pro')
        ) {
            return 'audience_professional';
        }
        return aud;
    }

    /**
     * Fetch Audiences
     */
    async getAudiences() {
        if (this._audiencesCache) return this._audiencesCache;
        const data = await this.request('/catalogue/audiences');
        this._audiencesCache = data;
        return data;
    }

    /**
     * Fetch Categories with optional audience filtering
     */
    async getCategories(audience = null) {
        let url = '/catalogue/categories';
        if (audience) {
            const audId = this._normalizeAudienceId(audience);
            if (audId) url += `?audienceId=${encodeURIComponent(audId)}`;
        }
        return this.request(url);
    }

    /**
     * Fetch Subcategories with optional category filtering
     */
    async getSubcategories(categoryId = null) {
        let url = '/catalogue/subcategories';
        if (categoryId) {
            url += `?categoryId=${encodeURIComponent(categoryId)}`;
        }
        return this.request(url);
    }

    /**
     * Fetch Brands
     */
    async getBrands() {
        return this.request('/catalogue/brands');
    }

    /**
     * Fetch a single product by ID, SKU, or slug
     */
    async getProductById(id) {
        if (!id) throw new Error('Product identifier is required');
        return this.request(`/catalogue/products/${encodeURIComponent(id)}`);
    }

    /**
     * Alias for getProductById
     */
    async getProduct(id) {
        return this.getProductById(id);
    }

    /**
     * Fetch Menu Hierarchy (Categories & Subcategories)
     */
    async getMenuStructure(audience) {
        try {
            const audId = this._normalizeAudienceId(audience);
            const [categories, subcategories] = await Promise.all([
                this.request(`/catalogue/categories${audId ? `?audienceId=${encodeURIComponent(audId)}` : ''}`),
                this.request('/catalogue/subcategories')
            ]);

            return categories.map(cat => ({
                id: cat.id,
                title: cat.name,
                code: cat.code,
                subs: subcategories
                    .filter(sub => sub.categoryId === cat.id || sub.catId === cat.id)
                    .map(sub => sub.name)
            }));
        } catch (err) {
            console.error('[AGECO API] getMenuStructure failed:', err);
            return [];
        }
    }

    /**
     * Fetch Products with filtering options
     */
    async getAllProducts(filters = {}) {
        let queryParams = [];
        if (typeof filters === 'boolean') {
            // Legacy signature: getAllProducts(includeUnpublished)
            if (!filters) queryParams.push('status=PUBLISHED');
        } else if (typeof filters === 'object') {
            if (filters.status) queryParams.push(`status=${encodeURIComponent(filters.status)}`);
            else queryParams.push('status=PUBLISHED');

            if (filters.category || filters.categoryId) queryParams.push(`categoryId=${encodeURIComponent(filters.category || filters.categoryId)}`);
            if (filters.subcategory || filters.subcategoryId) queryParams.push(`subcategoryId=${encodeURIComponent(filters.subcategory || filters.subcategoryId)}`);
            if (filters.brand || filters.brandId) queryParams.push(`brandId=${encodeURIComponent(filters.brand || filters.brandId)}`);
            if (filters.search) queryParams.push(`search=${encodeURIComponent(filters.search)}`);
            if (filters.productType || filters.productTypeId) queryParams.push(`productTypeId=${encodeURIComponent(filters.productType || filters.productTypeId)}`);
            if (filters.audience || filters.audienceId) {
                const audVal = this._normalizeAudienceId(filters.audience || filters.audienceId);
                queryParams.push(`audienceId=${encodeURIComponent(audVal)}`);
            }
        }

        const queryString = queryParams.length ? `?${queryParams.join('&')}` : '';
        const products = await this.request(`/catalogue/products${queryString}`);

        // Universal Randomization Rule:
        // When randomize is explicitly true or default (filters.randomize !== false and no explicit sort in filters),
        // apply the universal seeded shuffle to ensure fair catalogue distribution.
        if (Array.isArray(products) && filters && filters.randomize !== false) {
            const sortOption = filters.sort || filters.sortBy || filters.orderBy || 'recommended';
            return AgecoProductRandomizer.applyOrdering(products, sortOption, filters.seed);
        }

        return products;
    }

    /**
     * Helper to retrieve products and apply the universal ordering rule.
     */
    async getOrderedProducts(filters = {}, sortOption = 'recommended', seed = null) {
        const rawFilters = { ...filters, randomize: false };
        const products = await this.getAllProducts(rawFilters);
        return AgecoProductRandomizer.applyOrdering(products, sortOption, seed);
    }

    /**
     * Fetch Product Types / Classifications
     * Supports both getProductTypes({ categoryId, subcategoryId }) and getProductTypes(subcategoryId, categoryId)
     */
    async getProductTypes(arg1 = null, arg2 = null) {
        let subcategoryId = null;
        let categoryId = null;

        if (arg1 && typeof arg1 === 'object') {
            subcategoryId = arg1.subcategoryId || null;
            categoryId = arg1.categoryId || null;
        } else {
            subcategoryId = arg1;
            categoryId = arg2;
        }

        let url = '/catalogue/product-types';
        const params = [];
        if (subcategoryId) params.push(`subcategoryId=${encodeURIComponent(subcategoryId)}`);
        if (categoryId) params.push(`categoryId=${encodeURIComponent(categoryId)}`);
        if (params.length > 0) url += `?${params.join('&')}`;
        return this.request(url);
    }

    /**
     * Search Products across Title, SKU, Brand, Category, Product Type
     */
    async searchProducts(query) {
        if (!query || !query.trim()) return [];
        return this.request(`/catalogue/products?search=${encodeURIComponent(query.trim())}&status=PUBLISHED`);
    }

    /**
     * Submit an Enquiry to the PostgreSQL Database
     */
    async submitEnquiry(enquiryData) {
        return this.request('/enquiries', 'POST', enquiryData);
    }
}

// Global singleton instance
if (typeof window !== 'undefined') {
    window.api = new AgecoPublicAPI();
}

/* ==========================================================================
   GLOBAL ENQUIRY MODAL SYSTEM
   Replaces dead alert() prototype buttons with real PostgreSQL submissions.
   ========================================================================== */

function ensureEnquiryModal() {
    if (document.getElementById('agecoEnquiryModal')) return;

    const modalHTML = `
    <div id="agecoEnquiryModal" class="ageco-modal-overlay" style="display:none;">
        <div class="ageco-modal-dialog">
            <button type="button" class="ageco-modal-close" onclick="closeEnquiryModal()" aria-label="Close modal">&times;</button>
            <div class="ageco-modal-header">
                <div class="ageco-modal-badge" id="enquiryModalBadge">ENQUIRY</div>
                <h3 id="enquiryModalTitle" class="ageco-modal-title">Product & Technical Enquiry</h3>
                <p id="enquiryModalSubtitle" class="ageco-modal-subtitle">Submit your requirements to our engineering and sales specialists across India.</p>
            </div>

            <form id="agecoEnquiryForm" onsubmit="handleEnquiryFormSubmit(event)">
                <input type="hidden" id="enquiryAudience" value="CONSUMER">
                <input type="hidden" id="enquiryProductId" value="">
                <input type="hidden" id="enquiryProductTitle" value="">
                <input type="hidden" id="enquiryVariantSku" value="">

                <div class="ageco-form-row">
                    <div class="ageco-form-group">
                        <label for="enquiryName">Full Name <span class="req">*</span></label>
                        <input type="text" id="enquiryName" required placeholder="e.g. Ahmed Al-Otaibi">
                    </div>
                    <div class="ageco-form-group">
                        <label for="enquiryEmail">Email Address <span class="req">*</span></label>
                        <input type="email" id="enquiryEmail" required placeholder="name@domain.com">
                    </div>
                </div>

                <div class="ageco-form-row">
                    <div class="ageco-form-group">
                        <label for="enquiryPhone">Phone / WhatsApp</label>
                        <input type="tel" id="enquiryPhone" placeholder="+91 XXXXX XXXXX">
                    </div>
                    <div class="ageco-form-group">
                        <label for="enquiryCompany">Company / Organization</label>
                        <input type="text" id="enquiryCompany" placeholder="Company / Organization">
                    </div>
                </div>

                <div class="ageco-form-group">
                    <label for="enquirySubject">Subject</label>
                    <input type="text" id="enquirySubject" placeholder="e.g. Technical Datasheet Request / Bulk Supply Pricing">
                </div>

                <div class="ageco-form-group">
                    <label for="enquiryMessage">Message / Technical Requirements <span class="req">*</span></label>
                    <textarea id="enquiryMessage" rows="4" required placeholder="Please describe your project, volume requirements, specifications, or questions..."></textarea>
                </div>

                <div class="ageco-form-group ageco-consent-group" style="margin-bottom: 16px;">
                    <label for="enquiryConsent" style="display: flex; align-items: flex-start; gap: 10px; font-size: 0.875rem; color: var(--text-muted); cursor: pointer; line-height: 1.4;">
                        <input type="checkbox" id="enquiryConsent" name="enquiryConsent" required style="margin-top: 3px; accent-color: var(--accent-orange); width: 16px; height: 16px; cursor: pointer;">
                        <span>I confirm that I have read and agree to the <a href="privacy.html" target="_blank" rel="noopener noreferrer" style="color: var(--accent-orange); text-decoration: underline;">Privacy Policy</a> and consent to AGECO processing my enquiry details for engineering and sales communication. <span class="req">*</span></span>
                    </label>
                </div>

                <div id="enquiryAlertBox" class="ageco-alert" style="display:none;"></div>

                <div class="ageco-modal-actions">
                    <button type="button" class="ageco-btn ageco-btn-secondary" onclick="closeEnquiryModal()">Cancel</button>
                    <button type="submit" id="enquirySubmitBtn" class="ageco-btn ageco-btn-primary">
                        <span id="enquirySubmitSpinner" class="ageco-spinner" style="display:none;"></span>
                        <span id="enquirySubmitText">Submit Enquiry</span>
                    </button>
                </div>
            </form>

            <div id="enquirySuccessState" class="ageco-success-container" style="display:none;">
                <div class="ageco-success-icon">✓</div>
                <h4>Enquiry Received Successfully!</h4>
                <p>Thank you for contacting AGECO. Our specialized team will review your enquiry and get back to you promptly.</p>
                <div class="ageco-ref-badge">Reference Number: <strong id="enquiryRefNumber">ENQ-XXXXXX</strong></div>
                <button type="button" class="ageco-btn ageco-btn-primary" onclick="closeEnquiryModal()" style="margin-top:20px;">Done</button>
            </div>
        </div>
    </div>

    <style>
        .ageco-modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(10, 25, 47, 0.75);
            backdrop-filter: blur(6px);
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            box-sizing: border-box;
            animation: agecoFadeIn 0.2s ease-out;
        }
        @keyframes agecoFadeIn {
            from { opacity: 0; transform: scale(0.98); }
            to { opacity: 1; transform: scale(1); }
        }
        .ageco-modal-dialog {
            background: #ffffff;
            border-radius: 14px;
            width: 100%;
            max-width: 620px;
            max-height: 90vh;
            overflow-y: auto;
            position: relative;
            padding: 32px 36px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1e293b;
        }
        .ageco-modal-close {
            position: absolute;
            top: 18px;
            right: 22px;
            background: #f1f5f9;
            border: none;
            width: 34px;
            height: 34px;
            border-radius: 50%;
            font-size: 24px;
            line-height: 1;
            color: #475569;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .ageco-modal-close:hover {
            background: #e2e8f0;
            color: #0f172a;
        }
        .ageco-modal-badge {
            display: inline-block;
            background: rgba(245, 130, 32, 0.12);
            color: #f58220;
            font-weight: 700;
            font-size: 11px;
            letter-spacing: 1px;
            padding: 4px 10px;
            border-radius: 6px;
            margin-bottom: 8px;
        }
        .ageco-modal-title {
            margin: 0 0 6px 0;
            font-size: 22px;
            font-weight: 700;
            color: #00204a;
        }
        .ageco-modal-subtitle {
            margin: 0 0 24px 0;
            font-size: 13.5px;
            color: #64748b;
            line-height: 1.45;
        }
        .ageco-form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
        }
        @media (max-width: 600px) {
            .ageco-form-row { grid-template-columns: 1fr; }
            .ageco-modal-dialog { padding: 24px 20px; }
        }
        .ageco-form-group {
            margin-bottom: 16px;
        }
        .ageco-form-group label {
            display: block;
            font-size: 12.5px;
            font-weight: 600;
            color: #334155;
            margin-bottom: 6px;
        }
        .ageco-form-group label .req {
            color: #ef4444;
        }
        .ageco-form-group input,
        .ageco-form-group textarea {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            font-size: 14px;
            color: #0f172a;
            box-sizing: border-box;
            outline: none;
            transition: border-color 0.2s, box-shadow 0.2s;
            font-family: inherit;
        }
        .ageco-form-group input:focus,
        .ageco-form-group textarea:focus {
            border-color: #f58220;
            box-shadow: 0 0 0 3px rgba(245, 130, 32, 0.15);
        }
        .ageco-modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 12px;
            margin-top: 24px;
        }
        .ageco-btn {
            padding: 11px 22px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .ageco-btn-secondary {
            background: #f1f5f9;
            color: #475569;
        }
        .ageco-btn-secondary:hover {
            background: #e2e8f0;
            color: #1e293b;
        }
        .ageco-btn-primary {
            background: #f58220;
            color: #ffffff;
        }
        .ageco-btn-primary:hover {
            background: #e07212;
            box-shadow: 0 4px 12px rgba(245, 130, 32, 0.3);
        }
        .ageco-alert {
            padding: 10px 14px;
            border-radius: 8px;
            font-size: 13px;
            margin-bottom: 16px;
        }
        .ageco-alert.error {
            background: #fef2f2;
            color: #b91c1c;
            border: 1px solid #fecaca;
        }
        .ageco-success-container {
            text-align: center;
            padding: 30px 10px;
        }
        .ageco-success-icon {
            width: 58px;
            height: 58px;
            border-radius: 50%;
            background: #ecfdf5;
            color: #10b981;
            font-size: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 18px auto;
            border: 2px solid #a7f3d0;
        }
        .ageco-success-container h4 {
            font-size: 20px;
            margin: 0 0 10px 0;
            color: #00204a;
        }
        .ageco-success-container p {
            color: #64748b;
            font-size: 14px;
            line-height: 1.5;
            margin: 0 0 20px 0;
        }
        .ageco-ref-badge {
            display: inline-block;
            background: #f8fafc;
            border: 1px dashed #cbd5e1;
            padding: 10px 18px;
            border-radius: 8px;
            font-size: 14px;
            color: #334155;
        }
        .ageco-ref-badge strong {
            color: #f58220;
            font-family: monospace;
            font-size: 15px;
            margin-left: 6px;
        }
        .ageco-spinner {
            width: 14px;
            height: 14px;
            border: 2px solid #ffffff;
            border-top-color: transparent;
            border-radius: 50%;
            animation: agecoSpin 0.7s linear infinite;
        }
        @keyframes agecoSpin {
            to { transform: rotate(360deg); }
        }
    </style>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('agecoEnquiryModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeEnquiryModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const m = document.getElementById('agecoEnquiryModal');
            if (m && m.style.display !== 'none') closeEnquiryModal();
        }
    });
}

/**
 * Open the Enquiry Modal with prefilled contextual values
 */
function openEnquiryModal(type = 'CONSUMER', context = {}) {
    ensureEnquiryModal();
    const modal = document.getElementById('agecoEnquiryModal');
    const form = document.getElementById('agecoEnquiryForm');
    const success = document.getElementById('enquirySuccessState');
    const alertBox = document.getElementById('enquiryAlertBox');

    form.reset();
    form.style.display = 'block';
    success.style.display = 'none';
    alertBox.style.display = 'none';

    const isPro = String(type).toUpperCase().includes('PRO') ||
                  String(type) === 'audience_professional' ||
                  String(context.audienceId || '').toLowerCase().includes('pro');
    document.getElementById('enquiryAudience').value = isPro ? 'PROFESSIONAL' : 'CONSUMER';
    document.getElementById('enquiryModalBadge').textContent = isPro ? 'PROFESSIONAL ENQUIRY' : 'CONSUMER ENQUIRY';

    if (context.productTitle) {
        document.getElementById('enquiryModalTitle').textContent = `Enquiry: ${context.productTitle}`;
        const qtySuffix = (context.quantity && Number(context.quantity) > 1) ? ` [Qty: ${context.quantity} units]` : '';
        document.getElementById('enquirySubject').value = `Technical Inquiry: ${context.productTitle}${context.sku ? ` (${context.sku})` : ''}${qtySuffix}`;
        document.getElementById('enquiryProductId').value = context.productId || '';
        document.getElementById('enquiryProductTitle').value = context.productTitle || '';
        document.getElementById('enquiryVariantSku').value = context.sku || context.variantSku || '';
        if (context.quantity && Number(context.quantity) > 1) {
            document.getElementById('enquiryMessage').value = `Estimated Project Quantity: ${context.quantity} units.\n\n`;
        }
    } else {
        document.getElementById('enquiryModalTitle').textContent = isPro ? 'Professional Solutions Enquiry' : 'Consumer Product Enquiry';
        document.getElementById('enquirySubject').value = isPro ? 'Infrastructure / Commercial Project Inquiry' : 'General Product Information Request';
        document.getElementById('enquiryProductId').value = '';
        document.getElementById('enquiryProductTitle').value = '';
        document.getElementById('enquiryVariantSku').value = '';
    }

    modal.style.display = 'flex';
}

function closeEnquiryModal() {
    const modal = document.getElementById('agecoEnquiryModal');
    if (modal) modal.style.display = 'none';
}

/**
 * Handle Real PostgreSQL Enquiry Form Submission
 */
async function handleEnquiryFormSubmit(e) {
    e.preventDefault();
    const form = document.getElementById('agecoEnquiryForm');
    const alertBox = document.getElementById('enquiryAlertBox');
    const submitBtn = document.getElementById('enquirySubmitBtn');
    const spinner = document.getElementById('enquirySubmitSpinner');
    const btnText = document.getElementById('enquirySubmitText');

    alertBox.style.display = 'none';
    alertBox.className = 'ageco-alert';

    const name = document.getElementById('enquiryName').value.trim();
    const email = document.getElementById('enquiryEmail').value.trim();
    const phone = document.getElementById('enquiryPhone').value.trim();
    const company = document.getElementById('enquiryCompany').value.trim();
    const subject = document.getElementById('enquirySubject').value.trim();
    const message = document.getElementById('enquiryMessage').value.trim();
    const audience = document.getElementById('enquiryAudience').value;
    const productId = document.getElementById('enquiryProductId').value.trim() || undefined;
    const productTitle = document.getElementById('enquiryProductTitle').value.trim() || undefined;
    const variantSku = document.getElementById('enquiryVariantSku').value.trim() || undefined;

    if (!name) {
        alertBox.textContent = 'Please provide your full name.';
        alertBox.className = 'ageco-alert error';
        alertBox.style.display = 'block';
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        alertBox.textContent = 'Please enter a valid email address.';
        alertBox.className = 'ageco-alert error';
        alertBox.style.display = 'block';
        return;
    }

    const consentCheckbox = document.getElementById('enquiryConsent');
    if (!consentCheckbox || !consentCheckbox.checked) {
        alertBox.textContent = 'Please confirm that you agree to the Privacy Policy and consent to processing your enquiry.';
        alertBox.className = 'ageco-alert error';
        alertBox.style.display = 'block';
        return;
    }

    if (!message || message.length < 5) {
        alertBox.textContent = 'Please describe your project, volume requirements, or questions.';
        alertBox.className = 'ageco-alert error';
        alertBox.style.display = 'block';
        return;
    }

    // Append consent record to message for verifiable audit trail in PostgreSQL
    const consentTimestamp = new Date().toISOString();
    const messageWithConsent = `${message}\n\n[Consent Recorded: Privacy Policy accepted by user at ${consentTimestamp} via web form]`;

    try {
        submitBtn.disabled = true;
        spinner.style.display = 'inline-block';
        btnText.textContent = 'Submitting...';

        const result = await window.api.submitEnquiry({
            name,
            contactName: name,
            email,
            phone,
            companyName: company,
            company,
            subject,
            message: messageWithConsent,
            consentGiven: true,
            consentTimestamp,
            audience,
            productId,
            productTitle,
            variantSku
        });

        // Show Success
        form.style.display = 'none';
        const successState = document.getElementById('enquirySuccessState');
        const refNumberEl = document.getElementById('enquiryRefNumber');
        const ref = result.data?.referenceNumber || result.referenceNumber || `ENQ-${Date.now().toString().slice(-6)}`;
        refNumberEl.textContent = ref;
        successState.style.display = 'block';

    } catch (err) {
        alertBox.textContent = err.message || 'Unable to submit enquiry. Please check your network and try again.';
        alertBox.className = 'ageco-alert error';
        alertBox.style.display = 'block';
    } finally {
        submitBtn.disabled = false;
        spinner.style.display = 'none';
        btnText.textContent = 'Submit Enquiry';
    }
}

// Global modal triggers binding
if (typeof window !== 'undefined') {
    window.openEnquiryModal = openEnquiryModal;
    window.closeEnquiryModal = closeEnquiryModal;
    window.handleEnquiryFormSubmit = handleEnquiryFormSubmit;
}

/**
 * Universal Navigation and Search Initializer
 */
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        ensureEnquiryModal();

        // Shared header search is handled once in assets/js/ageco-components.js.
        // Do NOT bind #searchInput here: several catalogue pages legitimately use
        // that id for page-local/product search wiring, and double-binding the
        // global header behaviour would create a second search implementation.

        // Intercept legacy enquiry buttons if they still have prototype onclick alerts
        document.querySelectorAll('button, a').forEach(el => {
            const onclickAttr = el.getAttribute('onclick');
            if (onclickAttr && onclickAttr.includes('alert(')) {
                if (onclickAttr.toLowerCase().includes('professional')) {
                    el.removeAttribute('onclick');
                    el.addEventListener('click', (e) => {
                        e.preventDefault();
                        openEnquiryModal('PROFESSIONAL');
                    });
                } else if (onclickAttr.toLowerCase().includes('consumer')) {
                    el.removeAttribute('onclick');
                    el.addEventListener('click', (e) => {
                        e.preventDefault();
                        openEnquiryModal('CONSUMER');
                    });
                }
            }
        });
    });
}

/**
 * =============================================================================
 * UNIVERSAL PRODUCT RANDOMIZATION & STABLE ORDERING SYSTEM
 * =============================================================================
 * A universal, reusable module that provides deterministic, unbiased pseudo-random
 * ordering across all catalogue listing pages, categories, subcategories,
 * product types, audiences, and search results.
 *
 * KEY GUARANTEES:
 * 1. Product Integrity: Preserves product object identity, SKUs, attributes,
 *    and verified primary images intact. Never swaps or mixes properties.
 * 2. Unbiased Shuffling: Uses Mulberry32 PRNG with a Fisher-Yates shuffle algorithm.
 *    Eliminates biases inherent in Math.random() sorting.
 * 3. Stable Browsing Session: Uses a deterministic seed stored in sessionStorage.
 *    Products maintain their randomized order when opening a detail page and returning,
 *    switching pagination pages, or triggering component rerenders.
 * 4. Sorting Precedence: Explicit user sorting (e.g. name-asc, name-desc) overrides
 *    randomization. Default/recommended ordering applies universal stable shuffle.
 * 5. Pagination Safety: Pagination operates on the complete logically ordered array,
 *    preventing duplicate cards or omitted items across pagination pages.
 */
class AgecoProductRandomizer {
    static SESSION_SEED_KEY = 'ageco_catalogue_browse_seed';

    /**
     * Get or initialize a stable 32-bit numeric seed for the current browser session.
     * Persisted in sessionStorage so page transitions and back-button navigation
     * retain the exact same ordering.
     */
    static getSessionSeed(forceNew = false) {
        try {
            if (!forceNew && typeof window !== 'undefined' && window.sessionStorage) {
                const stored = window.sessionStorage.getItem(AgecoProductRandomizer.SESSION_SEED_KEY);
                if (stored !== null) {
                    const parsed = parseInt(stored, 10);
                    if (!isNaN(parsed) && parsed !== 0) {
                        return parsed;
                    }
                }
            }
        } catch (e) {
            // sessionStorage access might fail in private browsing mode or sandboxed iframes
        }

        // Generate high-entropy 32-bit integer seed
        const newSeed = ((Math.random() * 0xFFFFFFFF) >>> 0) || 123456789;
        try {
            if (typeof window !== 'undefined' && window.sessionStorage) {
                window.sessionStorage.setItem(AgecoProductRandomizer.SESSION_SEED_KEY, String(newSeed));
            }
        } catch (e) {
            // Silently fall back to in-memory seed
        }
        return newSeed;
    }

    /**
     * Clear or regenerate the browsing seed (e.g., when explicitly refreshing or resetting session).
     */
    static resetSessionSeed() {
        return AgecoProductRandomizer.getSessionSeed(true);
    }

    /**
     * Mulberry32: Fast, high-quality, 32-bit seeded pseudo-random number generator.
     * Returns a float in [0, 1).
     */
    static createPrng(seed) {
        let s = (seed >>> 0) || 1;
        return function nextRandom() {
            s = (s + 0x6D2B79F5) | 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    /**
     * Fisher-Yates shuffle using deterministic Mulberry32 PRNG.
     * Returns a new shuffled array without mutating the original input array.
     * Does not alter or reassign any product fields or image URLs.
     */
    static shuffle(items, seed) {
        if (!Array.isArray(items) || items.length <= 1) {
            return Array.isArray(items) ? items.slice() : [];
        }

        const effectiveSeed = (seed !== undefined && seed !== null)
            ? (seed >>> 0)
            : AgecoProductRandomizer.getSessionSeed();

        const rng = AgecoProductRandomizer.createPrng(effectiveSeed);
        const copy = items.slice();

        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            const temp = copy[i];
            copy[i] = copy[j];
            copy[j] = temp;
        }

        return copy;
    }

    /**
     * Universal ordering pipeline:
     * - Respects explicit sort orders ('name-asc', 'name-desc', 'price-asc', etc.).
     * - Defaults to stable seeded pseudo-random ordering when sortOption is 'recommended',
     *   'default', empty, or null.
     */
    static applyOrdering(items, sortOption = 'recommended', customSeed = null) {
        if (!Array.isArray(items)) return [];
        const normalizedSort = String(sortOption || 'recommended').toLowerCase().trim();

        // Explicit user sorting options have precedence
        if (normalizedSort === 'name-asc') {
            return items.slice().sort((a, b) => {
                const nameA = String(a.name || a.title || '').trim().toLowerCase();
                const nameB = String(b.name || b.title || '').trim().toLowerCase();
                return nameA.localeCompare(nameB);
            });
        }

        if (normalizedSort === 'name-desc') {
            return items.slice().sort((a, b) => {
                const nameA = String(a.name || a.title || '').trim().toLowerCase();
                const nameB = String(b.name || b.title || '').trim().toLowerCase();
                return nameB.localeCompare(nameA);
            });
        }

        // Universal Randomization Rule (Default / Recommended)
        return AgecoProductRandomizer.shuffle(items, customSeed);
    }

    /**
     * Paginate an ordered items array.
     * Ensures consistent page slicing without omissions or cross-page duplicates.
     */
    static paginate(items, page = 1, pageSize = 24) {
        if (!Array.isArray(items)) {
            return {
                items: [],
                totalItems: 0,
                totalPages: 0,
                currentPage: 1,
                pageSize: pageSize,
                hasNextPage: false,
                hasPrevPage: false
            };
        }

        const validPageSize = Math.max(1, parseInt(pageSize, 10) || 24);
        const totalItems = items.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / validPageSize));
        const validPage = Math.min(Math.max(1, parseInt(page, 10) || 1), totalPages);

        const startIndex = (validPage - 1) * validPageSize;
        const endIndex = Math.min(startIndex + validPageSize, totalItems);
        const pageItems = items.slice(startIndex, endIndex);

        return {
            items: pageItems,
            totalItems,
            totalPages,
            currentPage: validPage,
            pageSize: validPageSize,
            startIndex: totalItems === 0 ? 0 : startIndex + 1,
            endIndex,
            hasNextPage: validPage < totalPages,
            hasPrevPage: validPage > 1
        };
    }
}

// Expose on global window object and API class
if (typeof window !== 'undefined') {
    window.AgecoProductRandomizer = AgecoProductRandomizer;
}
if (typeof AgecoPublicAPI !== 'undefined') {
    AgecoPublicAPI.Randomizer = AgecoProductRandomizer;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AgecoProductRandomizer };
}
