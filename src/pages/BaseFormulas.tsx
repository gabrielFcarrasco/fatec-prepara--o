import React, { useState, useEffect } from 'react';
import {
  gerarDesafioPegadinhaIA,
  type DesafioPegadinhaIA
} from '../services/geminiTutor.ts';
import MarkdownRenderer from '../components/MarkdownRenderer.tsx';
import type { LetraAlternativa } from '../types/fatec';
import {
  IconBrain,
  IconCheck,
  IconX,
  IconCalc,
  IconTarget
} from '../components/Icons.tsx';

interface DiaSprint {
  dia: number;
  titulo: string;
  foco: string;
  peso: 1 | 2;
  objetivo: string;
  baseEssencial: string[];
  formulasChave: string[];
  exemploSoldagem: string;
  dicaProva: string;
}

const PLANO_11_DIAS: DiaSprint[] = [
  {
    dia: 1,
    titulo: 'Matemática Base e Conversão de Unidades',
    foco: 'Matemática',
    peso: 2,
    objetivo: 'Eliminar erros de regra de três, porcentagem e transformação de medidas.',
    baseEssencial: [
      'Regra de três: sempre identifique se as grandezas são diretamente proporcionais (multiplica cruzado) ou inversamente proporcionais (inverte uma coluna antes de multiplicar).',
      'Porcentagem como fator multiplicativo: aumentar 15% é multiplicar por 1,15; descontar 20% é multiplicar por 0,80.',
      'Escala de comprimento: 1 m = 100 cm = 1.000 mm. Em área (ao quadrado), cada casa anda 2 zeros (1 m² = 10.000 cm²). Em volume (ao cubo), anda 3 zeros (1 m³ = 1.000 L).'
    ],
    formulasChave: [
      'km/h ÷ 3,6 = m/s  |  m/s × 3,6 = km/h',
      'Variação % = (Valor Final - Valor Inicial) ÷ Valor Inicial',
      '1 litro (L) = 1 dm³ = 1.000 cm³'
    ],
    exemploSoldagem:
      'Uma chapa de aço de 2.000 mm por 1.500 mm equivale a 2,0 m × 1,5 m = 3,0 m². Se o preço por m² sofre dois aumentos sucessivos de 10%, o fator final é 1,10 × 1,10 = 1,21 (21% de aumento total, nunca 20%).',
    dicaProva:
      'Antes de iniciar qualquer cálculo na Fatec, circule a unidade que aparece nas alternativas (A a E) e converta todos os dados para ela logo na primeira linha.'
  },
  {
    dia: 2,
    titulo: 'Funções do 1º e 2º Grau e Leitura de Gráficos',
    foco: 'Matemática',
    peso: 2,
    objetivo: 'Extrair equações de tabelas e encontrar valores máximos e mínimos.',
    baseEssencial: [
      'Função do 1º grau f(x) = a·x + b: "b" é o valor fixo (onde a reta corta o eixo Y quando x = 0) e "a" é a taxa de variação (quanto sobe ou desce a cada 1 unidade de x).',
      'Função do 2º grau f(x) = a·x² + b·x + c: se "a > 0", a parábola tem boca para cima (ponto de mínimo). Se "a < 0", boca para baixo (ponto de máximo).',
      'Sempre que o enunciado pedir "custo mínimo", "lucro máximo" ou "altura máxima", você não precisa resolver Bhaskara inteira: calcule apenas o vértice (Xv ou Yv).'
    ],
    formulasChave: [
      'Taxa "a" = (Y2 - Y1) ÷ (X2 - X1)',
      'X do vértice: Xv = -b ÷ (2·a)',
      'Y do vértice: Yv = -Δ ÷ (4·a)  (ou substitua Xv direto na fórmula)'
    ],
    exemploSoldagem:
      'Se o custo de operação de uma máquina inversora tem taxa fixa de R$ 40 mais R$ 12 por hora ligada, a função é C(t) = 12t + 40. Em 5 horas: C(5) = 12(5) + 40 = R$ 100.',
    dicaProva:
      'Em gráficos da Fatec, olhe sempre para o eixo horizontal (X) e vertical (Y) primeiro. Se a reta não passa pela origem (0,0), existe um valor fixo "b" somado.'
  },
  {
    dia: 3,
    titulo: 'Geometria Plana, Espacial e Trigonometria',
    foco: 'Matemática',
    peso: 2,
    objetivo: 'Calcular áreas de chapas, volumes de cilindros e ângulos de estrutura.',
    baseEssencial: [
      'Triângulo retângulo: o lado oposto ao ângulo de 90° é sempre a hipotenusa (o maior lado).',
      'Seno = Cateto Oposto ÷ Hipotenusa | Cosseno = Cateto Adjacente ÷ Hipotenusa | Tangente = Oposto ÷ Adjacente.',
      'Volume de qualquer sólido reto (prisma, bloco retangular ou cilindro) segue a mesma lógica: Área da Base × Altura.'
    ],
    formulasChave: [
      'Pitágoras: a² = b² + c²  (Triângulo clássico: 3, 4 e 5)',
      'Círculo: Área = π · r²  |  Perímetro (Comprimento) = 2 · π · r',
      'Cilindro: Volume = π · r² · h'
    ],
    exemploSoldagem:
      'Para calcular o volume de um eletrodo cilíndrico ou tubo maciço de diâmetro 4 mm (raio r = 2 mm) e comprimento 350 mm: V = π · 2² · 350 = 1.400π mm³.',
    dicaProva:
      'Pegadinha clássica: o enunciado informa o DIÂMETRO (ex: 10 cm), mas a fórmula usa o RAIO (r = 5 cm). Divida o diâmetro por 2 assim que ler.'
  },
  {
    dia: 4,
    titulo: 'Física: Cinemática e Leis de Newton',
    foco: 'Física',
    peso: 2,
    objetivo: 'Resolver problemas de movimento, aceleração, força e energia mecânica.',
    baseEssencial: [
      'Velocidade constante (MRU): aceleração é zero e a força resultante também é zero (equilíbrio dinâmico).',
      '2ª Lei de Newton (F = m·a): a força resultante (em Newtons) é o produto da massa (em kg) pela aceleração (em m/s²).',
      'Peso não é massa: massa se mede em kg; Força Peso é P = m · g (com g ≈ 10 m/s²).'
    ],
    formulasChave: [
      'Vm = ΔS ÷ Δt',
      'MRUV: V = Vo + a·t  |  ΔS = Vo·t + (a·t²) ÷ 2',
      'F_res = m · a  |  Trabalho (τ) = F · d'
    ],
    exemploSoldagem:
      'Para içar uma viga metálica de 400 kg com aceleração de 0,5 m/s² para cima (g = 10 m/s²), o cabo de aço precisa suportar o peso + aceleração: T = 400 × (10 + 0,5) = 4.200 N.',
    dicaProva:
      'Quando um problema falar em "velocidade constante" ou "movimento retilíneo uniforme", a força resultante é NULA (força motora = força de atrito).'
  },
  {
    dia: 5,
    titulo: 'Física: Calorimetria e Dilatação dos Metais',
    foco: 'Física',
    peso: 2,
    objetivo: 'Dominar trocas de calor, mudança de fase e expansão térmica.',
    baseEssencial: [
      'Calor Sensível (Q = m·c·ΔT): altera a temperatura sem mudar o estado físico (ex: aquecer aço sólido de 25 °C até 500 °C).',
      'Calor Latente (Q = m·L): muda o estado físico (fusão ou ebulição) mantendo a temperatura constante.',
      'Dilatação Linear (ΔL = Lo · α · ΔT): quanto maior o comprimento inicial (Lo) e o coeficiente do metal (α), maior o empenamento ou expansão.'
    ],
    formulasChave: [
      'T(K) = T(°C) + 273  (Variação ΔT em °C é igual a ΔT em Kelvin)',
      'Q_sensível = m · c · ΔT',
      'Q_latente = m · L  |  ΔL = Lo · α · ΔT'
    ],
    exemploSoldagem:
      'Na poça de fusão, o metal recebe calor sensível até atingir o ponto de fusão (ex: ~1.500 °C no aço) e depois recebe calor latente de fusão para passar do estado sólido para o líquido.',
    dicaProva:
      'Fique atento às unidades do calor específico "c": se estiver em cal/(g·°C), use a massa em GRAMAS. Se estiver em J/(kg·K), use a massa em QUILOGRAMAS.'
  },
  {
    dia: 6,
    titulo: 'Física: Eletricidade e Ondulatória',
    foco: 'Física',
    peso: 2,
    objetivo: 'Calcular potência, corrente elétrica, consumo de energia e ondas.',
    baseEssencial: [
      'Potência Elétrica (P = U · i): relaciona potência (Watts), tensão (Volts) e corrente (Ampères).',
      'Consumo de Energia (E = P · Δt): para achar em kWh (conta de luz), divida a potência em Watts por 1.000 para ter kW e multiplique pelo tempo em HORAS.',
      'Ondas (v = λ · f): a frequência (f, em Hz) depende apenas da fonte; ao mudar de meio, a velocidade e o comprimento de onda (λ) mudam juntos.'
    ],
    formulasChave: [
      'P = U · i  |  U = R · i  (1ª Lei de Ohm)',
      'Energia (kWh) = Potência (kW) × Tempo (h)',
      'v = λ · f  |  Período T = 1 ÷ f'
    ],
    exemploSoldagem:
      'Uma máquina de solda operando a 220 V com corrente de 20 A na rede consome P = 220 × 20 = 4.400 W (4,4 kW). Ligada por 2,5 horas, consome 4,4 × 2,5 = 11 kWh.',
    dicaProva:
      'Na Fatec, questões de ondas eletromagnéticas (raio-X, laser, luz, rádio) sempre usam a velocidade da luz no vácuo: c = 3 × 10⁸ m/s.'
  },
  {
    dia: 7,
    titulo: 'Simulado Diagnóstico (Foco Peso 2)',
    foco: 'Matemática e Física',
    peso: 2,
    objetivo: 'Testar resistência e identificar quais tópicos de Peso 2 ainda geram dúvida.',
    baseEssencial: [
      'Vá até a aba "Simulado" e selecione o filtro "Foco Peso 2 (Matemática + Física)".',
      'Resolva 15 questões cronometradas usando apenas o bloco de rascunho (sem consultar fórmulas na primeira tentativa).',
      'Para cada questão que errar ou ficar em dúvida, clique em "Explicar do Zero (IA)" e anote o passo algébrico onde travou.'
    ],
    formulasChave: [
      'Meta de tempo: média de 3 minutos por questão de exatas',
      'Estratégia: pule questões com conta longa na 1ª passada e volte depois'
    ],
    exemploSoldagem:
      'No vestibular da Fatec, acertar 1 questão de Matemática ou Física vale o dobro de pontos de qualquer questão de humanas ou biológicas para o curso de Soldagem.',
    dicaProva:
      'Nunca deixe uma questão de Peso 2 em branco ou chutada sem antes eliminar pelo menos 2 alternativas absurdas pela ordem de grandeza.'
  },
  {
    dia: 8,
    titulo: 'Química Essencial e Materiais Metálicos',
    foco: 'Química',
    peso: 1,
    objetivo: 'Garantir pontos de densidade, separação de misturas, pH e estequiometria.',
    baseEssencial: [
      'Densidade (d = m ÷ V): materiais mais densos afundam; menos densos flutuam (ex: escória na soldagem sobe para a superfície por ser menos densa que o metal líquido).',
      'Escala de pH: abaixo de 7 é ácido, 7 é neutro, acima de 7 é básico/alcalino.',
      'Estequiometria básica: monte uma regra de três com a massa molar (g/mol) na primeira linha e os dados do enunciado na segunda.'
    ],
    formulasChave: [
      'd = m ÷ V  (1 g/cm³ = 1.000 kg/m³)',
      'Concentração comum: C = m_soluto ÷ V_solução (g/L)'
    ],
    exemploSoldagem:
      'Ligas metálicas como o aço carbono (ferro + carbono) e o aço inox (ferro + cromo + níquel) são misturas homogêneas sólidas (soluções sólidas) criadas para resistir à corrosão e tração.',
    dicaProva:
      'Em questões de tabela periódica na Fatec, lembre-se: metais conduzem bem calor e eletricidade, formam cátions (+) e têm brilho metálico.'
  },
  {
    dia: 9,
    titulo: 'Raciocínio Lógico, Português e Inglês Técnico',
    foco: 'Raciocínio Lógico e Linguagens',
    peso: 1,
    objetivo: 'Resolver rápido questões de leitura, tabelas e lógica proposicional.',
    baseEssencial: [
      'Leia primeiro o comando da questão (a pergunta final) antes de ler textos longos: isso direciona seu olhar exatamente para o dado que importa.',
      'Em Inglês, foque nos cognatos (palavras parecidas com o português) e conectivos de contraste (however, although, despite = porém/embora).',
      'Em Raciocínio Lógico, desenhe diagramas de conjuntos (círculos) quando aparecerem palavras como "todo", "algum" e "nenhum".'
    ],
    formulasChave: [
      'Negação de "Todo A é B" = "Algum A não é B" (nunca "Nenhum A é B")',
      'Conectivos de conclusão: portanto, logo, assim, dessa forma'
    ],
    exemploSoldagem:
      'Manuais de máquinas de solda e normas internacionais (AWS/ASME) usam inglês técnico direto: "current" (corrente), "voltage" (tensão), "welding" (soldagem), "alloy" (liga).',
    dicaProva:
      'Alternativas com palavras extremas como "sempre", "nunca", "exclusivamente" ou "totalmente" costumam ser falsas em interpretação de texto.'
  },
  {
    dia: 10,
    titulo: 'Redação Modelo Fatec (Esqueleto Pronto)',
    foco: 'Redação',
    peso: 1,
    objetivo: 'Ter uma estrutura segura de 22 a 28 linhas para não travar na folha.',
    baseEssencial: [
      'Parágrafo 1 (Introdução - 5 linhas): contextualize o tema + apresente sua tese com 2 causas/pilares.',
      'Parágrafo 2 (Desenvolvimento 1 - 7 linhas): explique o primeiro argumento com causa, consequência e um exemplo prático (tecnologia, trabalho ou educação).',
      'Parágrafo 3 (Desenvolvimento 2 - 7 linhas): desenvolva o segundo argumento conectando com "Além disso," ou "Sob outra ótica,".',
      'Parágrafo 4 (Conclusão - 5 linhas): retome a tese com "Portanto," + aponte quem deve agir (Estado, escolas técnicas, empresas) e como.'
    ],
    formulasChave: [
      'Início D1: "Em primeiro plano, destaca-se que..."',
      'Início D2: "Ademais, é fundamental analisar..."',
      'Início Conclusão: "Portanto, medidas são necessárias para..."'
    ],
    exemploSoldagem:
      'Temas da Fatec costumam abordar tecnologia, indústria 4.0, qualificação profissional, sustentabilidade e inclusão digital — áreas onde exemplos da indústria e formação técnica enriquecem muito o texto.',
    dicaProva:
      'Respeite rigorosamente a coletânea de textos da prova: use as ideias como apoio, mas nunca copie frases inteiras dos textos motivadores.'
  },
  {
    dia: 11,
    titulo: 'Simulado Geral Cronometrado e Revisão Final',
    foco: 'Revisão Geral',
    peso: 2,
    objetivo: 'Consolidar confiança, gestão de tempo e revisão rápida das fórmulas.',
    baseEssencial: [
      'Faça um bloco de 20 a 30 questões mistas controlando o relógio (máximo 3 min por questão).',
      'Revise as 5 armadilhas da aba "Radar de Pegadinhas" para entrar na prova blindado contra erros de distração.',
      'Separe documento original com foto, caneta esferográfica preta ou azul de corpo transparente e garrafa de água sem rótulo na noite anterior.'
    ],
    formulasChave: [
      'Ordem recomendada na prova: 1º Matemática e Física (Peso 2) com a mente descansada → 2º Redação → 3º Demais disciplinas (Peso 1).'
    ],
    exemploSoldagem:
      'Começar pelas questões de Peso 2 nos primeiros 60 a 75 minutos garante que você use sua energia máxima onde cada acerto vale o dobro.',
    dicaProva:
      'Durma bem na véspera: em provas com cálculo e leitura, descanso vale mais do que estudar de madrugada.'
  }
];

