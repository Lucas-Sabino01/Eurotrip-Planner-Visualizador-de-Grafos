const outputEl = document.getElementById('outputResult') as HTMLElement;

const cidades = [
    { id: "Brasil", x: 100, y: 300, color: "#22c55e" },
    { id: "Lisboa", x: 300, y: 200, color: "#3b82f6" },
    { id: "Madrid", x: 450, y: 250, color: "#3b82f6" },
    { id: "Paris", x: 450, y: 100, color: "#3b82f6" },
    { id: "Londres", x: 400, y: 50, color: "#3b82f6" },
    { id: "Berlim", x: 600, y: 80, color: "#3b82f6" },
    { id: "Roma", x: 600, y: 350, color: "#3b82f6" }
];

const arestas = [
    { de: "Brasil", para: "Lisboa", custo: 3500, dist: 7500, tempo: 10 },
    { de: "Brasil", para: "Madrid", custo: 4200, dist: 8000, tempo: 11 },
    { de: "Brasil", para: "Londres", custo: 5000, dist: 9000, tempo: 12 },
    { de: "Lisboa", para: "Madrid", custo: 400, dist: 600, tempo: 1.5 },
    { de: "Lisboa", para: "Paris", custo: 800, dist: 1700, tempo: 2.5 },
    { de: "Madrid", para: "Paris", custo: 700, dist: 1200, tempo: 2.0 },
    { de: "Madrid", para: "Roma", custo: 900, dist: 1900, tempo: 2.5 },
    { de: "Paris", para: "Londres", custo: 600, dist: 450, tempo: 2.5 },
    { de: "Paris", para: "Berlim", custo: 850, dist: 1000, tempo: 1.5 },
    { de: "Londres", para: "Berlim", custo: 750, dist: 1100, tempo: 2.0 },
    { de: "Londres", para: "Roma", custo: 1200, dist: 1900, tempo: 3.0 },
    { de: "Berlim", para: "Roma", custo: 1100, dist: 1500, tempo: 2.5 }
];

let destaqueCaminho: any[] = [];
let corDestaque = "#facc15";
let hoveredCityId: string | null = null;
let isAnimating = false;
const ANIMATION_DURATION = 500;

const canvas = document.getElementById('grafoCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

function resizeCanvas() {
    if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = 550;
        desenhar();
    }
}
window.addEventListener('resize', resizeCanvas);

function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    arestas.forEach(a => {
        const c1 = cidades.find(c => c.id === a.de);
        const c2 = cidades.find(c => c.id === a.para);
        if (!c1 || !c2) return;

        const emDestaque = destaqueCaminho.find(d => 
            (d.de === a.de && d.para === a.para) || (d.de === a.para && d.para === a.de)
        );

        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        
        if (emDestaque) {
            const progress = emDestaque.progress || 1;
            const targetX = c1.x + (c2.x - c1.x) * progress;
            const targetY = c1.y + (c2.y - c1.y) * progress;
            ctx.lineTo(targetX, targetY);
            ctx.lineWidth = 4;
            ctx.strokeStyle = corDestaque;
            ctx.globalAlpha = 1;
        } else {
            ctx.lineTo(c2.x, c2.y);
            ctx.lineWidth = 1;
            ctx.strokeStyle = "#475569";
            ctx.globalAlpha = 0.5;
        }
        ctx.stroke();
        if (emDestaque && emDestaque.progress >= 1) {
            const midX = (c1.x + c2.x) / 2;
            const midY = (c1.y + c2.y) / 2;
            ctx.fillStyle = corDestaque;
            ctx.font = "bold 12px Inter";
            ctx.fillText(emDestaque.valor, midX, midY - 5);
        }
        ctx.globalAlpha = 1;
    });

    cidades.forEach(c => {            
        const isHovered = c.id === hoveredCityId;
        const animatingTarget = destaqueCaminho.find(d => d.para === c.id && d.progress < 1);
        const pulseProgress = animatingTarget ? animatingTarget.progress : 0;
        const pulseRadius = 20 + Math.sin(pulseProgress * Math.PI) * 8;

        ctx.beginPath();
        ctx.arc(c.x, c.y, isHovered ? 24 : (animatingTarget ? pulseRadius : 20), 0, 2 * Math.PI);
        ctx.fillStyle = c.color;
        ctx.fill();
        ctx.strokeStyle = isHovered ? corDestaque : "#fff";
        ctx.lineWidth = isHovered ? 3 : 2;
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "14px Inter";
        ctx.textAlign = "center";
        ctx.fillText(c.id, c.x, c.y + 35);
    });
}

