// app.js - Application Logic

// ==========================================
// 1. UI Setup & Interactions
// ==========================================

const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

themeToggle.addEventListener('click', () => {
    const currentTheme = htmlEl.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', newTheme);
    themeToggle.innerHTML = newTheme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
});

// Algo Tabs
const algoTabs = document.querySelectorAll('.algo-tabs .tab-btn');
const algoDescs = document.querySelectorAll('.algo-desc-text');
let currentAlgo = 'dijkstra';

algoTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        algoTabs.forEach(t => t.classList.remove('active'));
        algoDescs.forEach(d => d.classList.remove('active'));
        
        tab.classList.add('active');
        currentAlgo = tab.getAttribute('data-target');
        document.getElementById(`desc-${currentAlgo}`).classList.add('active');
        
        log(`Selected algorithm: ${currentAlgo.toUpperCase()}`, 'system');
    });
});

// Story/Slides Tabs
const storyTabs = document.querySelectorAll('.story-tabs .tab-btn');
const storyContents = document.querySelectorAll('.story-section .tab-content');

storyTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        storyTabs.forEach(t => t.classList.remove('active'));
        storyContents.forEach(c => c.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(`content-${tab.getAttribute('data-target')}`).classList.add('active');
    });
});

// Logger
const logOutput = document.getElementById('log-output');
function log(msg, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `> ${msg}`;
    logOutput.appendChild(entry);
    logOutput.scrollTop = logOutput.scrollHeight;
}
function clearLog() {
    logOutput.innerHTML = '';
}

// ==========================================
// 2. Graph Engine (Cytoscape.js)
// ==========================================

let cy;

function initGraph() {
    cy = cytoscape({
        container: document.getElementById('cy'),
        style: [
            {
                selector: 'node',
                style: {
                    'background-color': '#1e293b',
                    'border-width': 2,
                    'border-color': '#94a3b8',
                    'label': 'data(label)',
                    'color': '#f8fafc',
                    'text-valign': 'center',
                    'text-halign': 'center',
                    'font-size': '12px',
                    'width': '30px',
                    'height': '30px',
                    'transition-property': 'background-color, border-color, border-width',
                    'transition-duration': '0.3s'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 2,
                    'line-color': '#475569',
                    'target-arrow-color': '#475569',
                    'target-arrow-shape': 'triangle',
                    'curve-style': 'bezier',
                    'label': 'data(weight)',
                    'font-size': '10px',
                    'color': '#f8fafc',
                    'text-background-opacity': 1,
                    'text-background-color': '#1e293b',
                    'text-background-padding': '2px',
                    'text-background-shape': 'roundrectangle',
                    'transition-property': 'line-color, target-arrow-color, width',
                    'transition-duration': '0.3s'
                }
            },
            {
                selector: '.highlighted-node',
                style: {
                    'background-color': '#3b82f6',
                    'border-color': '#60a5fa',
                    'border-width': 3
                }
            },
            {
                selector: '.source-node',
                style: {
                    'background-color': '#10b981',
                    'border-color': '#34d399',
                    'border-width': 3
                }
            },
            {
                selector: '.chunk-node',
                style: {
                    'background-color': '#8b5cf6',
                    'border-color': '#a78bfa',
                    'border-width': 3
                }
            },
            {
                selector: '.visited-node',
                style: {
                    'background-color': '#64748b',
                    'border-color': '#94a3b8'
                }
            },
            {
                selector: '.highlighted-edge',
                style: {
                    'line-color': '#3b82f6',
                    'target-arrow-color': '#3b82f6',
                    'width': 4
                }
            },
            {
                selector: '.path-edge',
                style: {
                    'line-color': '#10b981',
                    'target-arrow-color': '#10b981',
                    'width': 4
                }
            },
            {
                selector: '.scanning-edge',
                style: {
                    'line-color': '#f59e0b',
                    'target-arrow-color': '#f59e0b',
                    'width': 3
                }
            }
        ]
    });
}

