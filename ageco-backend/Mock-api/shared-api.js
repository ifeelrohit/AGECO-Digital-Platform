/**
 * AGECO Shared Backend API Service
 * Centralized data source for the Public Website and Admin Panel.
 */
class AgecoBackendAPI {
    constructor() {
        this.initDatabase();
    }

    initDatabase() {
        // Using v2 flag to override and flush the old incomplete prototype data
        if (!localStorage.getItem('ageco_db_v2_initialized')) {
            const categories = [
                { id: 'c_ha', audId: 'cons', name: 'Home Appliances' },
                { id: 'c_es', audId: 'cons', name: 'Electrical Solutions' },
                { id: 'c_ls', audId: 'cons', name: 'Lighting Solutions' },
                { id: 'c_ks', audId: 'cons', name: 'Kitchen Solutions' },
                { id: 'c_bs', audId: 'cons', name: 'Bathroom Solutions' },
                { id: 'c_sh', audId: 'cons', name: 'Smart Home Solutions' },
                { id: 'p_ei', audId: 'pro', name: 'Electrical Infrastructure' },
                { id: 'p_cs', audId: 'pro', name: 'Commercial Solutions' },
                { id: 'p_ip', audId: 'pro', name: 'Industrial & Process Solutions' },
                { id: 'p_bs', audId: 'pro', name: 'Building Solutions' },
                { id: 'p_is', audId: 'pro', name: 'Infrastructure Solutions' },
                { id: 'p_pc', audId: 'pro', name: 'Project & Consulting' }
            ];

            const rawSubcategories = [
                // --- CONSUMERS (66 Subcategories) ---
                // Home Appliances (14)
                { catId: 'c_ha', name: 'Fans' }, { catId: 'c_ha', name: 'Air Conditioners' }, { catId: 'c_ha', name: 'Air Coolers' }, { catId: 'c_ha', name: 'Refrigerators' }, { catId: 'c_ha', name: 'Washing Machines' }, { catId: 'c_ha', name: 'Water Heaters & Geysers' }, { catId: 'c_ha', name: 'Room Heaters' }, { catId: 'c_ha', name: 'Televisions' }, { catId: 'c_ha', name: 'Air Purifiers' }, { catId: 'c_ha', name: 'Water Purifiers' }, { catId: 'c_ha', name: 'Sound Bar' }, { catId: 'c_ha', name: 'Garment Care' }, { catId: 'c_ha', name: 'Small Home Appliances' }, { catId: 'c_ha', name: 'Personal Grooming' },
                // Electrical Solutions (10)
                { catId: 'c_es', name: 'Switches & Sockets' }, { catId: 'c_es', name: 'MCBs & Protection Devices' }, { catId: 'c_es', name: 'Distribution Boards' }, { catId: 'c_es', name: 'Wires & Cables' }, { catId: 'c_es', name: 'Plugs & Adapters' }, { catId: 'c_es', name: 'Extension Boards' }, { catId: 'c_es', name: 'Modular Electrical Accessories' }, { catId: 'c_es', name: 'Doorbells & Chimes' }, { catId: 'c_es', name: 'Electrical Safety Products' }, { catId: 'c_es', name: 'Home Distribution Solutions' },
                // Lighting Solutions (12)
                { catId: 'c_ls', name: 'LED Bulbs' }, { catId: 'c_ls', name: 'LED Tubelights' }, { catId: 'c_ls', name: 'Downlights / Panel Lights' }, { catId: 'c_ls', name: 'Surface Light' }, { catId: 'c_ls', name: 'Spotlights' }, { catId: 'c_ls', name: 'Pendant Lights / Hanging Light' }, { catId: 'c_ls', name: 'Decorative Lights' }, { catId: 'c_ls', name: 'Outdoor Lighting' }, { catId: 'c_ls', name: 'Garden & Landscape Lighting' }, { catId: 'c_ls', name: 'Smart Lighting' }, { catId: 'c_ls', name: 'Emergency Lighting' }, { catId: 'c_ls', name: 'Commercial Lighting' },
                // Kitchen Solutions (12)
                { catId: 'c_ks', name: 'Chimneys' }, { catId: 'c_ks', name: 'Built-in Hobs' }, { catId: 'c_ks', name: 'Gas & Induction Cooktops' }, { catId: 'c_ks', name: 'Ovens' }, { catId: 'c_ks', name: 'Microwave Ovens' }, { catId: 'c_ks', name: 'Dishwashers' }, { catId: 'c_ks', name: 'Refrigerators & Freezers' }, { catId: 'c_ks', name: 'Kitchen Exhaust Solutions' }, { catId: 'c_ks', name: 'Water Purification' }, { catId: 'c_ks', name: 'Small Kitchen Appliances' }, { catId: 'c_ks', name: 'Kitchen Electrical Accessories' }, { catId: 'c_ks', name: 'Modular Kitchen Solutions' },
                // Bathroom Solutions (11)
                { catId: 'c_bs', name: 'Faucets & Taps' }, { catId: 'c_bs', name: 'Showers' }, { catId: 'c_bs', name: 'Hand Showers' }, { catId: 'c_bs', name: 'Sanitaryware' }, { catId: 'c_bs', name: 'Wash Basins' }, { catId: 'c_bs', name: 'Toilets & WC' }, { catId: 'c_bs', name: 'Bathtubs' }, { catId: 'c_bs', name: 'Bathroom Accessories' }, { catId: 'c_bs', name: 'Health Faucets' }, { catId: 'c_bs', name: 'Bathroom Fittings' }, { catId: 'c_bs', name: 'Premium Bathroom Solutions' },
                // Smart Home Solutions (7)
                { catId: 'c_sh', name: 'Smart Switches' }, { catId: 'c_sh', name: 'Smart Lighting' }, { catId: 'c_sh', name: 'Smart Plugs' }, { catId: 'c_sh', name: 'Smart Doorbells' }, { catId: 'c_sh', name: 'Home Automation' }, { catId: 'c_sh', name: 'Energy Monitoring' }, { catId: 'c_sh', name: 'Smart Climate Control' },

                // --- PROFESSIONALS (74 Subcategories) ---
                // Electrical Infrastructure (17)
                { catId: 'p_ei', name: 'Cables & Wires' }, { catId: 'p_ei', name: 'Cable Assemblies' }, { catId: 'p_ei', name: 'Cable Glands & Termination' }, { catId: 'p_ei', name: 'Cable Protection & Guiding Systems' }, { catId: 'p_ei', name: 'Connectors & Electrical Accessories' }, { catId: 'p_ei', name: 'Switchgear & Controlgear' }, { catId: 'p_ei', name: 'Low Voltage Products & Systems' }, { catId: 'p_ei', name: 'Medium Voltage Products & Systems' }, { catId: 'p_ei', name: 'Power Distribution' }, { catId: 'p_ei', name: 'Distribution Boards & Panels' }, { catId: 'p_ei', name: 'Power Quality Solutions' }, { catId: 'p_ei', name: 'Metering & Measurement' }, { catId: 'p_ei', name: 'Energy Monitoring' }, { catId: 'p_ei', name: 'Current Transformers & Transducers' }, { catId: 'p_ei', name: 'Network & Distribution Components' }, { catId: 'p_ei', name: 'Enclosures, Boxes & Cabinets' }, { catId: 'p_ei', name: 'Electrical Safety & Protection' },
                // Commercial Solutions (7)
                { catId: 'p_cs', name: 'Professional Lighting' }, { catId: 'p_cs', name: 'Commercial Lighting Systems' }, { catId: 'p_cs', name: 'Heavy Duty Fans' }, { catId: 'p_cs', name: 'Commercial Electrical Solutions' }, { catId: 'p_cs', name: 'Commercial Power Solutions' }, { catId: 'p_cs', name: 'Commercial Energy Management' }, { catId: 'p_cs', name: 'Commercial Electrical Accessories' },
                // Industrial & Process Solutions (16)
                { catId: 'p_ip', name: 'Industrial Automation & Control' }, { catId: 'p_ip', name: 'CNC & Machine Tool Solutions' }, { catId: 'p_ip', name: 'Industrial Robotics' }, { catId: 'p_ip', name: 'PLC & Control Systems' }, { catId: 'p_ip', name: 'Drives & Motor Control' }, { catId: 'p_ip', name: 'Motors' }, { catId: 'p_ip', name: 'Industrial Sensors' }, { catId: 'p_ip', name: 'Industrial Communication' }, { catId: 'p_ip', name: 'Industrial Electrical Components' }, { catId: 'p_ip', name: 'Industrial Cables & Connections' }, { catId: 'p_ip', name: 'Specialty Chemicals' }, { catId: 'p_ip', name: 'Industrial Fluids' }, { catId: 'p_ip', name: 'Synthetic Materials' }, { catId: 'p_ip', name: 'Polymers & Resins' }, { catId: 'p_ip', name: 'Plasticizers & Polymer Modifiers' }, { catId: 'p_ip', name: 'Process Technologies & Licensing' },
                // Building Solutions (10)
                { catId: 'p_bs', name: 'Building Automation & Control' }, { catId: 'p_bs', name: 'Building Electrical Systems' }, { catId: 'p_bs', name: 'Building Management Systems' }, { catId: 'p_bs', name: 'Energy Management' }, { catId: 'p_bs', name: 'Lighting Control' }, { catId: 'p_bs', name: 'HVAC & Climate Control' }, { catId: 'p_bs', name: 'Safety & Security Systems' }, { catId: 'p_bs', name: 'Smart Building Solutions' }, { catId: 'p_bs', name: 'Building Distribution' }, { catId: 'p_bs', name: 'Building Electrical Accessories' },
                // Infrastructure Solutions (12)
                { catId: 'p_is', name: 'MV Distribution & Grid Automation' }, { catId: 'p_is', name: 'Critical Power' }, { catId: 'p_is', name: 'Data Centre Power Solutions' }, { catId: 'p_is', name: 'Data Centre Cooling' }, { catId: 'p_is', name: 'Racks & Enclosures' }, { catId: 'p_is', name: 'Power Backup Solutions' }, { catId: 'p_is', name: 'Solar Solutions' }, { catId: 'p_is', name: 'Energy Storage' }, { catId: 'p_is', name: 'Power Quality & Reliability' }, { catId: 'p_is', name: 'Grid & Utility Solutions' }, { catId: 'p_is', name: 'Infrastructure Electrical Systems' }, { catId: 'p_is', name: 'eMobility & EV Infrastructure' },
                // Project & Consulting (12)
                { catId: 'p_pc', name: 'Project Consultation' }, { catId: 'p_pc', name: 'Solution Design' }, { catId: 'p_pc', name: 'Engineering Support' }, { catId: 'p_pc', name: 'Product Selection' }, { catId: 'p_pc', name: 'System Integration' }, { catId: 'p_pc', name: 'Supply & Procurement' }, { catId: 'p_pc', name: 'Installation Support' }, { catId: 'p_pc', name: 'Testing & Commissioning' }, { catId: 'p_pc', name: 'Maintenance & After-Sales Support' }, { catId: 'p_pc', name: 'Field Services' }, { catId: 'p_pc', name: 'Technical Support' }, { catId: 'p_pc', name: 'Turnkey Project Solutions' }
            ];

            // Auto-generate IDs and format
            const subcategories = rawSubcategories.map((sub, idx) => ({
                id: `s_${idx}`,
                catId: sub.catId,
                name: sub.name
            }));

            const brands = [
                { id: 'b_hav', name: 'Havells' }, { id: 'b_phi', name: 'Philips' }, { id: 'b_lg', name: 'LG' },
                { id: 'b_whi', name: 'Whirlpool' }, { id: 'b_sie', name: 'Siemens' }
            ];

            localStorage.setItem('ageco_audiences', JSON.stringify([{ id: 'cons', name: 'For Consumers' }, { id: 'pro', name: 'For Professionals' }]));
            localStorage.setItem('ageco_categories', JSON.stringify(categories));
            localStorage.setItem('ageco_subcategories', JSON.stringify(subcategories));
            localStorage.setItem('ageco_brands', JSON.stringify(brands));
            localStorage.setItem('ageco_db_v2_initialized', 'true');
        }
    }