const PEGADINHAS_BANCAS = [
  {
    titulo: '1. Unidade Oculta no Comando ou na Figura',
    armadilha:
      'O texto traz medidas em centímetros, milímetros, minutos ou km/h, mas as alternativas exigem metros, segundos ou m/s.',
    comoNeutralizar:
      'Antes de fazer a primeira conta, olhe para as alternativas e escreva ao lado do rascunho a unidade final esperada (ex: "Resposta em m/s").'
  },
  {
    titulo: '2. O Distrator da Metade do Caminho',
    armadilha:
      'Em questões de duas etapas (ex: achar o consumo em kWh e depois multiplicar pelo valor em R$), a banca coloca o resultado da 1ª etapa na letra A ou B.',
    comoNeutralizar:
      'Depois de achar um número, releia apenas a última frase do enunciado para confirmar se você respondeu o que foi perguntado.'
  },
  {
    titulo: '3. Diâmetro no Lugar do Raio',
    armadilha:
      'Em problemas envolvendo tubos, cilindros, rodas ou círculos, o enunciado dá o diâmetro ("tubo de 20 cm de diâmetro") e o aluno joga 20 na fórmula π·r².',
    comoNeutralizar:
      'Toda vez que ler a palavra "diâmetro", escreva imediatamente "r = metade" no rascunho.'
  },
  {
    titulo: '4. Eixo de Gráfico Truncado ou em Escala',
    armadilha:
      'Gráficos onde o eixo vertical não começa no zero (fazendo uma diferença pequena parecer o dobro) ou trazem "(em milhares)" apenas na legenda.',
    comoNeutralizar:
      'Leia o título do gráfico e o nome dos dois eixos antes de comparar o tamanho visual das barras.'
  },
  {
    titulo: '5. Palavras de Negação e Exceção',
    armadilha:
      'O enunciado pede a alternativa INCORRETA, o que NÃO ocorre, ou usa "EXCETO", e o candidato marca a primeira afirmação verdadeira que vê.',
    comoNeutralizar:
      'Circule palavras negativas (NÃO, EXCETO, INCORRETO) e marque V ou F ao lado de cada alternativa A, B, C, D e E.'
  }
];