function loadGraph(type) {
    clearLog();
    log(`Loading graph type: ${type}`, 'system');
    let nodes = [];
    let edges = [];

    if (type === 'nonneg') {
        nodes = [
            { data: { id: '0', label: '0\n(s)' } },
            { data: { id: '1', label: '1' } },
            { data: { id: '2', label: '2' } },
            { data: { id: '3', label: '3' } },
            { data: { id: '4', label: '4' } }
        ];
        edges = [
            { data: { source: '0', target: '1', weight: 4 } },
            { data: { source: '0', target: '2', weight: 1 } },
            { data: { source: '2', target: '1', weight: 2 } },
            { data: { source: '1', target: '3', weight: 1 } },
            { data: { source: '2', target: '3', weight: 5 } },
            { data: { source: '3', target: '4', weight: 3 } }
        ];
    } else if (type === 'neg') {
        nodes = [
            { data: { id: '0', label: '0\n(s)' } },
            { data: { id: '1', label: '1' } },
            { data: { id: '2', label: '2' } },
            { data: { id: '3', label: '3' } }
        ];
        edges = [
            { data: { source: '0', target: '1', weight: 3 } },
            { data: { source: '0', target: '2', weight: 5 } },
            { data: { source: '1', target: '2', weight: 1 } },
            { data: { source: '1', target: '3', weight: -2 } },
            { data: { source: '2', target: '3', weight: 2 } }
        ];
    } else if (type === 'cycle') {
        nodes = [
            { data: { id: '0', label: '0\n(s)' } },
            { data: { id: '1', label: '1' } },
            { data: { id: '2', label: '2' } },
            { data: { id: '3', label: '3' } }
        ];
        edges = [
            { data: { source: '0', target: '1', weight: 1 } },
            { data: { source: '1', target: '2', weight: -1 } },
            { data: { source: '2', target: '3', weight: -1 } },
            { data: { source: '3', target: '1', weight: -1 } }
        ];
    } else if (type === 'sparse') {
        const numNodes = 8;
        for (let i = 0; i < numNodes; i++) {
            nodes.push({ data: { id: `${i}`, label: i === 0 ? '0\n(s)' : `${i}` } });
        }
        for (let i = 0; i < numNodes; i++) {
            let targets = new Set();
            let edgeCount = Math.floor(Math.random() * 2) + 1; // 1 to 2 edges
            while (targets.size < edgeCount) {
                let t = Math.floor(Math.random() * numNodes);
                if (t !== i) targets.add(t);
            }
            targets.forEach(t => {
                edges.push({ data: { source: `${i}`, target: `${t}`, weight: Math.floor(Math.random() * 10) + 1 } });
            });
        }
    }

    cy.elements().remove();
    cy.add([...nodes, ...edges]);
    
    // Layout
    cy.layout({
        name: 'cose',
        padding: 50,
        animate: true,
        animationDuration: 1000
    }).run();
    
    cy.on('tap', 'node', function(evt){
        if(isRunning) return;
        selectedSourceId = evt.target.id();
        log(`Source node set to: ${selectedSourceId}`, 'system');
        resetGraphState();
    });
    
    selectedSourceId = '0';
    resetGraphState();
}

let selectedSourceId = '0';

function updateLabels() {
    cy.nodes().forEach(n => {
        const id = n.id();
        const dist = n.data('dist');
        const h = n.data('h');
        const distStr = dist === Infinity ? '∞' : dist;
        const hStr = h !== undefined ? `\nh(${id})=${h}` : '';
        const originalLabel = id === '0' ? '0\n(s)' : id;
        n.data('label', `${originalLabel}\n[${distStr}]${hStr}`);
    });
}

function resetGraphState() {
    cy.elements().removeClass('highlighted-node source-node visited-node highlighted-edge path-edge scanning-edge chunk-node');
    cy.nodes().forEach(n => {
        n.data('dist', Infinity);
        n.data('h', undefined);
    });
    let srcNode = cy.getElementById(selectedSourceId);
    if(srcNode.length > 0) srcNode.data('dist', 0);
    
    // Reset edges to original weights if Johnson changed them
    cy.edges().forEach(e => {
        if(e.data('origWeight') !== undefined) {
            e.data('weight', e.data('origWeight'));
            e.data('label', e.data('weight'));
        }
    });
    updateLabels();
    clearLog();
    log(`Graph state reset. Source: ${selectedSourceId}`, 'system');
}

// ==========================================
// 3. Algorithm Engine Setup
// ==========================================

let isRunning = false;
let isPaused = false;
let shouldStop = false;
let stepResolve = null;

const btnRun = document.getElementById('btn-run');
const btnStep = document.getElementById('btn-step');
const btnStop = document.getElementById('btn-stop');
const btnReset = document.getElementById('btn-reset');

function setControlsState(running) {
    isRunning = running;
    btnRun.disabled = running && !isPaused;
    btnStop.disabled = !running;
    btnLoadNonNeg.disabled = running;
    btnLoadNeg.disabled = running;
    btnLoadCycle.disabled = running;
    btnLoadSparse.disabled = running;
    algoTabs.forEach(t => t.disabled = running);
    
    if(!running) {
        btnStep.innerHTML = '<i class="fas fa-step-forward"></i> Play steps';
        btnRun.innerHTML = '<i class="fas fa-play"></i> Run';
        isPaused = false;
    }
}

