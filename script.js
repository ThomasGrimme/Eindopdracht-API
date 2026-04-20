/**
 * ============================================================================
 * OCEANIC OS - ZENITH XIV (OMNI-CORE UPGRADE)
 * Systems: Canvas 2D Holographics, Kinetic Data viz, CRT Simulation
 * Status: OPTIMIZED // NO-3D-DEPENDENCY
 * ============================================================================
 */

// --- VISUAL FX: ENHANCED MATRIX SCRAMBLER ---
class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}—=+*^?#________';
        this.update = this.update.bind(this);
    }
    setText(newText) {
        const oldText = this.el.innerText;
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise((resolve) => this.resolve = resolve);
        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }
    update() {
        let output = '';
        let complete = 0;
        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.randomChar();
                    this.queue[i].char = char;
                }
                // Upgrade: Random coloring for glitch effect
                const color = Math.random() > 0.9 ? '#ff0055' : 'inherit';
                output += `<span class="dud" style="color:${color}">${char}</span>`;
            } else {
                output += from;
            }
        }
        this.el.innerHTML = output;
        if (complete === this.queue.length) {
            if(this.resolve) this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }
    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}

// --- NEW MODULE: HOLO CANVAS ENGINE (REPLACES 3D) ---
// Renders procedural wireframes using raw 2D Canvas math
class HoloCanvasEngine {
    constructor(containerId) {
        this.container = document.querySelector(containerId);
        if (!this.container) return;

        // Create Canvas
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container.prepend(this.canvas);
        
        // Configuration
        this.points = [];
        this.rotation = 0;
        this.mode = 'IDLE'; // IDLE, SCAN, LOCKED
        this.scanY = 0;
        this.color = '#00f3ff';
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Generate initial shape
        this.generateGeometry('INIT');
        this.animate();
    }

    resize() {
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.cx = this.width / 2;
        this.cy = this.height / 2;
    }

    generateGeometry(seed) {
        this.points = [];
        // Procedural Hull Generation (Sine wave stacks)
        const layers = 20;
        const segments = 30;
        
        // Simple hash for variety based on name
        let hash = 0;
        for(let i=0; i<seed.length; i++) hash += seed.charCodeAt(i);

        for(let y = 0; y < layers; y++) {
            let radius = (Math.sin(y * 0.2) * 100) + 50;
            // Modify shape based on hash
            if (hash % 2 === 0) radius *= Math.cos(y*0.1); 
            
            for(let i = 0; i < segments; i++) {
                const angle = (i / segments) * Math.PI * 2;
                this.points.push({
                    x: Math.cos(angle) * radius,
                    y: (y * 15) - 150, // Center vertically
                    z: Math.sin(angle) * radius,
                    oX: Math.cos(angle) * radius, // Original positions for morphing
                    oY: (y * 15) - 150,
                    oZ: Math.sin(angle) * radius
                });
            }
        }
    }

    rotatePoint(p, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const x = p.x * cos - p.z * sin;
        const z = p.x * sin + p.z * cos;
        return { x: x, y: p.y, z: z };
    }

    animate() {
        this.ctx.fillStyle = 'rgba(5, 10, 16, 0.3)'; // Trail effect
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.rotation += 0.01;
        this.scanY += 2;
        if(this.scanY > this.height) this.scanY = 0;

        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();

        for (let i = 0; i < this.points.length; i++) {
            let p = this.points[i];
            
            // Apply Rotation
            let rp = this.rotatePoint(p, this.rotation);
            
            // Perspective Projection
            let scale = 300 / (300 + rp.z);
            let x2d = (rp.x * scale) + this.cx;
            let y2d = (rp.y * scale) + this.cy;

            // Draw Point
            if (i === 0) this.ctx.moveTo(x2d, y2d);
            
            // Connect lines (simulate wireframe)
            if (i % 30 !== 0) { // Don't connect wrapped ends perfectly for "glitch" look
                this.ctx.lineTo(x2d, y2d);
            } else {
                this.ctx.moveTo(x2d, y2d);
            }

            // Draw "nodes"
            if (Math.random() > 0.99) {
                this.ctx.fillStyle = '#fff';
                this.ctx.fillRect(x2d-1, y2d-1, 3, 3);
            }
        }
        
        this.ctx.stroke();

        // Hologram Scanline
        this.ctx.fillStyle = `rgba(0, 243, 255, 0.1)`;
        this.ctx.fillRect(0, this.scanY, this.width, 20);
        this.ctx.fillStyle = `rgba(0, 243, 255, 0.5)`;
        this.ctx.fillRect(0, this.scanY, this.width, 2);

        requestAnimationFrame(() => this.animate());
    }