    async request(endpoint, method = 'GET', body = null) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let data = JSON.parse(localStorage.getItem(`ageco_${endpoint}`)) || [];
                if (method === 'GET') {
                    resolve(data);
                } else if (method === 'POST') {
                    const newItem = { ...body, id: `${endpoint}-${Date.now()}` };
                    data.push(newItem);
                    localStorage.setItem(`ageco_${endpoint}`, JSON.stringify(data));
                    resolve(newItem);
                } else if (method === 'PUT') {
                    const idx = data.findIndex(item => item.id === body.id);
                    if (idx > -1) data[idx] = body;
                    localStorage.setItem(`ageco_${endpoint}`, JSON.stringify(data));
                    resolve(body);
                }
            }, 100);
        });
    }

    async getMenuStructure(audienceId) {
        const categories = await this.request('categories');
        const subcategories = await this.request('subcategories');
        
        return categories
            .filter(c => c.audId === audienceId)
            .map(c => ({
                title: c.name,
                subs: subcategories.filter(s => s.catId === c.id).map(s => s.name)
            }));
    }

    async getAllProducts(includeUnpublished = false) {
        const products = await this.request('products');
        if (includeUnpublished) return products;
        return products.filter(p => p.status === 'Published');
    }

    async getAllBrands() {
        return this.request('brands');
    }

    async saveProduct(product) {
        return product.id ? this.request('products', 'PUT', product) : this.request('products', 'POST', product);
    }
}

window.api = new AgecoBackendAPI();