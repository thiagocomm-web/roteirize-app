import OpenAI from 'openai';
import { AIItinerary, TravelFormData, Destination } from './types';

export async function generateItinerary(
  formData: TravelFormData,
  destination: Destination
): Promise<AIItinerary> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  
  if (!apiKey) {
    // Retorna itinerário mockado se não houver API key
    return generateMockItinerary(formData, destination);
  }
  
  try {
    const openai = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true
    });
    
    const prompt = `Crie um roteiro detalhado de viagem para ${destination.nome}, ${destination.estado}.

Informações da viagem:
- Origem: ${formData.origem}
- Destino: ${destination.nome}
- Duração: ${formData.numeroDias} dias
- Perfil: ${formData.perfilConforto}
- Modal de transporte: ${formData.modal}

Atrativos principais: ${destination.atrativos.join(', ')}

Crie um roteiro dia a dia com:
1. Atividades específicas para cada dia
2. Lugares para visitar
3. Dicas práticas
4. Melhor época para visitar
5. Observações importantes

Retorne em formato JSON com esta estrutura:
{
  "rotaDiaria": [
    {
      "dia": 1,
      "atividades": ["atividade1", "atividade2"],
      "lugares": ["lugar1", "lugar2"],
      "dicas": ["dica1", "dica2"]
    }
  ],
  "dicasGerais": ["dica1", "dica2"],
  "melhorEpoca": "descrição",
  "observacoes": ["obs1", "obs2"]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'Você é um especialista em turismo brasileiro. Crie roteiros detalhados e práticos. Responda APENAS com JSON válido, sem markdown ou texto adicional.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('Resposta vazia da API');
    }
    
    const itinerary = JSON.parse(content) as AIItinerary;
    return itinerary;
    
  } catch (error) {
    console.error('Erro ao gerar roteiro com IA:', error);
    return generateMockItinerary(formData, destination);
  }
}

function generateMockItinerary(
  formData: TravelFormData,
  destination: Destination
): AIItinerary {
  const dias = formData.numeroDias;
  const rotaDiaria = [];
  
  for (let i = 1; i <= dias; i++) {
    const atrativos = destination.atrativos.slice(
      ((i - 1) * 2) % destination.atrativos.length,
      ((i - 1) * 2 + 2) % destination.atrativos.length + 1
    );
    
    rotaDiaria.push({
      dia: i,
      atividades: [
        `Visitar ${atrativos[0] || destination.atrativos[0]}`,
        `Explorar ${atrativos[1] || destination.atrativos[1]}`,
        'Experimentar culinária local'
      ],
      lugares: atrativos.length > 0 ? atrativos : [destination.atrativos[0], destination.atrativos[1]],
      dicas: destination.dicasLocais.slice(0, 2)
    });
  }
  
  return {
    rotaDiaria,
    dicasGerais: destination.dicasLocais,
    melhorEpoca: 'Durante todo o ano, mas evite períodos de alta temporada para melhores preços',
    observacoes: [
      'Reserve atrações com antecedência',
      'Leve documentos originais',
      'Contrate seguro viagem',
      'Verifique a previsão do tempo antes de sair'
    ]
  };
}