function handleMouseMove(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    let foundCityId: string | null = null;
    for (let i = cidades.length - 1; i >= 0; i--) {
        const c = cidades[i];
        const dx = mouseX - c.x;
        const dy = mouseY - c.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 24) {
            foundCityId = c.id;
            break; 
        }
    }
    if (hoveredCityId !== foundCityId) {
        hoveredCityId = foundCityId;
        desenhar();
    }
}

function handleMouseLeave() {
    hoveredCityId = null;
    desenhar();
}

function getGrafoEstrutura() {
    const g: { [key: string]: any[] } = {};
    cidades.forEach(c => g[c.id] = []);
    arestas.forEach(a => {
        g[a.de].push({ destino: a.para, custo: a.custo, tempo: a.tempo, distancia: a.dist });
        g[a.para].push({ destino: a.de, custo: a.custo, tempo: a.tempo, distancia: a.dist });
    });
    return g;
}

function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function animateLine(edge: any) {
    const frameRate = 60;
    const frameDelay = 1000 / frameRate;
    const totalFrames = ANIMATION_DURATION / frameDelay;
    for (let i = 0; i <= totalFrames; i++) {
        edge.progress = i / totalFrames;
        desenhar();
        await sleep(frameDelay);
    }
    edge.progress = 1;
    desenhar();
}

async function rodarDijkstra(criterio: 'custo' | 'tempo' | 'distancia') {
    if (isAnimating) return;
    isAnimating = true;
    resetarGrafo();
    outputEl.innerHTML = "Calculando rota...";
    await sleep(100);

    const origemSelect = document.getElementById('origemSelect') as HTMLSelectElement;
    const destinoSelect = document.getElementById('destinoSelect') as HTMLSelectElement;
    const grafo = getGrafoEstrutura();
    const inicio = origemSelect.value;
    const fim = destinoSelect.value;

    const custos: { [key: string]: number } = {};
    const anteriores: { [key: string]: string | null } = {};
    const naoVisitados = new Set(cidades.map(c => c.id));
    cidades.forEach(c => custos[c.id] = Infinity);
    custos[inicio] = 0;

    while(naoVisitados.size > 0) {
        let atual: string | null = null;
        let menor = Infinity;
        for (const node of naoVisitados) {
            if (custos[node] < menor) {
                menor = custos[node];
                atual = node;
            }
        }
        if (!atual || custos[atual] === Infinity) break;
        if (atual === fim) break;
        naoVisitados.delete(atual);
        const vizinhos = grafo[atual];
        vizinhos.forEach(v => {
            const peso = criterio === 'distancia' ? v.distancia : v[criterio];
            const novoCusto = custos[atual as string] + peso;
            if (novoCusto < custos[v.destino]) {
                custos[v.destino] = novoCusto;
                anteriores[v.destino] = atual;
            }
        });
    }

    const caminho: string[] = [];
    let passo: string | null = fim;
    while (passo) {
        caminho.unshift(passo);
        passo = anteriores[passo];
    }

    destaqueCaminho = [];
    corDestaque = "#facc15";
    let total = 0;
    
    for (let i = 0; i < caminho.length - 1; i++) {
        const de = caminho[i];
        const para = caminho[i+1];
        const arestaOriginal = arestas.find(a => (a.de === de && a.para === para) || (a.de === para && a.para === de));
        if (!arestaOriginal) continue;
        const val = criterio === 'custo' ? `R$${arestaOriginal.custo}` : criterio === 'tempo' ? `${arestaOriginal.tempo}h` : `${arestaOriginal.dist}km`;
        const edgeToAnimate = { de, para, valor: val, progress: 0 };
        destaqueCaminho.push(edgeToAnimate);
        await animateLine(edgeToAnimate);
        total = custos[fim];
    }

    const unidade = criterio === 'custo' ? 'R$' : criterio === 'tempo' ? 'h' : 'km';
    outputEl.innerHTML = `<strong>Dijkstra (${criterio.toUpperCase()})</strong><br>De: ${inicio} -> Para: ${fim}<br>--------------------------<br>Rota: ${caminho.join(" ➝ ")}<br>Total: <span class="text-yellow-400 text-lg font-bold">${unidade} ${total.toFixed(2)}</span>`;
    isAnimating = false;
}

