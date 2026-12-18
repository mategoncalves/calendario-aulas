// Ementa base de Matemática, Física e Química, por ano, com base na BNCC.
// Na primeira vez que alguém entra no site, estes dados são copiados para a
// coleção "ementas" do Firestore. Depois disso o site lê do banco.
// Física e Química no Ensino Fundamental correspondem aos conteúdos de Ciências
// (eixo Matéria e Energia) de cada ano.

export const ANOS = [
  ["EF1", "1º ano – Fundamental"], ["EF2", "2º ano – Fundamental"], ["EF3", "3º ano – Fundamental"],
  ["EF4", "4º ano – Fundamental"], ["EF5", "5º ano – Fundamental"], ["EF6", "6º ano – Fundamental"],
  ["EF7", "7º ano – Fundamental"], ["EF8", "8º ano – Fundamental"], ["EF9", "9º ano – Fundamental"],
  ["EM1", "1ª série – Médio"], ["EM2", "2ª série – Médio"], ["EM3", "3ª série – Médio"],
];

export const MATERIAS = ["Matemática", "Física", "Química"];

// { materia: { ano: { unidade: [tópicos] } } }
export const EMENTAS = {
  "Matemática": {
    EF1: {
      "Números": ["Contagem até 100", "Leitura e escrita de números", "Comparação e ordenação", "Composição e decomposição de números", "Adição e subtração com significado de juntar e retirar", "Resolução de problemas simples"],
      "Álgebra": ["Padrões em sequências de figuras e números", "Classificação de objetos por atributos"],
      "Geometria": ["Localização e posição (direita, esquerda, frente, atrás)", "Figuras geométricas espaciais (cubo, cilindro, esfera)", "Figuras planas (círculo, quadrado, retângulo, triângulo)"],
      "Grandezas e medidas": ["Comparação de comprimento, massa e capacidade", "Medidas de tempo: dias, semanas e meses", "Sistema monetário: cédulas e moedas"],
      "Probabilidade e estatística": ["Noção de acaso", "Leitura de tabelas e gráficos de colunas simples"],
    },
    EF2: {
      "Números": ["Números até 1000", "Valor posicional (unidade, dezena, centena)", "Adição e subtração com e sem reagrupamento", "Ideias de multiplicação (2, 3, 4 e 5)", "Ideias de divisão (metade e terça parte)", "Problemas envolvendo as quatro ideias"],
      "Álgebra": ["Sequências numéricas e regularidades", "Elementos ausentes em sequências"],
      "Geometria": ["Deslocamentos e esboços de trajetos", "Reconhecimento de figuras planas e espaciais"],
      "Grandezas e medidas": ["Medidas de comprimento (cm, m)", "Massa e capacidade (kg, g, L, mL)", "Leitura de horas e calendário", "Sistema monetário: trocas e equivalências"],
      "Probabilidade e estatística": ["Eventos prováveis, improváveis e impossíveis", "Coleta de dados e gráficos de colunas"],
    },
    EF3: {
      "Números": ["Números até a unidade de milhar", "Composição e decomposição", "Cálculo mental e estimativas", "Multiplicação por 2, 3, 4, 5 e 10", "Divisão exata e com resto", "Ideia de metade, terça, quarta, quinta e décima partes"],
      "Álgebra": ["Sequências recursivas", "Igualdades e relações de equivalência"],
      "Geometria": ["Figuras espaciais: faces, vértices e arestas", "Planificações", "Figuras planas: lados e vértices", "Congruência de figuras"],
      "Grandezas e medidas": ["Medidas de comprimento, massa e capacidade", "Comparação de áreas", "Duração de intervalos de tempo", "Sistema monetário"],
      "Probabilidade e estatística": ["Resultados mais e menos prováveis", "Tabelas de dupla entrada e gráficos de barras"],
    },
    EF4: {
      "Números": ["Números até dezenas de milhar", "As quatro operações com números naturais", "Algoritmos da multiplicação e divisão", "Frações unitárias (1/2, 1/3, 1/4, 1/5, 1/10, 1/100)", "Números decimais e sistema monetário", "Propriedades das operações"],
      "Álgebra": ["Sequências com múltiplos de um número", "Relações entre adição/subtração e multiplicação/divisão", "Igualdades e termo desconhecido"],
      "Geometria": ["Localização e movimentação em malhas", "Retas paralelas e perpendiculares", "Ângulos retos e não retos", "Simetria de reflexão", "Prismas e pirâmides"],
      "Grandezas e medidas": ["Medidas de comprimento, massa e capacidade", "Área por contagem em malha", "Medidas de tempo e conversões", "Temperatura"],
      "Probabilidade e estatística": ["Análise de chances", "Tabelas e gráficos de colunas e pictóricos"],
    },
    EF5: {
      "Números": ["Números até centenas de milhar", "Números racionais na forma decimal", "Frações: equivalência, comparação e ordenação", "Adição e subtração de frações", "Porcentagem (10%, 25%, 50%, 75%, 100%)", "Problemas com as quatro operações"],
      "Álgebra": ["Igualdades e propriedades", "Proporcionalidade direta", "Divisão em partes desiguais"],
      "Geometria": ["Plano cartesiano (1º quadrante)", "Polígonos e seus elementos", "Ampliação e redução de figuras", "Poliedros e corpos redondos"],
      "Grandezas e medidas": ["Unidades de medida e conversões", "Perímetro e área", "Noção de volume"],
      "Probabilidade e estatística": ["Espaço amostral e probabilidade simples", "Tabelas e gráficos de linhas"],
    },
    EF6: {
      "Números": ["Sistema de numeração decimal", "Operações com números naturais", "Múltiplos e divisores", "Números primos e compostos", "Critérios de divisibilidade", "Frações: significados, equivalência e operações", "Números decimais e operações", "Porcentagem", "Potenciação e radiciação simples"],
      "Álgebra": ["Propriedade da igualdade", "Problemas de partilha em partes iguais e desiguais"],
      "Geometria": ["Plano cartesiano", "Prismas e pirâmides", "Polígonos e classificação de triângulos e quadriláteros", "Ângulos: medida e uso do transferidor", "Retas paralelas e perpendiculares"],
      "Grandezas e medidas": ["Comprimento, massa, capacidade, área, volume e tempo", "Perímetro e área de quadrados e retângulos"],
      "Probabilidade e estatística": ["Probabilidade como fração", "Leitura e construção de tabelas e gráficos", "Coleta e organização de dados"],
    },
    EF7: {
      "Números": ["Múltiplos, divisores, MMC e MDC", "Números inteiros: reta numérica e operações", "Frações e decimais: operações", "Porcentagem e acréscimos/descontos", "Razão e proporção"],
      "Álgebra": ["Linguagem algébrica e variáveis", "Expressões algébricas", "Equações do 1º grau", "Grandezas diretamente e inversamente proporcionais", "Regra de três simples"],
      "Geometria": ["Transformações no plano (translação, rotação, reflexão)", "Simetrias", "Circunferência e seus elementos", "Triângulos: condição de existência e soma dos ângulos", "Polígonos regulares", "Ângulos formados por retas paralelas e transversal"],
      "Grandezas e medidas": ["Área de triângulos e quadriláteros", "Volume de blocos retangulares", "Comprimento da circunferência"],
      "Probabilidade e estatística": ["Experimentos aleatórios e espaço amostral", "Média aritmética e amplitude", "Gráficos de setores"],
    },
    EF8: {
      "Números": ["Notação científica", "Potenciação e radiciação", "Princípio multiplicativo da contagem", "Dízimas periódicas e fração geratriz", "Porcentagem e juros simples"],
      "Álgebra": ["Valor numérico de expressões", "Produtos notáveis e fatoração", "Equações do 1º grau", "Sistemas de equações do 1º grau", "Equações do 2º grau do tipo ax² = b", "Sequências recursivas e não recursivas", "Grandezas proporcionais"],
      "Geometria": ["Congruência de triângulos", "Propriedades de quadriláteros", "Construções geométricas (bissetriz, mediatriz)", "Lugar geométrico"],
      "Grandezas e medidas": ["Área de figuras planas", "Área do círculo", "Volume de cilindros e prismas", "Capacidade e volume"],
      "Probabilidade e estatística": ["Princípio multiplicativo e probabilidade", "Média, moda e mediana", "Pesquisas amostrais e censitárias", "Gráficos adequados a cada tipo de dado"],
    },
    EF9: {
      "Números": ["Números reais e irracionais", "Potências com expoente fracionário", "Radicais e operações", "Porcentagem e juros compostos", "Grandezas muito grandes e muito pequenas"],
      "Álgebra": ["Funções: noção e representações", "Razão entre grandezas de espécies diferentes (velocidade, densidade)", "Grandezas direta e inversamente proporcionais", "Fatoração e produtos notáveis", "Equações do 2º grau e fórmula de Bhaskara"],
      "Geometria": ["Semelhança de triângulos", "Teorema de Tales", "Relações métricas no triângulo retângulo", "Teorema de Pitágoras", "Trigonometria no triângulo retângulo", "Relações entre arcos e ângulos na circunferência", "Distância entre pontos no plano cartesiano", "Vistas ortogonais"],
      "Grandezas e medidas": ["Unidades de medida em informática", "Volume de prismas e cilindros"],
      "Probabilidade e estatística": ["Eventos dependentes e independentes", "Análise crítica de gráficos", "Planejamento de pesquisa amostral"],
    },
    EM1: {
      "Conjuntos e funções": ["Conjuntos e operações", "Conjuntos numéricos e intervalos", "Conceito de função, domínio e imagem", "Função afim", "Função quadrática", "Função modular", "Inequações de 1º e 2º grau"],
      "Exponencial e logaritmo": ["Função exponencial", "Equações exponenciais", "Logaritmos e propriedades", "Função logarítmica"],
      "Sequências": ["Progressão aritmética (PA)", "Progressão geométrica (PG)"],
      "Matemática financeira": ["Porcentagem", "Juros simples e compostos"],
      "Geometria": ["Semelhança e congruência", "Trigonometria no triângulo retângulo", "Lei dos senos e dos cossenos"],
      "Estatística": ["Medidas de tendência central", "Gráficos e tabelas"],
    },
    EM2: {
      "Trigonometria": ["Ciclo trigonométrico", "Funções seno, cosseno e tangente", "Relações e identidades trigonométricas", "Equações trigonométricas"],
      "Matrizes e sistemas": ["Matrizes e operações", "Determinantes", "Sistemas lineares e escalonamento"],
      "Geometria plana e espacial": ["Áreas de figuras planas", "Prismas", "Pirâmides", "Cilindros", "Cones", "Esferas"],
      "Análise combinatória": ["Princípio fundamental da contagem", "Fatorial", "Permutações", "Arranjos", "Combinações"],
      "Probabilidade": ["Espaço amostral e eventos", "Probabilidade condicional", "Eventos independentes", "Binômio de Newton"],
    },
    EM3: {
      "Geometria analítica": ["Ponto e distância entre pontos", "Estudo da reta", "Posições relativas entre retas", "Circunferência", "Cônicas (elipse, hipérbole, parábola)"],
      "Números complexos": ["Forma algébrica e operações", "Forma trigonométrica"],
      "Polinômios": ["Operações com polinômios", "Divisão e dispositivo de Briot-Ruffini", "Equações polinomiais e relações de Girard"],
      "Estatística": ["Média, moda e mediana", "Desvio padrão e variância", "Interpretação de dados"],
      "Revisão para vestibular/ENEM": ["Funções", "Geometria", "Probabilidade e combinatória", "Matemática financeira", "Interpretação de problemas"],
    },
  },

  "Física": {
    EF6: {
      "Matéria e energia (Ciências)": ["Luz e visão: funcionamento do olho", "Lentes e correção da visão"],
      "Terra e Universo (Ciências)": ["Forma da Terra", "Camadas da Terra", "Movimentos da Terra: dia, noite e estações"],
    },
    EF7: {
      "Matéria e energia (Ciências)": ["Máquinas simples (alavancas, roldanas, plano inclinado)", "Calor e temperatura", "Equilíbrio térmico", "Condução, convecção e irradiação", "Uso de combustíveis e máquinas térmicas"],
      "Terra e Universo (Ciências)": ["Composição do ar e efeito estufa", "Fenômenos naturais (vulcões, terremotos, tsunamis)", "Placas tectônicas"],
    },
    EF8: {
      "Matéria e energia (Ciências)": ["Fontes e tipos de energia", "Transformações de energia", "Circuitos elétricos simples", "Consumo de energia elétrica e eficiência", "Uso consciente de energia"],
      "Terra e Universo (Ciências)": ["Sistema Sol, Terra e Lua", "Fases da Lua e eclipses", "Clima e previsão do tempo"],
    },
    EF9: {
      "Matéria e energia (Ciências)": ["Ondas e radiações eletromagnéticas", "Cores e decomposição da luz", "Transmissão de informação (rádio, TV, celular)", "Radiações na medicina e tecnologia"],
      "Introdução à Física": ["Grandezas e unidades (SI)", "Velocidade média", "Aceleração", "Força e as leis de Newton (introdução)", "Energia mecânica (introdução)"],
      "Terra e Universo (Ciências)": ["Composição do Universo", "Ordem de grandeza astronômica"],
    },
    EM1: {
      "Fundamentos": ["Grandezas físicas e unidades (SI)", "Notação científica e ordem de grandeza", "Vetores"],
      "Cinemática": ["Movimento uniforme (MU)", "Movimento uniformemente variado (MUV)", "Queda livre e lançamento vertical", "Lançamento oblíquo", "Movimento circular"],
      "Dinâmica": ["Leis de Newton", "Força peso, normal e tração", "Atrito", "Plano inclinado", "Força centrípeta"],
      "Energia e momento": ["Trabalho e potência", "Energia cinética e potencial", "Conservação da energia mecânica", "Impulso e quantidade de movimento", "Colisões"],
      "Gravitação e estática": ["Leis de Kepler", "Gravitação universal", "Equilíbrio do ponto material e do corpo extenso"],
      "Hidrostática": ["Densidade e pressão", "Teorema de Stevin", "Princípio de Pascal", "Empuxo (Arquimedes)"],
    },
    EM2: {
      "Termologia": ["Termometria e escalas", "Dilatação térmica", "Calorimetria", "Mudanças de estado", "Propagação do calor"],
      "Termodinâmica": ["Estudo dos gases", "1ª lei da termodinâmica", "2ª lei e máquinas térmicas", "Ciclo de Carnot"],
      "Óptica": ["Princípios da óptica geométrica", "Reflexão e espelhos planos", "Espelhos esféricos", "Refração e lei de Snell", "Lentes", "Óptica da visão"],
      "Ondulatória": ["Movimento harmônico simples (MHS)", "Ondas: características e equação fundamental", "Fenômenos ondulatórios", "Acústica"],
    },
    EM3: {
      "Eletrostática": ["Carga elétrica e processos de eletrização", "Lei de Coulomb", "Campo elétrico", "Potencial elétrico", "Capacitores"],
      "Eletrodinâmica": ["Corrente elétrica", "Leis de Ohm e resistores", "Associação de resistores", "Potência e energia elétrica", "Geradores e receptores", "Circuitos e leis de Kirchhoff"],
      "Eletromagnetismo": ["Campo magnético", "Força magnética", "Indução eletromagnética (Faraday e Lenz)", "Transformadores"],
      "Física moderna": ["Relatividade restrita", "Efeito fotoelétrico", "Modelos atômicos e física quântica", "Física nuclear e radioatividade"],
    },
  },

  "Química": {
    EF6: {
      "Matéria e energia (Ciências)": ["Misturas homogêneas e heterogêneas", "Separação de misturas", "Transformações químicas", "Materiais sintéticos e seus impactos"],
    },
    EF7: {
      "Matéria e energia (Ciências)": ["Composição do ar", "Combustão e combustíveis", "Poluição do ar"],
    },
    EF8: {
      "Matéria e energia (Ciências)": ["Fontes de energia e transformações", "Pilhas e baterias (introdução)"],
    },
    EF9: {
      "Matéria e energia (Ciências)": ["Estados físicos e mudanças de estado", "Modelo de constituição da matéria", "Modelos atômicos (Dalton, Thomson, Rutherford, Bohr)", "Elementos químicos e tabela periódica", "Substâncias simples e compostas", "Ligações químicas (introdução)", "Reações químicas e conservação da massa", "Ácidos, bases, sais e óxidos (introdução)"],
    },
    EM1: {
      "Matéria": ["Propriedades da matéria", "Substâncias e misturas", "Separação de misturas", "Fenômenos físicos e químicos"],
      "Estrutura atômica": ["Modelos atômicos", "Número atômico, de massa, isótopos", "Distribuição eletrônica"],
      "Tabela periódica": ["Organização da tabela", "Propriedades periódicas"],
      "Ligações químicas": ["Ligação iônica", "Ligação covalente", "Ligação metálica", "Geometria molecular e polaridade", "Forças intermoleculares"],
      "Funções inorgânicas": ["Ácidos", "Bases", "Sais", "Óxidos"],
      "Reações e estequiometria": ["Tipos de reações", "Balanceamento", "Mol e massa molar", "Cálculo estequiométrico"],
    },
    EM2: {
      "Soluções": ["Concentração (g/L, mol/L, título)", "Diluição e mistura de soluções", "Solubilidade e curvas de solubilidade"],
      "Propriedades coligativas": ["Tonoscopia, ebulioscopia e crioscopia", "Osmose"],
      "Termoquímica": ["Reações exotérmicas e endotérmicas", "Entalpia", "Lei de Hess", "Energia de ligação"],
      "Cinética química": ["Velocidade de reação", "Fatores que afetam a velocidade", "Catalisadores"],
      "Equilíbrio químico": ["Constantes Kc e Kp", "Princípio de Le Chatelier", "pH e pOH", "Equilíbrio iônico e hidrólise", "Produto de solubilidade (Kps)"],
      "Eletroquímica": ["Número de oxidação e oxirredução", "Pilhas", "Eletrólise"],
    },
    EM3: {
      "Química orgânica": ["Propriedades do carbono e cadeias carbônicas", "Hidrocarbonetos", "Funções oxigenadas", "Funções nitrogenadas", "Nomenclatura IUPAC"],
      "Isomeria": ["Isomeria plana", "Isomeria geométrica", "Isomeria óptica"],
      "Reações orgânicas": ["Substituição", "Adição", "Eliminação", "Oxidação e redução orgânica", "Polímeros"],
      "Química ambiental e aplicada": ["Combustíveis e energia", "Bioquímica (carboidratos, lipídios, proteínas)", "Radioatividade", "Química ambiental"],
    },
  },
};
