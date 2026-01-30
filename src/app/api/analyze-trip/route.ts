import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Função auxiliar para retry com backoff exponencial
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Se for rate limit (429), aguardar e tentar novamente
      if (error?.status === 429 && i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i); // Backoff exponencial
        console.log(`⏳ Rate limit detectado. Aguardando ${delay}ms antes de tentar novamente (tentativa ${i + 1}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Para outros erros, não tentar novamente
      throw error;
    }
  }
  
  throw lastError;
}

export async function POST(request: NextRequest) {
  try {
    const quizData = await request.json();

    console.log('📥 Dados recebidos do quiz:', quizData);

    // Validação dos dados recebidos
    if (!quizData.origem || !quizData.destino) {
      console.error('❌ Validação falhou: origem ou destino ausentes');
      return NextResponse.json(
        { error: 'Origem e destino são obrigatórios' },
        { status: 400 }
      );
    }

    if (!quizData.mood || !quizData.modal) {
      console.error('❌ Validação falhou: mood ou modal ausentes');
      return NextResponse.json(
        { error: 'Todas as perguntas devem ser respondidas' },
        { status: 400 }
      );
    }

    // Verificar se a API Key está configurada
    if (!process.env.OPENAI_API_KEY) {
      console.error('❌ API Key da OpenAI não configurada');
      return NextResponse.json(
        { 
          error: 'Configuração ausente',
          details: 'A chave da API OpenAI não está configurada no servidor. Configure a variável OPENAI_API_KEY no arquivo .env.local'
        },
        { status: 500 }
      );
    }

    // Construir prompt detalhado para a OpenAI
    const prompt = `
Você é um especialista em planejamento de viagens. Analise os seguintes dados de uma viagem e forneça um roteiro detalhado e personalizado:

**DADOS DA VIAGEM:**
- Origem: ${quizData.origem}
- Destino: ${quizData.destino}
- Espírito da viagem: ${quizData.mood}
- Modal de transporte: ${quizData.modal}
${quizData.consumoVeiculo ? `- Consumo do veículo: ${quizData.consumoVeiculo} km/l` : ''}
${quizData.tipoCombustivel ? `- Tipo de combustível: ${quizData.tipoCombustivel}` : ''}
- Tripulação: ${quizData.tripulacao} (${quizData.numeroPessoas} pessoa(s))
- Hospedagem: ${quizData.hospedagem}
- Alimentação: ${quizData.alimentacao}
- Atrações: ${quizData.atracoes}
- Bagagem: ${quizData.bagagem}
- Margem de segurança: ${quizData.seguranca}
- Foco do roteiro: ${quizData.foco}

**TAREFA:**
Forneça uma análise completa em formato JSON com a seguinte estrutura:

{
  "resumo": "Resumo executivo da viagem em 2-3 frases",
  "custos": {
    "transporte": {
      "valor": 500,
      "detalhes": "Explicação do cálculo"
    },
    "hospedagem": {
      "valor": 600,
      "detalhes": "Explicação do cálculo",
      "sugestoes": ["sugestão 1", "sugestão 2"]
    },
    "alimentacao": {
      "valor": 400,
      "detalhes": "Explicação do cálculo",
      "sugestoes": ["sugestão 1", "sugestão 2"]
    },
    "atracoes": {
      "valor": 300,
      "detalhes": "Explicação do cálculo",
      "sugestoes": ["atração 1", "atração 2", "atração 3"]
    },
    "extras": {
      "valor": 200,
      "detalhes": "Taxas, bagagem, imprevistos"
    },
    "total": 2000,
    "totalComMargem": 2200
  },
  "roteiro": {
    "dia1": {
      "manha": "Atividade",
      "tarde": "Atividade",
      "noite": "Atividade"
    },
    "dia2": {
      "manha": "Atividade",
      "tarde": "Atividade",
      "noite": "Atividade"
    },
    "dia3": {
      "manha": "Atividade",
      "tarde": "Atividade",
      "noite": "Atividade"
    }
  },
  "dicas": [
    "Dica importante 1",
    "Dica importante 2",
    "Dica importante 3",
    "Dica importante 4",
    "Dica importante 5"
  ],
  "economia": {
    "titulo": "Como economizar nesta viagem",
    "dicas": [
      "Dica de economia 1",
      "Dica de economia 2",
      "Dica de economia 3"
    ]
  },
  "experiencias": {
    "titulo": "Experiências imperdíveis",
    "lista": [
      "Experiência 1",
      "Experiência 2",
      "Experiência 3"
    ]
  },
  "comparacaoModais": {
    "carro": {
      "custo": 500,
      "vantagens": ["vantagem 1", "vantagem 2"],
      "desvantagens": ["desvantagem 1"]
    },
    "moto": {
      "custo": 300,
      "vantagens": ["vantagem 1", "vantagem 2"],
      "desvantagens": ["desvantagem 1"]
    },
    "aviao": {
      "custo": 800,
      "vantagens": ["vantagem 1", "vantagem 2"],
      "desvantagens": ["desvantagem 1"]
    }
  },
  "insights": [
    "Insight personalizado 1 baseado nas escolhas",
    "Insight personalizado 2 baseado nas escolhas",
    "Insight personalizado 3 baseado nas escolhas"
  ]
}

**IMPORTANTE:**
- Use valores realistas baseados em preços médios brasileiros de 2024
- Considere a distância entre ${quizData.origem} e ${quizData.destino}
- Ajuste os custos baseado no número de pessoas (${quizData.numeroPessoas})
- Aplique a margem de segurança correta: ${quizData.seguranca === 'sorte' ? '0%' : quizData.seguranca === 'prevenido' ? '10%' : '20%'}
- Foque em ${quizData.foco === 'economia' ? 'economia e dicas para gastar menos' : 'experiências únicas e aproveitamento máximo'}
- Seja específico sobre ${quizData.destino} - mencione lugares reais e conhecidos
- Forneça apenas o JSON válido, sem texto adicional antes ou depois
`;

    console.log('🤖 Enviando requisição para OpenAI com retry automático...');

    // Chamar OpenAI API com retry automático
    const completion = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em planejamento de viagens no Brasil. Forneça análises detalhadas, precisas e personalizadas em formato JSON válido. Retorne APENAS o JSON, sem texto adicional.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 4000,
      });
    }, 3, 2000); // 3 tentativas, começando com 2 segundos de delay

    console.log('✅ Resposta recebida da OpenAI');

    // Verificar se a resposta existe
    const messageContent = completion.choices[0]?.message?.content;
    
    if (!messageContent) {
      console.error('❌ Resposta vazia da OpenAI');
      return NextResponse.json(
        { 
          error: 'Resposta vazia da OpenAI',
          details: 'A API não retornou conteúdo'
        },
        { status: 500 }
      );
    }

    console.log('📄 Conteúdo da resposta (primeiros 200 chars):', messageContent.substring(0, 200) + '...');

    // Parse do JSON com tratamento de erro
    let analysis;
    try {
      analysis = JSON.parse(messageContent);
      console.log('✅ JSON parseado com sucesso');
    } catch (parseError: any) {
      console.error('❌ Erro ao fazer parse do JSON:', parseError);
      console.error('Conteúdo recebido:', messageContent);
      return NextResponse.json(
        { 
          error: 'Formato de resposta inválido da OpenAI',
          details: `Erro ao processar JSON: ${parseError.message}`
        },
        { status: 500 }
      );
    }

    // Validar estrutura mínima do JSON
    if (!analysis.custos || !analysis.roteiro) {
      console.error('❌ Estrutura JSON inválida:', analysis);
      return NextResponse.json(
        { 
          error: 'Estrutura de resposta incompleta',
          details: 'A resposta da IA não contém os campos obrigatórios (custos, roteiro)'
        },
        { status: 500 }
      );
    }

    // Adicionar dados originais do quiz
    const result = {
      ...analysis,
      quizData,
      timestamp: new Date().toISOString(),
    };

    console.log('✅ Processamento concluído com sucesso');

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('❌ Erro detalhado ao processar com OpenAI:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response?.data,
      status: error?.status,
      type: error?.type
    });
    
    // Mensagens de erro mais específicas
    let errorMessage = 'Erro ao processar roteiro. Tente novamente.';
    let errorDetails = error?.message || 'Erro desconhecido';
    let statusCode = 500;

    // Verificar tipo de erro
    if (error?.message?.includes('API key') || error?.status === 401) {
      errorMessage = 'Erro de configuração da API OpenAI';
      errorDetails = 'Chave da API OpenAI inválida ou ausente. Verifique a variável OPENAI_API_KEY';
      statusCode = 401;
    } else if (error?.message?.includes('rate limit') || error?.status === 429) {
      errorMessage = 'Limite de requisições atingido';
      errorDetails = 'O limite de requisições da OpenAI foi excedido mesmo após tentativas automáticas. Por favor, aguarde 1-2 minutos e tente novamente.';
      statusCode = 429;
    } else if (error?.message?.includes('timeout')) {
      errorMessage = 'Tempo de resposta excedido';
      errorDetails = 'Timeout na requisição. Tente novamente';
      statusCode = 504;
    } else if (error?.message?.includes('parse')) {
      errorMessage = 'Erro ao processar resposta da IA';
      errorDetails = 'Falha no parsing do JSON retornado pela OpenAI';
    } else if (error?.code === 'ENOTFOUND' || error?.code === 'ECONNREFUSED') {
      errorMessage = 'Erro de conexão com a API OpenAI';
      errorDetails = 'Não foi possível conectar à API. Verifique sua conexão com a internet';
      statusCode = 503;
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: errorDetails,
        timestamp: new Date().toISOString(),
        retryAfter: statusCode === 429 ? 60 : undefined // Sugerir retry após 60 segundos
      },
      { status: statusCode }
    );
  }
}