const LABORATORIO_ROTINA = [
  {
    momento: 'No trajeto (ônibus, carro ou caminhada)',
    pratica:
      'Ao ver placas de velocidade (ex: 54 km/h ou 72 km/h), divida mentalmente por 3,6 (15 m/s e 20 m/s). Calcule quanto tempo levaria para percorrer 3 km nessa velocidade.',
    materia: 'Cinemática e Conversão de Unidades (Física - Peso 2)'
  },
  {
    momento: 'No trabalho (orçamentos, planilhas e notas)',
    pratica:
      'Treine calcular 10% (anda uma vírgula), 5% (metade de 10%) e 1% de qualquer valor de nota ou proposta. Compare descontos sucessivos com desconto único.',
    materia: 'Porcentagem, Proporção e Funções (Matemática - Peso 2)'
  },
  {
    momento: 'Observando chapas, tubos e equipamentos',
    pratica:
      'Estime a área de superfícies retangulares e circulares em metros quadrados e verifique a etiqueta de potência (W) e tensão (V) de aparelhos para achar a corrente (i = P ÷ U).',
    materia: 'Geometria e Eletrodinâmica (Matemática e Física - Peso 2)'
  },
  {
    momento: 'Lendo e-mails, notícias ou fichas técnicas',
    pratica:
      'Ao terminar um parágrafo, resuma em 1 frase curta qual foi a ideia central e observe qual conectivo ligou as frases (causa, oposição ou conclusão).',
    materia: 'Interpretação de Texto e Coesão (Português e Inglês - Peso 1)'
  }
];

