const outputEl = document.getElementById('outputResult') as HTMLElement;

const mapaImagem = new Image();
mapaImagem.src = "/mapa-europa.png"; 
let imagemCarregada = false;

mapaImagem.onload = () => {
    imagemCarregada = true;
    desenhar(); 
};
// Array Json de cidades, e o x e y são as coordenadas do centro da capital
const cidades = [
    { id: "Brasil", x: -50, y: 650, color: "#22c55e" }, 
    { id: "Lisboa", x: 20, y: 670, color: "#3b82f6" },
    { id: "Madrid", x: 90, y: 675, color: "#3b82f6" },
    { id: "Paris", x: 190, y: 530, color: "#3b82f6" },
    { id: "Londres", x: 170, y: 430, color: "#3b82f6" },
    { id: "Berlim", x: 310, y: 465, color: "#3b82f6" },
    { id: "Roma", x: 300, y: 690, color: "#3b82f6" }
];
// Array Json de arestas, e é aqui que as cidades se conectam, os 3 pesos> custo é o custo da aresta, dist é a distancia da aresta e tempo é o tempo da aresta    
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

const REF_WIDTH = 800;
const REF_HEIGHT = 800;

function resizeCanvas() {
    if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight || 600; 
        desenhar();
    }
}
window.addEventListener('resize', resizeCanvas);

function getRenderProps() {
    const cw = canvas.width;
    const ch = canvas.height;
    
    const iw = imagemCarregada ? mapaImagem.width : 800;
    const ih = imagemCarregada ? mapaImagem.height : 600;
    
    const scale = Math.min(cw / iw, ch / ih);

    const OFFSET_X = 80;
    const OFFSET_Y = 0;
    
    const x = ((cw - iw * scale) / 2) + OFFSET_X;
    const y = ((ch - ih * scale) / 2) + OFFSET_Y;
    
    return { x, y, w: iw * scale, h: ih * scale, scale };
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    const props = getRenderProps();
    
    const relX = (clickX - props.x) / (props.w / REF_WIDTH);
    const relY = (clickY - props.y) / (props.h / REF_HEIGHT);
    
    console.log(`📍 Clique Ajustado: x: ${Math.round(relX)}, y: ${Math.round(relY)}`);
});


function desenharPin(x: number, y: number, color: string, label: string, isHovered: boolean, pulseRadius: number = 0) {
    const scale = isHovered ? 1.2 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (pulseRadius > 0) {
        ctx.beginPath();
        ctx.arc(0, -25, pulseRadius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.moveTo(0, 0); 
    ctx.bezierCurveTo(-10, -10, -20, -25, -20, -35);
    ctx.arc(0, -35, 20, Math.PI, 0);
    ctx.bezierCurveTo(20, -25, 10, -10, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -35, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.restore(); 
    
    ctx.fillStyle = "#fff";
    ctx.font = isHovered ? "bold 14px Inter" : "12px Inter";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0,0,0,0.8)";
    ctx.shadowBlur = 4;
    ctx.fillText(label, x, y - 60); 
    ctx.shadowColor = "transparent";
}
// Função que vai desenhar o mapa e as cidades

function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const props = getRenderProps();

    if (imagemCarregada) {
        ctx.drawImage(mapaImagem, props.x, props.y, props.w, props.h);
    }

    const scaleX = props.w / REF_WIDTH;
    const scaleY = props.h / REF_HEIGHT;

    // Função que vai desenhar as arestas
    arestas.forEach(a => {
        const c1Base = cidades.find(c => c.id === a.de);
        const c2Base = cidades.find(c => c.id === a.para);
        if (!c1Base || !c2Base) return;

        const emDestaque = destaqueCaminho.find(d => 
            (d.de === a.de && d.para === a.para) || (d.de === a.para && d.para === a.de)
        );

        if (!emDestaque) {
            const c1x = props.x + c1Base.x * scaleX;
            const c1y = props.y + c1Base.y * scaleY;
            const c2x = props.x + c2Base.x * scaleX;
            const c2y = props.y + c2Base.y * scaleY;

            ctx.beginPath();
            ctx.moveTo(c1x, c1y - 5);
            ctx.lineTo(c2x, c2y - 5);
            ctx.lineWidth = 1;
            ctx.strokeStyle = "rgba(255,255,255,0.4)"; 
            ctx.setLineDash([5, 5]); 
            ctx.stroke();
            ctx.setLineDash([]); 
        }
    });

    // Função que vai desenhar os pins das cidades
    cidades.forEach(c => {            
        const isHovered = c.id === hoveredCityId;
        const animatingTarget = destaqueCaminho.find(d => d.para === c.id && d.progress < 1);
        const pulseProgress = animatingTarget ? animatingTarget.progress : 0;
        let pulseRadius = animatingTarget ? 20 + Math.sin(pulseProgress * Math.PI) * 15 : 0;

        const screenX = props.x + c.x * scaleX;
        const screenY = props.y + c.y * scaleY;

        desenharPin(screenX, screenY, c.color, c.id, isHovered, pulseRadius);
    });
    // Função que vai desenhar o caminho
    destaqueCaminho.forEach(emDestaque => {
        const c1Base = cidades.find(c => c.id === emDestaque.de);
        const c2Base = cidades.find(c => c.id === emDestaque.para);
        if (!c1Base || !c2Base) return;

        const c1x = props.x + c1Base.x * scaleX;
        const c1y = props.y + c1Base.y * scaleY;
        const c2x = props.x + c2Base.x * scaleX;
        const c2y = props.y + c2Base.y * scaleY;

        ctx.beginPath();
        ctx.moveTo(c1x, c1y - 5); 
        
        const progress = emDestaque.progress || 1;
        const targetX = c1x + (c2x - c1x) * progress;
        const targetY = (c1y - 5) + ((c2y - 5) - (c1y - 5)) * progress;
        ctx.lineTo(targetX, targetY);
        ctx.lineWidth = 4;
        ctx.strokeStyle = corDestaque;
        ctx.stroke();

        if (emDestaque && emDestaque.progress >= 1) {
            const midX = (c1x + c2x) / 2;
            const midY = (c1y + c2y) / 2 - 10;
            ctx.fillStyle = "#1e293b";
            const textWidth = ctx.measureText(emDestaque.valor).width;
            ctx.fillRect(midX - textWidth/2 - 6, midY - 14, textWidth + 12, 20);
            ctx.fillStyle = corDestaque;
            ctx.font = "bold 12px Inter";
            ctx.fillText(emDestaque.valor, midX, midY);
        }
    });
}

function handleMouseMove(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    
    const props = getRenderProps();
    const scaleX = props.w / REF_WIDTH;
    const scaleY = props.h / REF_HEIGHT;
    
    let foundCityId: string | null = null;
    
    for (let i = cidades.length - 1; i >= 0; i--) {
        const c = cidades[i];
        const screenX = props.x + c.x * scaleX;
        const screenY = props.y + c.y * scaleY;
        
        if (mouseX >= screenX - 20 && mouseX <= screenX + 20 &&
            mouseY >= screenY - 50 && mouseY <= screenY) {
            foundCityId = c.id;
            break; 
        }
    }
    
    if (hoveredCityId !== foundCityId) {
        hoveredCityId = foundCityId;
        canvas.style.cursor = foundCityId ? 'pointer' : 'default';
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
// Árvore Geradora Mínima (Prim)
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