    triggerGlitch() {
        this.ctx.translate(Math.random()*10 - 5, Math.random()*10 - 5);
        setTimeout(() => this.ctx.setTransform(1,0,0,1,0,0), 50);
    }
}

// --- NEW MODULE: GLOBAL CRT & GLITCH FX ---
class GlobalGlitchController {
    constructor() {
        this.root = document.documentElement;
        this.active = false;
        this.init();
    }

    init() {
        // Create CRT overlay structure if not exists
        if(!document.getElementById('crt-overlay')) {
            const d = document.createElement('div');
            d.id = 'crt-overlay';
            d.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
                background-size: 100% 2px, 3px 100%;
                pointer-events: none; z-index: 9999;
                opacity: 0.8;
            `;
            document.body.appendChild(d);
        }
    }

    hardGlitch() {
        document.body.style.filter = 'invert(1) skewX(20deg)';
        setTimeout(() => {
            document.body.style.filter = 'none';
            document.body.style.transform = 'scale(1.01)';
            setTimeout(() => document.body.style.transform = 'scale(1)', 50);
        }, 100);
    }
}

// --- NEW MODULE: DATA VISUALIZER (GRAPHS) ---
class DataVisualizer {
    constructor() {
        this.container = document.createElement('div');
        this.container.id = 'data-viz-overlay';
        this.container.style.cssText = "margin-top: 15px; border-top: 1px dashed var(--cyan-dim); padding-top:10px;";
        // Insert after specs
        const specs = document.querySelector('.specs-container');
        if(specs) specs.parentNode.insertBefore(this.container, specs.nextSibling);
    }

    parseValue(str) {
        // Extract numbers from strings like "270 m" or "30 knots"
        const match = str.match(/(\d+([\.,]\d+)?)/);
        return match ? parseFloat(match[1].replace(',', '.')) : 0;
    }

    render(data) {
        this.container.innerHTML = '<div class="viz-title">// TELEMETRY ANALYSIS</div>';
        
        const speed = this.parseValue(data.specs.speed); // Knots usually
        const len = this.parseValue(data.specs.length); // Meters usually
        
        // 1. Speed Bar
        const speedMax = 40; // Approx max speed for most ships
        const speedPct = Math.min((speed / speedMax) * 100, 100);
        
        // 2. Length Bar
        const lenMax = 350; // Approx max length
        const lenPct = Math.min((len / lenMax) * 100, 100);

        const html = `
            <div style="margin-bottom:8px; font-family: 'Share Tech Mono'; font-size: 0.8rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
                    <span>VELOCITY LIMIT</span>
                    <span>${speed} KTS</span>
                </div>
                <div style="width:100%; height:6px; background: #002233; position:relative;">
                    <div class="bar-anim" style="width:0%; height:100%; background: var(--cyan); box-shadow: 0 0 10px var(--cyan);"></div>
                </div>
            </div>
            <div style="font-family: 'Share Tech Mono'; font-size: 0.8rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:2px;">
                    <span>STRUCTURAL INTEGRITY (LEN)</span>
                    <span>${len} M</span>
                </div>
                <div style="width:100%; height:6px; background: #002233; position:relative;">
                    <div class="bar-anim-2" style="width:0%; height:100%; background: var(--red); box-shadow: 0 0 10px var(--red);"></div>
                </div>
            </div>
        `;
        
        const d = document.createElement('div');
        d.innerHTML = html;
        this.container.appendChild(d);

        // Animate Bars
        anime({
            targets: '.bar-anim',
            width: `${speedPct}%`,
            duration: 1500,
            easing: 'easeOutExpo',
            delay: 500
        });
        anime({
            targets: '.bar-anim-2',
            width: `${lenPct}%`,
            duration: 1500,
            easing: 'easeOutExpo',
            delay: 700
        });
    }
}

// --- VISUAL FX: 2.5D PARALLAX ENGINE (UI ONLY) ---
class ParallaxTilt {
    constructor(containerSelector, uiSelector) {
        this.container = document.querySelector(containerSelector);
        this.ui = document.querySelector(uiSelector);
        if(!this.container || !this.ui) return;
        this.bounds = this.container.getBoundingClientRect();
        this.req = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.init();
    }
    init() {
        this.container.addEventListener('mouseenter', () => { this.bounds = this.container.getBoundingClientRect(); });
        this.container.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX; this.mouseY = e.clientY;
            if(!this.req) this.req = requestAnimationFrame(() => this.update());
        });
        this.container.addEventListener('mouseleave', () => { this.reset(); });
    }
    update() {
        if (!this.bounds) return;
        const centerX = this.bounds.left + this.bounds.width / 2;
        const centerY = this.bounds.top + this.bounds.height / 2;
        const perX = (this.mouseX - centerX) / (this.bounds.width / 2);
        const perY = (this.mouseY - centerY) / (this.bounds.height / 2);
        this.ui.style.transition = 'transform 0.1s ease-out';
        this.ui.style.transform = `perspective(1000px) translateZ(50px) translateX(${perX * -25}px) translateY(${perY * -25}px) rotateX(${perY * 5}deg) rotateY(${perX * -5}deg)`;
        this.req = null;
    }
    reset() {
        this.ui.style.transition = 'transform 0.5s ease-out';
        this.ui.style.transform = 'none';
    }
}

// --- CORE OS CLASS (UPDATED) ---
class ZenithOS {
    constructor() {
        this.state = {
            currentShip: null,
            currentImageData: [],
            audioCtx: new (window.AudioContext || window.webkitAudioContext)(),
            particles: [],
            mouse: { x: 0, y: 0 },
            holoEngine: null,
            glitchFx: null,
            viz: null
        };

        this.config = {
            apiBase: "https://en.wikipedia.org/w/api.php",
            fallbackImage: "https://via.placeholder.com/800x600/001122/00f3ff?text=NO+VISUAL+CONTACT",
            morseSpeed: 80
        };

        this.init();
    }

    init() {
        $(document).ready(() => {
            console.log("ZENITH XIV // OMNI-CORE ONLINE");
            $('#loader').hide();
            
            // Init New Modules
            this.state.holoEngine = new HoloCanvasEngine('#imageContainer');
            this.state.glitchFx = new GlobalGlitchController();
            this.state.viz = new DataVisualizer();

            // Fast Tactical Fade In
            $('.os-container').css('opacity', 0);
            anime({
                targets: '.os-container',
                opacity: [0, 1],
                duration: 800,
                easing: 'easeOutQuad',
                complete: () => {
                    this.playSound(440, 'sine', 0.5); 
                    this.startHolographicTwitch(); 
                }
            });

            this.bindEvents();
            this.startSystemClock();
            this.initParticles(); 
            this.startSystemSimulation(); 
            
            // Auto-load
            this.triggerSearch("SS Normandie");
        });
    }

    bindEvents() {
        $('#searchBtn').click(() => this.triggerSearch());
        $('#shipInput').keypress(e => { if (e.which === 13) this.triggerSearch(); });
        $('#shuffleBtn').click(() => this.triggerShuffle());
        
        // Updated Vector Button logic
        $('#activateVectorBtn').click(() => this.activateScanMode());
        
        $('#morseInput').on('input', () => this.handleCommsInput());

        window.openWiki = () => this.openExternal('wiki');
        window.openMap = () => this.toggleMap();
        window.switchTab = (t) => this.switchTab(t);
        window.toggleUnits = () => this.playTone(800, 100); // Dummy feedback
        window.decryptIntel = () => this.playTypewriterEffect();
        window.encodeMorse = () => this.transmitSignal();
        window.extSearch = (type) => this.openExternal(type);

        $(document).mousemove((e) => {
            this.state.mouse.x = e.clientX;
            this.state.mouse.y = e.clientY;
        });

        $('button, .gal-thumb').on('mouseenter', () => this.playSound(800, 'triangle', 0.01));
        
        $(document).click(() => {
            if (this.state.audioCtx.state === 'suspended') this.state.audioCtx.resume();
        });
    }

    switchTab(tabName) {
        $('.tab-btn').removeClass('active');
        $('.tab-pane').removeClass('active').hide();
        $(`.tab-btn[data-tab="${tabName}"]`).addClass('active');
        
        const targetPane = $(`#tab-${tabName}`);
        targetPane.show().css('display', 'flex').addClass('active');
        
        // Enhanced Tab Switch Animation
        anime({
            targets: targetPane.get(0),
            opacity: [0, 1],
            scale: [0.95, 1],
            translateX: [-10, 0],
            duration: 400,
            easing: 'easeOutQuart'
        });
        
        this.playSound(600, 'sine', 0.05);
    }

    async triggerSearch(forceQuery = null) {
        let query = forceQuery || $('#shipInput').val().trim();
        if (!query) return;

        this.setLoading(true);
        this.playSound(150, 'sawtooth', 0.3); // Heavy seek sound

        const inputEl = document.getElementById('shipInput');
        let count = 0;
        const inter = setInterval(() => {
            inputEl.value = (Math.random() + 1).toString(36).substring(7).toUpperCase();
            count++;
            if(count > 10) clearInterval(inter);
        }, 50);

        try {
            const bestTitle = await this.fetchWikiTitle(query);
            clearInterval(inter);
            inputEl.value = bestTitle;

            const parseData = await this.fetchWikiParse(bestTitle);
            const imageData = await this.fetchImages(bestTitle);
            
            this.processIntelligence(bestTitle, parseData, imageData);

            // CANVAS TRIGGER: Update procedural shape
            if(this.state.holoEngine) {
                this.state.holoEngine.generateGeometry(bestTitle);
                // Flash effect on canvas
                this.state.holoEngine.color = '#ffffff';
                setTimeout(() => this.state.holoEngine.color = '#00f3ff', 200);
            }

        } catch (e) {
            console.error("CRITICAL ERROR:", e);
            this.setLoading(false);
            clearInterval(inter);
            inputEl.value = "ERROR";
            this.state.glitchFx.hardGlitch();
            alert("TARGET LOST");
        }
    }

    async triggerShuffle() {
        const ships = ["SS Normandie", "RMS Queen Mary", "USS Missouri", "HMS Victory", "Yamato", "Bismarck", "USS Enterprise", "Titanic", "Vasa"];
        const query = ships[Math.floor(Math.random() * ships.length)]; 
        $('#shipInput').val(query);
        this.triggerSearch(query);
    }

    // --- DATA FETCHING METHODS (KEPT) ---
    async fetchWikiTitle(q) {
        const url = `${this.config.apiBase}?action=opensearch&search=${encodeURIComponent(q)}&limit=1&format=json&origin=*`;
        const res = await fetch(url).then(r => r.json());
        return res[1][0] || q;
    }

    async fetchWikiParse(title) {
        const url = `${this.config.apiBase}?action=parse&page=${encodeURIComponent(title)}&prop=text|pageimages&piprop=original&format=json&origin=*&disabletoc=1`;
        return await fetch(url).then(r => r.json());
    }

    async fetchImages(title) {
        const listUrl = `${this.config.apiBase}?action=query&titles=${encodeURIComponent(title)}&prop=images&format=json&origin=*&imlimit=100`;
        const listRes = await fetch(listUrl).then(r => r.json());
        const pages = listRes.query.pages;
        const pageId = Object.keys(pages)[0];
        let images = pages[pageId].images || [];
        if (images.length === 0) return [];

        const bpKeywords = ['plan', 'deck', 'profile', 'section', 'drawing', 'elevation', 'layout', 'arrangement'];
        images.sort((a, b) => {
            const aBp = bpKeywords.some(k => a.title.toLowerCase().includes(k));
            const bBp = bpKeywords.some(k => b.title.toLowerCase().includes(k));
            return bBp - aBp; 
        });

        const targetImages = images.slice(0, 30);
        const filenames = targetImages.map(i => i.title).join('|');
        const urlApi = `${this.config.apiBase}?action=query&titles=${encodeURIComponent(filenames)}&prop=imageinfo&iiprop=url&format=json&origin=*`;
        const urlRes = await fetch(urlApi).then(r => r.json());
        
        const finalUrls = [];
        Object.values(urlRes.query.pages).forEach(page => {
            if (page.imageinfo && page.imageinfo[0].url) {
                const url = page.imageinfo[0].url;
                const name = page.title.toLowerCase();
                if (!url.endsWith('.svg') && !name.includes('flag') && !name.includes('icon')) {
                    finalUrls.push({ url: url, name: name });
                }
            }
        });
        return finalUrls;
    }

    processIntelligence(title, parseData, imageObjects) {
        if (parseData.error) {
            this.setLoading(false); return;
        }

        this.state.currentShip = title;
        this.state.currentImageData = imageObjects;

        const rawHTML = parseData.parse.text['*'];
        const $html = $('<div>').html(rawHTML);
        
        const specs = this.scrapeSpecs($html);
        const history = this.scrapeHistory($html);

        let mainImage = parseData.parse.pageimages ? parseData.parse.pageimages.original : null;
        if (!mainImage && imageObjects.length > 0) mainImage = imageObjects[0].url;

        const data = {
            title: title,
            image: mainImage,
            specs: specs,
            history: history,
            status: this.determineStatus($html)
        };

        this.renderInterface(data);
    }

    scrapeSpecs($html) {
        const getRow = (keys) => {
            let val = "Unknown";
            $html.find('.infobox tr').each(function() {
                const header = $(this).find('th').text().toLowerCase();
                if (keys.some(k => header.includes(k))) {
                    let text = $(this).find('td').text();
                    val = text.replace(/\[.*?\]/g, '').replace(/\(/g, '\n').replace(/\)/g, '').trim();
                    return false;
                }
            });
            return val;
        };
        return {
            length: getRow(['length', 'overall']),
            beam: getRow(['beam', 'width']),
            draft: getRow(['draft', 'draught']),
            speed: getRow(['speed']),
            builder: getRow(['builder', 'shipyard']),
            propulsion: getRow(['propulsion', 'installed power'])
        };
    }

    scrapeHistory($html) {
        let htmlContent = `<div class="intel-header"><span>// CLASSIFIED ARCHIVE_</span><span>SEC.LEVEL: 5</span></div>`;
        let entryCount = 0;
        $html.find('p').each((i, el) => {
            let text = $(el).text().replace(/\[\d+\]/g, '').trim();
            if (text.length > 50 && $(el).parents('table').length === 0 && !text.startsWith('.')) {
                if(entryCount < 10) {
                    entryCount++;
                    const id = `LOG-${Math.floor(Math.random()*9000)+1000}`;
                    htmlContent += `
                        <div class="log-entry" style="opacity:0; transform:translateX(-20px)">
                            <div class="log-meta"><span class="log-id">${id}</span></div>
                            <div class="log-content">${text}</div>
                        </div>`;
                }
            }
        });
        if (entryCount === 0) return `<div class="log-entry"><div class="log-content" style="color:var(--red)">DATA ENCRYPTED OR MISSING.</div></div>`;
        return htmlContent;
    }

    determineStatus($html) {
        const text = $html.text().toLowerCase();
        if (text.includes('sunk') || text.includes('wreck')) return "LOST AT SEA";
        if (text.includes('scrapped')) return "DECOMMISSIONED";
        if (text.includes('active') || text.includes('commissioned')) return "OPERATIONAL";
        return "UNKNOWN";
    }

    renderInterface(data) {
        // Scramble Title
        const el = document.getElementById('shipName');
        const fx = new TextScramble(el);
        el.innerText = data.title;
        fx.setText(data.title.toUpperCase());

        $('#shipExtract').html(data.history);
        $('#sysStatus').text(`STATUS: ${data.status}`);
        
        // Specs fill with visual color flash
        const fill = (id, val) => {
            $(id).text(val.length > 100 ? val.substring(0, 97) + "..." : val)
                 .css('color', '#fff').animate({color: '#00f3ff'}, 500);
        };
        fill('#valLen', data.specs.length); fill('#valBeam', data.specs.beam);
        fill('#valDraft', data.specs.draft); fill('#valSpeed', data.specs.speed);
        fill('#valBuilder', data.specs.builder); fill('#valPower', data.specs.propulsion);

        // Render Viz Graphs
        this.state.viz.render(data);

        // Set Main Image 
        const imgEl = $('#mainImg');
        imgEl.attr('src', data.image || this.config.fallbackImage);
        
        // Ensure image is hidden if we want to show the hologram, 
        // OR semi-transparent to blend with the wireframe
        imgEl.css('opacity', '0.2'); 

        // Init UI Parallax (Grid Only)
        new ParallaxTilt('#imageContainer', '.overlay-grid');

        // Gallery Staggered Load
        const s = $('#galleryStrip'); s.empty();
        this.state.currentImageData.forEach((obj) => {
            s.append(`<img src="${obj.url}" class="gal-thumb" style="opacity:0" onclick="$('#mainImg').attr('src', '${obj.url}').css('opacity', 1)">`);
        });

        anime({
            targets: '.gal-thumb',
            opacity: [0, 1],
            translateY: [20, 0],
            delay: anime.stagger(50),
            duration: 800
        });

        this.setLoading(false);
        $('#dossier').fadeIn();
        
        anime({
            targets: '.log-entry',
            opacity: [0, 1],
            translateX: [-20, 0],
            delay: anime.stagger(100),
            easing: 'easeOutQuad'
        });

        $('#standby').hide();
        this.switchTab('visuals');
        this.renderBlueprints();
    }

    renderBlueprints() {
        const bpContainer = $('#bpStrip'); bpContainer.empty();
        const mainBp = $('#bpImg');
        const error = $('#bpError');
        
        const keywords = ['plan', 'deck', 'profile', 'section', 'drawing', 'elevation', 'arrangement', 'lines', 'layout'];
        let blueprints = this.state.currentImageData.filter(img => 
            keywords.some(k => img.name.includes(k)) || img.url.endsWith('.svg') || img.url.endsWith('.png')
        );

        if (blueprints.length > 0) {
            error.hide(); 
            mainBp.show().attr('src', blueprints[0].url);
            blueprints.forEach(bp => {
                bpContainer.append(`<img src="${bp.url}" class="gal-thumb" onclick="$('#bpImg').attr('src', '${bp.url}')">`);
            });
        } else {
            mainBp.hide(); error.show();
            error.html(`<i class="fas fa-lock" style="font-size:3rem; margin-bottom:10px;"></i><br>RESTRICTED ACCESS<br><button onclick="window.extSearch('blueprints')" class="action-btn">SEARCH EXTERNAL ARCHIVES</button>`);
        }
    }

    activateScanMode() {
        this.switchTab('visuals');
        this.playSound(1500, 'sawtooth', 0.5);
        
        // Trigger Canvas Glitch
        if(this.state.holoEngine) this.state.holoEngine.triggerGlitch();
        if(this.state.glitchFx) this.state.glitchFx.hardGlitch();
        
        // Pulse Effect
        const c = $('#imageContainer');
        c.css('border', '2px solid red');
        setTimeout(() => c.css('border', '1px solid var(--cyan-dim)'), 500);
    }

    handleCommsInput() {
        const input = $('#morseInput').val().toUpperCase();
        const output = $('#morseDisplay');
        this.playSound(800, 'square', 0.02);
        const morse = { 'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----', ' ': '/' };
        const translated = input.split('').map(c => morse[c] || c).join(' ');
        output.text(translated || "WAITING FOR INPUT...").css('text-shadow', '0 0 15px var(--cyan-100)');
        setTimeout(() => output.css('text-shadow', '0 0 5px var(--cyan-dim)'), 100);
    }

    transmitSignal() {
        const code = $('#morseDisplay').text();
        if (!code || code === "WAITING FOR INPUT...") return;
        let timeline = 0; const dotLen = this.config.morseSpeed;
        
        code.split('').forEach(char => {
            if (char === '.') { setTimeout(() => this.pulseSignal(dotLen), timeline); timeline += dotLen * 2; } 
            else if (char === '-') { setTimeout(() => this.pulseSignal(dotLen * 3), timeline); timeline += dotLen * 4; } 
            else { timeline += dotLen * 3; }
        });
        setTimeout(() => this.playSound(400, 'sine', 0.3), timeline);
    }

    pulseSignal(duration) {
        this.playTone(600, duration);
        $('#signalLight').css({backgroundColor: '#00ff41', boxShadow: '0 0 20px #00ff41'});
        setTimeout(() => $('#signalLight').css({backgroundColor: 'transparent', boxShadow: 'none'}), duration);
    }

    playTone(freq, ms) {
        if (!this.state.audioCtx) return;
        const o = this.state.audioCtx.createOscillator();
        const g = this.state.audioCtx.createGain();
        o.type = 'square'; o.frequency.value = freq; 
        g.gain.setValueAtTime(0.1, this.state.audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(0, this.state.audioCtx.currentTime + (ms/1000));
        o.connect(g); g.connect(this.state.audioCtx.destination); 
        o.start(); o.stop(this.state.audioCtx.currentTime + (ms/1000));
    }

    playSound(f, t, d) {
        if (!this.state.audioCtx) return;
        const o = this.state.audioCtx.createOscillator();
        const g = this.state.audioCtx.createGain();
        o.type = t; o.frequency.value = f; 
        g.gain.setValueAtTime(0.05, this.state.audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.state.audioCtx.currentTime + d);
        o.connect(g); g.connect(this.state.audioCtx.destination); 
        o.start(); o.stop(this.state.audioCtx.currentTime + d);
    }

    playTypewriterEffect() {
        $('.log-id').each((i, el) => { new TextScramble(el).setText($(el).text()); });
        this.playSound(1200, 'square', 0.2);
    }

    setLoading(b) { if(b) $('#dossier').fadeOut(); }
    startSystemClock() { setInterval(() => $('#sysClock').text(new Date().toISOString().split('T')[1].split('.')[0]+"Z"), 1000); }
    
    // --- PARTICLES WITH MOUSE INTERACTION ---
    initParticles() {
        const c = document.getElementById('particles'); c.innerHTML = '';
        this.state.particles = [];
        for (let i = 0; i < 50; i++) {
            let p = document.createElement('div');
            let size = Math.random() * 3;
            p.style.cssText = `position:absolute; width:${size}px; height:${size}px; background:rgba(0,243,255,${Math.random() * 0.5}); border-radius:50%; pointer-events:none;`;
            c.appendChild(p);
            this.state.particles.push({ el: p, x: Math.random()*window.innerWidth, y: Math.random()*window.innerHeight, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5, baseX: 0, baseY: 0 });
        }
    }

    startSystemSimulation() {
        const animate = () => {
            this.state.particles.forEach(p => {
                p.x += p.vx; p.y += p.vy;
                const dx = p.x - this.state.mouse.x;
                const dy = p.y - this.state.mouse.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if(dist < 100) {
                    const angle = Math.atan2(dy, dx);
                    p.x += Math.cos(angle) * 2;
                    p.y += Math.sin(angle) * 2;
                }
                if (p.x < 0 || p.x > window.innerWidth) p.vx *= -1;
                if (p.y < 0 || p.y > window.innerHeight) p.vy *= -1;
                p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
            });
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    startHolographicTwitch() {
        setInterval(() => {
            if(Math.random() > 0.95) {
                const el = $('.os-container');
                el.css('filter', `hue-rotate(${Math.random()*20}deg) blur(1px)`);
                el.css('transform', `skewX(${Math.random()*1 - 0.5}deg)`);
                setTimeout(() => { el.css('filter', 'none'); el.css('transform', 'none'); }, 50 + Math.random()*100);
            }
        }, 4000);
    }

    openExternal(type) {
        if (!this.state.currentShip) return;
        const url = type === 'wiki' ? `https://en.wikipedia.org/wiki/${encodeURIComponent(this.state.currentShip)}` : `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(this.state.currentShip + ' blueprints')}`;
        window.open(url, '_blank');
    }
    
    toggleMap() {
        const el = $('#mapOverlay');
        if (el.is(':visible')) { el.fadeOut(); $('#mapFrame').attr('src', ''); } 
        else { $('#mapFrame').attr('src', 'https://www.marinetraffic.com/en/ais/embed/zoom:3/centery:25/centerx:0/maptype:1/shownames:false'); el.css('display', 'flex').hide().fadeIn(); }
    }
}

// --- BOOT SYSTEM ---
const OS = new ZenithOS();