const SPRINT_STORAGE_KEY = 'fatec_soldagem_sprint11_concluidos_v1';

export default function BaseFormulas() {
  const [subAba, setSubAba] = useState<'sprint' | 'radar' | 'rotina'>('sprint');
  const [diaSelecionado, setDiaSelecionado] = useState<number>(1);
  const [diasConcluidos, setDiasConcluidos] = useState<number[]>(() => {
    try {
      const salvo = localStorage.getItem(SPRINT_STORAGE_KEY);
      return salvo ? (JSON.parse(salvo) as number[]) : [];
    } catch {
      return [];
    }
  });

  // Estados do Desafio Anti-Pegadinha IA
  const [desafioIA, setDesafioIA] = useState<DesafioPegadinhaIA | null>(null);
  const [carregandoDesafio, setCarregandoDesafio] = useState<boolean>(false);
  const [alternativaEscolhida, setAlternativaEscolhida] = useState<LetraAlternativa | null>(null);
  const [revelarResposta, setRevelarResposta] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(SPRINT_STORAGE_KEY, JSON.stringify(diasConcluidos));
    } catch {
      // ignora erro de quota
    }
  }, [diasConcluidos]);

  function toggleDiaConcluido(dia: number) {
    setDiasConcluidos((prev) =>
      prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]
    );
  }

  async function handleGerarDesafioPegadinha() {
    setCarregandoDesafio(true);
    setAlternativaEscolhida(null);
    setRevelarResposta(false);
    try {
      const resp = await gerarDesafioPegadinhaIA();
      setDesafioIA(resp);
    } catch {
      setDesafioIA(null);
    } finally {
      setCarregandoDesafio(false);
    }
  }

  const diaAtualObj = PLANO_11_DIAS.find((d) => d.dia === diaSelecionado) || PLANO_11_DIAS[0];
  const progressoPercentual = Math.round((diasConcluidos.length / PLANO_11_DIAS.length) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Cabeçalho e Navegação Interna */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <span className="badge badge-peso2" style={{ marginBottom: 6 }}>
              RETA FINAL FATEC • TECNOLOGIA EM SOLDAGEM
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>
              Plano Intensivo 11 Dias & Radar Anti-Pegadinhas
            </h2>
          </div>

          <div style={{ minWidth: 200 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Progresso do Sprint</span>
              <strong style={{ color: 'var(--accent-arc-hover)' }}>
                {diasConcluidos.length}/11 dias ({progressoPercentual}%)
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressoPercentual}%` }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`btn ${subAba === 'sprint' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setSubAba('sprint')}
          >
            <IconCalc size={18} />
            <span>Trilha 11 Dias (Aulas Essenciais)</span>
          </button>

          <button
            type="button"
            className={`btn ${subAba === 'radar' ? 'btn-weld' : 'btn-ghost'}`}
            onClick={() => setSubAba('radar')}
          >
            <IconTarget size={18} />
            <span>Radar de Pegadinhas + Desafio IA</span>
          </button>

          <button
            type="button"
            className={`btn ${subAba === 'rotina' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setSubAba('rotina')}
          >
            <IconBrain size={18} />
            <span>Aprender Usando a Rotina</span>
          </button>
        </div>
      </div>

      {/* SUB-ABA 1: SPRINT 11 DIAS */}
      {subAba === 'sprint' && (
        <div className="grid-2col">
          {/* Lista dos 11 dias */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Cronograma Cirúrgico (11 Dias)</h3>
            {PLANO_11_DIAS.map((item) => {
              const concluido = diasConcluidos.includes(item.dia);
              const ativo = item.dia === diaSelecionado;

              return (
                <button
                  key={item.dia}
                  type="button"
                  onClick={() => setDiaSelecionado(item.dia)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${ativo ? 'var(--accent-arc)' : 'var(--border-subtle)'}`,
                    background: ativo ? 'var(--accent-arc-glow)' : 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        fontFamily: 'var(--font-mono)',
                        background: concluido ? 'var(--success)' : ativo ? 'var(--accent-arc)' : 'var(--bg-subtle)',
                        color: concluido || ativo ? '#fff' : 'var(--text-secondary)',
                        flexShrink: 0
                      }}
                    >
                      {concluido ? 'OK' : `D${item.dia}`}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.titulo}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        {item.foco}
                      </div>
                    </div>
                  </div>

                  {item.peso === 2 && (
                    <span className="badge badge-peso2" style={{ fontSize: '0.68rem' }}>
                      PESO 2
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Conteúdo da Micro-Aula do Dia */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span className="badge badge-arc">DIA {diaAtualObj.dia} DE 11</span>
              <button
                type="button"
                className={`btn ${diasConcluidos.includes(diaAtualObj.dia) ? 'btn-ghost' : 'btn-primary'}`}
                style={{ padding: '6px 14px', minHeight: 36, fontSize: '0.82rem' }}
                onClick={() => toggleDiaConcluido(diaAtualObj.dia)}
              >
                <IconCheck size={16} />
                <span>
                  {diasConcluidos.includes(diaAtualObj.dia)
                    ? 'Dia Concluído (Desmarcar)'
                    : 'Marcar Dia como Concluído'}
                </span>
              </button>
            </div>

            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 4 }}>
                {diaAtualObj.titulo}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                {diaAtualObj.objetivo}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong style={{ color: 'var(--accent-arc-hover)', fontSize: '0.92rem' }}>
                1. Base Essencial (Sem pular etapas)
              </strong>
              <ul style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.92rem' }}>
                {diaAtualObj.baseEssencial.map((ponto, idx) => (
                  <li key={idx}>{ponto}</li>
                ))}
              </ul>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-accent)'
              }}
            >
              <strong style={{ display: 'block', marginBottom: 8, color: 'var(--accent-arc-hover)', fontSize: '0.9rem' }}>
                2. Fórmulas e Regras de Bolso
              </strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}>
                {diaAtualObj.formulasChave.map((f, i) => (
                  <div key={i}>• {f}</div>
                ))}
              </div>
            </div>

            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-weld-glow)',
                borderLeft: '3px solid var(--accent-weld)'
              }}
            >
              <strong style={{ display: 'block', marginBottom: 4, color: 'var(--accent-weld-hover)', fontSize: '0.88rem' }}>
                3. Aplicação Prática (Soldagem e Mecânica)
              </strong>
              <p style={{ fontSize: '0.9rem' }}>{diaAtualObj.exemploSoldagem}</p>
            </div>

            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <strong>Ponto de Atenção na Prova:</strong> {diaAtualObj.dicaProva}
            </div>
          </div>
        </div>
      )}

      {/* SUB-ABA 2: RADAR DE PEGADINHAS + DESAFIO IA */}
      {subAba === 'radar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: '1.1rem' }}>As 5 Maiores Pegadinhas da Fundação FAT (Fatec)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              A prova da Fatec raramente exige fórmulas obscuras; ela elimina candidatos nos detalhes de leitura e conversão. Passe por este checklist em toda questão:
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
              {PEGADINHAS_BANCAS.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8
                  }}
                >
                  <strong style={{ color: 'var(--accent-weld-hover)', fontSize: '0.95rem' }}>
                    {item.titulo}
                  </strong>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    <strong>A Armadilha:</strong> {item.armadilha}
                  </p>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                    <strong>Como Neutralizar:</strong> {item.comoNeutralizar}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Gerador de Desafio Anti-Pegadinha com IA */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, borderColor: 'var(--border-weld)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <h3 style={{ fontSize: '1.08rem' }}>Simulador Anti-Pegadinha (Gerado por IA)</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Treine detectar armadilhas escondidas em problemas de rotina e oficina antes de marcar a resposta.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-weld"
                onClick={handleGerarDesafioPegadinha}
                disabled={carregandoDesafio}
              >
                <IconBrain size={18} />
                <span>{carregandoDesafio ? 'Criando armadilha...' : 'Gerar Novo Desafio Anti-Pegadinha'}</span>
              </button>
            </div>

            {desafioIA && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 6 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-arc">{desafioIA.cenarioRotina}</span>
                  <span className="badge badge-peso2">{desafioIA.disciplina} • PESO 2</span>
                </div>

                <p style={{ fontSize: '0.98rem', lineHeight: 1.65, fontWeight: 500 }}>
                  {desafioIA.enunciado}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(Object.entries(desafioIA.alternativas) as [LetraAlternativa, string][]).map(
                    ([letra, texto]) => {
                      let statusClass = '';
                      if (revelarResposta) {
                        if (letra === desafioIA.gabarito) statusClass = 'correct';
                        else if (letra === alternativaEscolhida) statusClass = 'wrong';
                      } else if (alternativaEscolhida === letra) {
                        statusClass = 'selected';
                      }

                      return (
                        <button
                          key={letra}
                          type="button"
                          className={`option-btn ${statusClass}`}
                          disabled={revelarResposta}
                          onClick={() => setAlternativaEscolhida(letra)}
                        >
                          <span className="option-letter">{letra}</span>
                          <span style={{ flex: 1, paddingTop: 3 }}>{texto}</span>
                          {revelarResposta && letra === desafioIA.gabarito && <IconCheck size={18} />}
                          {revelarResposta &&
                            letra === alternativaEscolhida &&
                            letra !== desafioIA.gabarito && <IconX size={18} />}
                        </button>
                      );
                    }
                  )}
                </div>

                {!revelarResposta ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!alternativaEscolhida}
                    onClick={() => setRevelarResposta(true)}
                  >
                    Conferir se Caí na Pegadinha
                  </button>
                ) : (
                  <div
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-accent)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10
                    }}
                  >
                    <div style={{ color: 'var(--accent-weld-hover)', fontWeight: 700 }}>
                      Onde estava a pegadinha: {desafioIA.ondeEstaAPegadinha}
                    </div>
                    <MarkdownRenderer content={desafioIA.resolucaoPassoAPasso} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-ABA 3: LABORATÓRIO DE ROTINA */}
      {subAba === 'rotina' && (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: '1.1rem' }}>Usando sua Rotina Diária como Treino para a Fatec</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Em 11 dias, cada momento fora da mesa de estudos pode virar revisão ativa de 3 minutos sem cansar a mente:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {LABORATORIO_ROTINA.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--accent-arc-hover)' }}>
                    {item.momento}
                  </strong>
                  <span className="badge badge-neutral">{item.materia}</span>
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>{item.pratica}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}