btnRun.addEventListener('click', () => {
    if (isRunning && isPaused) {
        // Resume
        isPaused = false;
        btnStep.innerHTML = '<i class="fas fa-pause"></i> Pause steps';
        if (stepResolve) { stepResolve(); stepResolve = null; }
    } else if (!isRunning) {
        // Start full run (no pause)
        startAlgo(false);
    }
});

btnStep.addEventListener('click', () => {
    if (!isRunning) {
        // Start paused mode
        startAlgo(true);
    } else if (isPaused) {
        // Step once
        if (stepResolve) { stepResolve(); stepResolve = null; }
    } else {
        // Pause
        isPaused = true;
        btnStep.innerHTML = '<i class="fas fa-step-forward"></i> Step';
        btnRun.innerHTML = '<i class="fas fa-play"></i> Resume';
    }
});

btnStop.addEventListener('click', () => {
    shouldStop = true;
    if (stepResolve) { stepResolve(); stepResolve = null; }
    log('Stopping...', 'error');
});

btnReset.addEventListener('click', () => {
    if(isRunning) {
        shouldStop = true;
        if(stepResolve) { stepResolve(); stepResolve = null; }
    }
    setTimeout(resetGraphState, 100);
});

async function delay() {
    if (shouldStop) throw new Error("Stopped by user");
    if (isPaused) {
        await new Promise(r => stepResolve = r);
        if (shouldStop) throw new Error("Stopped by user");
    } else {
        await new Promise(r => setTimeout(r, 600)); // Animation speed
    }
}

async function startAlgo(startPaused) {
    resetGraphState();
    shouldStop = false;
    isPaused = startPaused;
    setControlsState(true);
    
    if(startPaused) {
        btnStep.innerHTML = '<i class="fas fa-step-forward"></i> Step';
        btnRun.innerHTML = '<i class="fas fa-play"></i> Resume';
    } else {
        btnStep.innerHTML = '<i class="fas fa-pause"></i> Pause steps';
    }

    try {
        if (currentAlgo === 'dijkstra') {
            await runDijkstra(selectedSourceId);
        } else if (currentAlgo === 'johnson') {
            await runJohnson(selectedSourceId);
        } else if (currentAlgo === 'faster') {
            await runFasterToy(selectedSourceId);
        }
        log('Algorithm completed successfully.', 'success');
    } catch (e) {
        if(e.message !== "Stopped by user") {
            log(`Error: ${e.message}`, 'error');
        }
    }
    
    setControlsState(false);
}

// ==========================================
// 4. Algorithms
// ==========================================

async function runDijkstra(sourceId) {
    log(`Starting Dijkstra from source ${sourceId}`, 'info');
    let nodes = cy.nodes().toArray();
    
    // Check for negative edges
    let hasNegative = false;
    cy.edges().forEach(e => { if(e.data('weight') < 0) hasNegative = true; });
    if(hasNegative) {
        log('Warning: Graph has negative edges. Dijkstra may produce incorrect results.', 'error');
    }

    let unvisited = new Set(nodes.map(n => n.id()));
    cy.getElementById(sourceId).addClass('source-node');

    while(unvisited.size > 0) {
        await delay();
        
        // Extract Min
        let uId = null;
        let minDist = Infinity;
        for(let id of unvisited) {
            let d = cy.getElementById(id).data('dist');
            if(d < minDist) {
                minDist = d;
                uId = id;
            }
        }
        
        if (uId === null || minDist === Infinity) break; // Remaining are unreachable
        
        let uNode = cy.getElementById(uId);
        unvisited.delete(uId);
        uNode.addClass('visited-node');
        log(`Extracted min node ${uId} with distance ${minDist}`);
        
        // Relax edges
        let outEdges = uNode.outgoers('edge');
        for(let i=0; i<outEdges.length; i++) {
            let edge = outEdges[i];
            let vNode = edge.target();
            let vId = vNode.id();
            let w = edge.data('weight');
            
            if(unvisited.has(vId)) {
                edge.addClass('scanning-edge');
                await delay();
                
                let newDist = minDist + w;
                if(newDist < vNode.data('dist')) {
                    log(`Relaxing edge ${uId}->${vId}. New dist for ${vId}: ${newDist}`);
                    vNode.data('dist', newDist);
                    updateLabels();
                    edge.removeClass('scanning-edge').addClass('path-edge');
                } else {
                    edge.removeClass('scanning-edge');
                }
            }
        }
    }
}

