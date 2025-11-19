# ✈️ Eurotrip Planner - Visualizador de Grafos

> **Disciplina:** Estrutura de Dados Não Lineares
>
> **Projeto:** Avaliativa - Algoritmos em Grafos

Este projeto é uma aplicação web interativa desenvolvida para planejar e otimizar uma viagem pela Europa. Ele utiliza conceitos avançados de **Teoria dos Grafos** para calcular as melhores rotas entre capitais europeias, permitindo a visualização dinâmica de algoritmos clássicos.

O projeto é estruturado para rodar em dois modos distintos: uma **interface web interativa** para visualização e um **script de linha de comando** para execução clássica no terminal.

Simular um cenário real de planejamento de viagem onde é necessário tomar decisões baseadas em múltiplos critérios (Custo Financeiro, Tempo de Viagem e Distância). O sistema modela as cidades como **Vértices** e os deslocamentos como **Arestas Ponderadas**, resolvendo dois problemas principais:

1. **Caminho Mínimo (Ponto a Ponto):** Qual a rota mais barata/rápida entre o Brasil e Roma?
2. **Otimização Global (Rede):** Qual a forma mais econômica de conectar todos os destinos turísticos?

## 🚀 Funcionalidades

### 1. Visualização Interativa

- Renderização gráfica do grafo utilizando **HTML5 Canvas**.
- Nós representam cidades (Brasil, Lisboa, Madrid, Paris, Londres, Berlim, Roma).
- Arestas representam conexões diretas com pesos variados.
- Efeitos visuais de _hover_ e destaque de rotas.

### 2. Algoritmos Implementados

- **Dijkstra:** Calcula o caminho mínimo entre uma origem e um destino selecionados pelo usuário.
  - Critérios selecionáveis: **Custo ($)**, **Tempo (h)** ou **Distância (km)**.
- **Prim (AGM):** Gera a Árvore Geradora Mínima (Minimum Spanning Tree), conectando todas as cidades com o menor custo global possível, sem ciclos.

### 3. Interface e UX

- **Animações Fluidas:** As rotas calculadas são desenhadas passo a passo ("efeito líquido") para facilitar o entendimento do fluxo do algoritmo.
- **Matrizes de Adjacência:** Exibição dinâmica das tabelas de pesos conforme o critério escolhido.
- **Painel de Controle:** Seleção intuitiva de cidades e algoritmos.

## 🛠️ Tecnologias Utilizadas

O projeto foi modernizado de um script de linha de comando para uma aplicação web reativa.

- **Linguagem:** [TypeScript](https://www.typescriptlang.org/ "null") (Lógica robusta e tipada).
- **Build Tool:** [Vite](https://vitejs.dev/ "null") (Servidor de desenvolvimento rápido e HMR).
- **Estilização:** [TailwindCSS](https://tailwindcss.com/ "null") (CDN) para uma UI moderna e responsiva.
- **Renderização:** HTML5 Canvas API (Para desenho vetorial do grafo).

## 📦 Como Executar o Projeto

Pré-requisitos: Você precisa ter o [Node.js](https://nodejs.org/ "null") instalado em sua máquina.

#### 1. Instalação

Clone este repositório e instale as dependências:

```bash
# Instale as dependências do projeto
npm install
```

### 2. Rodando em Desenvolvimento

Inicie o servidor local com o Vite:

```bash
npm run dev (npm run dev, irá executar a versão do terminal)
---
npm run dev:web(npm run dev:web, irá executar a versão web do projeto no html e com interface)
```

O terminal irá exibir um link (geralmente `http://localhost:5173/` para a interface web. Clique nele para abrir a aplicação no seu navegador, ou caso tenha rodado o npm run dev, será no terminal a visualização). 

## 📂 Estrutura do Projeto

```
/
├── src/
│   └── index.ts       # Lógica principal (Dados, Dijkstra, Prim, Renderização, porém visualização web)
├── index.html         # Interface do usuário (Canvas, Controles, Tailwind)
├── index.ts           # Lógica principal (Dados, Dijkstra, Prim, Renderização, porém visualização do terminal)
├── package.json       # Dependências e scripts
├── tsconfig.json      # Configuração do TypeScript
└── .gitignore         # Arquivos ignorados pelo Git
```

## 🧠 Detalhes da Implementação

### Modelagem do Grafo

O grafo é representado internamente como uma **Lista de Adjacência** (Objeto onde as chaves são os IDs das cidades e os valores são arrays de conexões). Isso garante eficiência na busca de vizinhos durante a execução dos algoritmos.

### Algoritmo de Dijkstra

Utilizei uma abordagem gulosa (greedy) com uma lista de prioridade simplificada para explorar sempre o nó com o menor custo acumulado. Suporta a troca dinâmica de pesos (custo/tempo/distância) mantendo a mesma lógica base.

### Algoritmo de Prim

Inicia de um nó arbitrário (Brasil) e expande a árvore iterativamente, adicionando sempre a aresta de menor peso que conecta um nó visitado a um não visitado, garantindo a conectividade total com custo mínimo.

## 📝 Autores

Desenvolvido por *Lucas Sabino*.