async function rodarPrim() {
    if (isAnimating) return;
    isAnimating = true;
    resetarGrafo();
    outputEl.innerHTML = "Calculando árvore...";
    await sleep(100);

    const origemSelect = document.getElementById('origemSelect') as HTMLSelectElement;
    origemSelect.value = "Brasil";

    const grafo = getGrafoEstrutura();
    const visitados = new Set(["Brasil"]);
    const arvore = [];
    let custoTotal = 0;
    const totalNos = cidades.length;
    corDestaque = "#22c55e";

    while(visitados.size < totalNos) {
        let menorPeso = Infinity;
        let melhorAresta: any = null;
        visitados.forEach(origem => {
            const vizinhos = grafo[origem];
            vizinhos.forEach(v => {
                if (!visitados.has(v.destino)) {
                    if (v.custo < menorPeso) {
                        menorPeso = v.custo;
                        melhorAresta = { origem, destino: v.destino, peso: v.custo };
                    }
                }
            });
        });
        if (melhorAresta) {
            visitados.add(melhorAresta.destino);
            arvore.push(melhorAresta);
            const edgeToAnimate = { de: melhorAresta.origem, para: melhorAresta.destino, valor: `R$${melhorAresta.peso}`, progress: 0 };
            destaqueCaminho.push(edgeToAnimate);
            custoTotal += melhorAresta.peso;
            await animateLine(edgeToAnimate);
        } else {
            break;
        }
    }

    outputEl.innerHTML = `<strong>Árvore Geradora Mínima (Prim)</strong><br>Otimizando Custo Global<br>--------------------------<br>Conexões Criadas: ${arvore.length}<br>Custo Total da Rede: <span class="text-green-400 text-lg font-bold">R$ ${custoTotal.toFixed(2)}</span><br><br><span class="text-xs text-slate-400">Todas as cidades foram conectadas com o menor custo possível.</span>`;
    isAnimating = false;
}

function mostrarMatriz(criterio: 'custo' | 'tempo' | 'distancia') {
    if (isAnimating) return;
    const tabelaMatriz = document.getElementById('tabelaMatriz') as HTMLElement;
    let html = "<table><thead><tr><th>Origem \\ Destino</th>";
    cidades.forEach(c => html += `<th>${c.id.substring(0,3)}</th>`);
    html += "</tr></thead><tbody>";
    cidades.forEach(origem => {
        html += `<tr><td class="font-bold text-slate-300">${origem.id}</td>`;
        cidades.forEach(destino => {
            if (origem.id === destino.id) {
                html += "<td class='text-slate-600'>0</td>";
            } else {
                const aresta = arestas.find(a => (a.de === origem.id && a.para === destino.id) || (a.de === destino.id && a.para === origem.id));
                const valor = aresta ? (criterio === 'custo' ? aresta.custo : criterio === 'tempo' ? aresta.tempo : aresta.dist) : "∞";
                html += `<td>${valor}</td>`;
            }
        });
        html += "</tr>";
    });
    html += "</tbody></table>";
    tabelaMatriz.innerHTML = html;
}

function resetarGrafo() {
    if (isAnimating) return;
    destaqueCaminho = [];
    desenhar();
    outputEl.innerHTML = "Aguardando execução...";
}

function popularSelects() {
    const origemSelect = document.getElementById('origemSelect') as HTMLSelectElement;
    const destinoSelect = document.getElementById('destinoSelect') as HTMLSelectElement;
    cidades.forEach(c => {
        origemSelect.innerHTML += `<option value="${c.id}">${c.id}</option>`;
        destinoSelect.innerHTML += `<option value="${c.id}">${c.id}</option>`;
    });
    origemSelect.value = "Brasil";
    destinoSelect.value = "Roma";
}

resizeCanvas();
mostrarMatriz('custo');
popularSelects();
canvas.addEventListener('mousemove', handleMouseMove);
canvas.addEventListener('mouseleave', handleMouseLeave);

(window as any).rodarDijkstra = rodarDijkstra;
(window as any).rodarPrim = rodarPrim;
(window as any).resetarGrafo = resetarGrafo;
(window as any).mostrarMatriz = mostrarMatriz;