async function runJohnson(sourceId) {
    log('Starting Johnson: Step 1 (Bellman-Ford for potentials)', 'info');
    
    let nodes = cy.nodes().toArray();
    let edges = cy.edges().toArray();
    
    // Create potentials h(v) initialized to 0 (virtual source logic)
    let h = {};
    nodes.forEach(n => h[n.id()] = 0);
    
    // Bellman-Ford
    for (let i = 0; i < nodes.length - 1; i++) {
        let changed = false;
        for (let e of edges) {
            let u = e.source().id();
            let v = e.target().id();
            let w = e.data('weight');
            if (h[u] + w < h[v]) {
                h[v] = h[u] + w;
                changed = true;
            }
        }
        if(!changed) break;
    }
    
    // Negative cycle check
    for (let e of edges) {
        let u = e.source().id();
        let v = e.target().id();
        let w = e.data('weight');
        if (h[u] + w < h[v]) {
            log('Error: Negative cycle detected! Johnson aborts.', 'error');
            return;
        }
    }
    
    log('Potentials computed. Reweighting edges to be non-negative...', 'info');
    
    // Show potentials on nodes
    nodes.forEach(n => n.data('h', h[n.id()]));
    updateLabels();
    await delay();
    
    // Reweight
    edges.forEach(e => {
        let u = e.source().id();
        let v = e.target().id();
        let w = e.data('weight');
        let newW = w + h[u] - h[v];
        e.data('origWeight', w);
        e.data('weight', newW);
        e.data('label', `w'=${newW} (orig:${w})`);
        e.addClass('highlighted-edge');
    });
    
    await delay();
    edges.forEach(e => e.removeClass('highlighted-edge'));
    
    // Run Dijkstra with reweighted edges
    log('Step 2: Running Dijkstra on reweighted graph', 'info');
    await runDijkstra(sourceId);
    
    // Translate distances back
    log('Step 3: Translating distances back', 'info');
    await delay();
    
    nodes.forEach(n => {
        let dPrime = n.data('dist');
        if(dPrime !== Infinity) {
            let trueDist = dPrime - h[sourceId] + h[n.id()];
            n.data('dist', trueDist);
        }
    });
    updateLabels();
}

async function runFasterToy(sourceId) {
    log('Starting Faster-than-D (Toy Demo)', 'info');
    log('Simulating the 2025 idea: Frontier Chunking and Limited Scouting.', 'info');
    
    cy.getElementById(sourceId).addClass('source-node');
    let unvisited = new Set(cy.nodes().map(n => n.id()));
    
    // Toy logic: Instead of full sort, we process in chunks/layers
    let currentChunk = new Set([sourceId]);
    cy.getElementById(sourceId).data('dist', 0);
    updateLabels();
    
    while(currentChunk.size > 0) {
        log(`Processing chunk of size ${currentChunk.size}`, 'info');
        
        // Highlight chunk
        currentChunk.forEach(id => cy.getElementById(id).addClass('chunk-node'));
        await delay();
        
        let nextChunk = new Set();
        
        for(let uId of currentChunk) {
            let uNode = cy.getElementById(uId);
            unvisited.delete(uId);
            uNode.removeClass('chunk-node').addClass('visited-node');
            
            let uDist = uNode.data('dist');
            let outEdges = uNode.outgoers('edge');
            
            for(let i=0; i<outEdges.length; i++) {
                let edge = outEdges[i];
                let vNode = edge.target();
                let vId = vNode.id();
                let w = edge.data('weight');
                
                if(unvisited.has(vId)) {
                    edge.addClass('scanning-edge');
                    await delay();
                    
                    let newDist = uDist + w;
                    if(newDist < vNode.data('dist')) {
                        vNode.data('dist', newDist);
                        updateLabels();
                        edge.removeClass('scanning-edge').addClass('path-edge');
                        nextChunk.add(vId); // "Scouting" adds to next chunk
                    } else {
                        edge.removeClass('scanning-edge');
                    }
                }
            }
        }
        
        currentChunk = nextChunk;
    }
    log('Notice how we processed nodes in sets (chunks) rather than strict distance order.', 'success');
}

// ==========================================
// 5. Init
// ==========================================

const btnLoadNonNeg = document.getElementById('btn-load-nonneg');
const btnLoadNeg = document.getElementById('btn-load-neg');
const btnLoadCycle = document.getElementById('btn-load-cycle');
const btnLoadSparse = document.getElementById('btn-load-sparse');

btnLoadNonNeg.addEventListener('click', () => loadGraph('nonneg'));
btnLoadNeg.addEventListener('click', () => loadGraph('neg'));
btnLoadCycle.addEventListener('click', () => loadGraph('cycle'));
btnLoadSparse.addEventListener('click', () => loadGraph('sparse'));

window.onload = () => {
    initGraph();
    loadGraph('nonneg');
};
