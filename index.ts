type Cidade = string;

interface Aresta {
  destino: Cidade;
  custo: number;
  distancia: number;
  tempo: number;
}

interface Grafo {
  [cidade: string]: Aresta[];
}

const mapaEuropa: Grafo = {
  "Brasil": [],
  "Lisboa": [],
  "Madrid": [],
  "Paris": [],
  "Londres": [],
  "Berlim": [],
  "Roma": []
};

function adicionarRota(origem: Cidade, destino: Cidade, custo: number, distancia: number, tempo: number) {
  if (!mapaEuropa[origem]) {
    mapaEuropa[origem] = [];
  }
  if (!mapaEuropa[destino]) {
    mapaEuropa[destino] = [];
  }
  mapaEuropa[origem].push({ destino, custo, distancia, tempo });
  mapaEuropa[destino].push({ destino: origem, custo, distancia, tempo }); 
}

adicionarRota("Brasil", "Lisboa", 3500, 7500, 10);
adicionarRota("Brasil", "Madrid", 4200, 8000, 11);
adicionarRota("Brasil", "Londres", 5000, 9000, 12);

adicionarRota("Lisboa", "Madrid", 400, 600, 1.5);
adicionarRota("Lisboa", "Paris", 800, 1700, 2.5);

adicionarRota("Madrid", "Paris", 700, 1200, 2.0);
adicionarRota("Madrid", "Roma", 900, 1900, 2.5);

adicionarRota("Paris", "Londres", 600, 450, 2.5);
adicionarRota("Paris", "Berlim", 850, 1000, 1.5);

adicionarRota("Londres", "Berlim", 750, 1100, 2.0);
adicionarRota("Londres", "Roma", 1200, 1900, 3.0);

adicionarRota("Berlim", "Roma", 1100, 1500, 2.5);

function calcularDijkstra(grafo: Grafo, inicio: Cidade, fim: Cidade, criterio: keyof Omit<Aresta, 'destino'>) {
  console.log(`\n--- 🔍 Calculando Menor Caminho por ${criterio.toUpperCase()} de ${inicio} para ${fim} ---`);

  const custos: { [key: string]: number } = {};
  const anteriores: { [key: string]: string | null } = {};
  const naoVisitados: string[] = Object.keys(grafo);

  naoVisitados.forEach(cidade => {
    custos[cidade] = Infinity;
    anteriores[cidade] = null;
  });
  custos[inicio] = 0;

  while (naoVisitados.length > 0) {
    naoVisitados.sort((a, b) => (custos[a] ?? Infinity) - (custos[b] ?? Infinity));
    
    const atual = naoVisitados.shift(); 

    if (!atual || custos[atual] === Infinity) break;
    if (atual === fim) break;

    const vizinhos = grafo[atual];
    if (vizinhos) {
      for (const aresta of vizinhos) {
        const custoAtual = custos[atual];
        if (custoAtual === undefined) continue; 

        const novoCusto = custoAtual + aresta[criterio];

        const custoDestino = custos[aresta.destino] ?? Infinity;

        if (novoCusto < custoDestino) {
          custos[aresta.destino] = novoCusto;
          anteriores[aresta.destino] = atual;
        }
      }
    }
  }

  const caminho: string[] = [];
  let passo: string | null = fim;

  if (custos[fim] === Infinity) {
    console.log("❌ Não há caminho possível.");
    return;
  }

  while (passo !== null) {
    caminho.unshift(passo);
    passo = anteriores[passo] ?? null;
  }

  const custoFinal = custos[fim] || 0;

  console.log(`🏁 Resultado Final (${criterio}):`);
  console.log(`   Rota: [ ${caminho.join(" -> ")} ]`);
  console.log(`   Total: ${custoFinal.toFixed(2)}`);
}

function calcularAGM(grafo: Grafo, criterio: keyof Omit<Aresta, 'destino'> = 'custo') {
    console.log(`\n--- 🌲 Calculando Árvore Geradora Mínima (Prim) baseada em ${criterio.toUpperCase()} ---`);

    const cidades = Object.keys(grafo);
    const totalCidades = cidades.length;
    
    const visitados = new Set<string>();
    const inicio = "Brasil";
    visitados.add(inicio);

    const arestasDaArvore: { origem: string, destino: string, peso: number }[] = [];
    let custoTotalAGM = 0;

    while (visitados.size < totalCidades) {
        let menorPeso = Infinity;
        
        let melhorAresta: { origem: string, destino: string } | null = null;

        for (const origem of visitados) {
            const vizinhos = grafo[origem];
            
            if (vizinhos) {
                for (const aresta of vizinhos) {
                    if (!visitados.has(aresta.destino)) {
                        if (aresta[criterio] < menorPeso) {
                            menorPeso = aresta[criterio];
                            melhorAresta = { origem: origem, destino: aresta.destino };
                        }
                    }
                }
            }
        }

        if (melhorAresta) {
            visitados.add(melhorAresta.destino);
            arestasDaArvore.push({
                origem: melhorAresta.origem,
                destino: melhorAresta.destino,
                peso: menorPeso
            });
            custoTotalAGM += menorPeso;
            console.log(`   ➕ Adicionando rota: ${melhorAresta.origem} -> ${melhorAresta.destino} (${menorPeso})`);
        } else {
            console.log("❌ Erro: O grafo não é conexo ou não há mais caminhos.");
            break;
        }
    }

    console.log(`\n✅ AGM Concluída!`);
    console.log(`   Custo Total Otimizado: ${custoTotalAGM.toFixed(2)}`);
    console.table(arestasDaArvore);
}

function exibirMatrizCustos(grafo: Grafo, criterio: keyof Omit<Aresta, 'destino'>) {
    console.log(`\n=== MATRIZ DE ADJACÊNCIA: ${criterio.toUpperCase()} ===`);
    
    const cidades = Object.keys(grafo);
    const matriz: any = {};

    cidades.forEach(origem => {
        matriz[origem] = {};
        cidades.forEach(destino => {
            if (origem === destino) {
                matriz[origem][destino] = 0;
            } else {
                const vizinhos = grafo[origem];
                if (vizinhos) {
                    const aresta = vizinhos.find(a => a.destino === destino);
                    matriz[origem][destino] = aresta ? aresta[criterio] : "INF";
                } else {
                    matriz[origem][destino] = "INF";
                }
            }
        });
    });

    console.table(matriz);
}

function main() {
    console.log("🇪🇺 INICIANDO EUROTRIP PLANNER 🇪🇺");
    
    exibirMatrizCustos(mapaEuropa, 'custo');
    
    calcularDijkstra(mapaEuropa, "Brasil", "Roma", "custo");
    
    calcularDijkstra(mapaEuropa, "Brasil", "Roma", "tempo");

    calcularAGM(mapaEuropa, 'custo');

    exibirMatrizCustos(mapaEuropa, 'distancia');
}

main();