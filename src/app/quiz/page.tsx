'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  MapPin, 
  Car as CarIcon, 
  Bike, 
  Plane,
  Users,
  Hotel,
  UtensilsCrossed,
  Ticket,
  Luggage,
  Shield,
  Target,
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
  Briefcase,
  PartyPopper,
  Palmtree,
  Bus,
  AlertCircle,
  Clock
} from 'lucide-react';

// Tipos para o Quiz com 10 perguntas
interface QuizData {
  // 1. Destino e Mood
  origem: string;
  destino: string;
  mood: 'lazer' | 'aventura' | 'trabalho' | 'evento' | null;
  
  // 2. Modal de Transporte
  modal: 'carro' | 'moto' | 'aviao-aluguel' | 'aviao-app' | null;
  
  // 3. Consumo (Condicional)
  consumoVeiculo?: number;
  tipoCombustivel?: 'gasolina' | 'alcool' | 'diesel' | 'eletrico';
  
  // 4. Tripulação
  tripulacao: 'solo' | 'casal' | 'familia' | 'grupo' | null;
  numeroPessoas: number;
  
  // 5. Padrão de Pouso
  hospedagem: 'camping' | 'airbnb' | 'hotel' | 'resort' | null;
  
  // 6. Cultura Gastronômica
  alimentacao: 'cozinho' | 'populares' | 'turisticos' | 'experiencias' | null;
  
  // 7. Ritmo de Experiências
  atracoes: 'nenhuma' | 'uma-dia' | 'roteiro-completo' | null;
  
  // 8. Volume de Carga
  bagagem: 'mochila' | 'bordo' | 'despachada' | null;
  
  // 9. Margem de Segurança
  seguranca: 'sorte' | 'prevenido' | 'total' | null;
  
  // 10. Foco do Roteiro
  foco: 'economia' | 'experiencia' | null;
  
  // Dados calculados
  dias: number;
}

const TOTAL_STEPS = 10;

export default function QuizPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [quizData, setQuizData] = useState<QuizData>({
    origem: '',
    destino: '',
    mood: null,
    modal: null,
    tripulacao: null,
    numeroPessoas: 1,
    hospedagem: null,
    alimentacao: null,
    atracoes: null,
    bagagem: null,
    seguranca: null,
    foco: null,
    dias: 3
  });

  const updateQuizData = (data: Partial<QuizData>) => {
    setQuizData(prev => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Processar com OpenAI e finalizar
      processQuizWithAI();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return quizData.origem && quizData.destino && quizData.mood !== null;
      case 2:
        return quizData.modal !== null;
      case 3:
        // Se carro ou moto, precisa de consumo e combustível
        if (quizData.modal === 'carro' || quizData.modal === 'moto') {
          return quizData.consumoVeiculo !== undefined && quizData.tipoCombustivel !== undefined;
        }
        return true; // Avião não precisa
      case 4:
        return quizData.tripulacao !== null;
      case 5:
        return quizData.hospedagem !== null;
      case 6:
        return quizData.alimentacao !== null;
      case 7:
        return quizData.atracoes !== null;
      case 8:
        return quizData.bagagem !== null;
      case 9:
        return quizData.seguranca !== null;
      case 10:
        return quizData.foco !== null;
      default:
        return false;
    }
  };

  const processQuizWithAI = async () => {
    setIsProcessing(true);
    setProcessingStatus('Iniciando análise...');
    
    try {
      setProcessingStatus('Enviando dados para a IA...');

      // Enviar dados para OpenAI para análise
      const response = await fetch('/api/analyze-trip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quizData),
      });

      // Verificar se a resposta é JSON antes de tentar fazer parse
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        
        // Detectar se é uma página de erro HTML
        if (textResponse.includes('<!DOCTYPE') || textResponse.includes('<html')) {
          throw new Error('API_NOT_FOUND');
        }
        
        throw new Error('A API retornou um formato inválido. Verifique a configuração da API Key.');
      }

      if (!response.ok) {
        const errorData = await response.json();
        
        // Tratamento especial para rate limit
        if (response.status === 429) {
          const retryAfter = errorData.retryAfter || 60;
          throw new Error(`RATE_LIMIT:${retryAfter}:${errorData.details || 'Limite de requisições atingido. Aguarde e tente novamente.'}`);
        }
        
        throw new Error(errorData.details || errorData.error || 'Erro ao processar roteiro');
      }

      setProcessingStatus('Processando análise da IA...');
      const result = await response.json();

      // Validar resultado antes de salvar
      if (!result.custos || !result.roteiro) {
        throw new Error('Resultado incompleto da análise. Tente novamente.');
      }
      
      setProcessingStatus('Salvando roteiro...');
      // Salvar resultado e redirecionar para dashboard
      localStorage.setItem('tripAnalysis', JSON.stringify(result));
      
      setProcessingStatus('Redirecionando...');
      router.push('/dashboard');
    } catch (error: any) {
      // Verificar se é erro de rate limit (comportamento esperado, não é erro crítico)
      if (error?.message?.startsWith('RATE_LIMIT:')) {
        const [, retryAfter, details] = error.message.split(':');
        const seconds = parseInt(retryAfter) || 60;
        
        // Não logar como erro - é comportamento esperado da API
        alert(`⏳ Limite de Requisições Atingido\n\n${details}\n\n⏰ Por favor, aguarde ${seconds} segundos e tente novamente.\n\nDica: A OpenAI tem limites de uso. Se o problema persistir, aguarde alguns minutos antes de tentar novamente.`);
        setIsProcessing(false);
        setProcessingStatus('');
        return;
      }
      
      // Verificar se é erro de API não encontrada
      if (error?.message === 'API_NOT_FOUND') {
        alert(`❌ Erro de Configuração\n\nA rota da API não foi encontrada. Isso pode acontecer se:\n\n1. O servidor Next.js precisa ser reiniciado\n2. Há um problema com a estrutura de pastas da API\n\nPor favor, tente:\n- Reiniciar o servidor (Ctrl+C e npm run dev)\n- Verificar se o arquivo src/app/api/analyze-trip/route.ts existe\n\nSe o problema persistir, entre em contato com o suporte.`);
        setIsProcessing(false);
        setProcessingStatus('');
        return;
      }
      
      // Apenas para erros reais (não rate limit ou API não encontrada)
      console.error('Erro ao processar roteiro:', error?.message || 'Erro desconhecido');
      
      // Mensagem de erro mais amigável e específica
      let errorMessage = 'Erro desconhecido ao processar seu roteiro';
      
      if (error?.message) {
        errorMessage = error.message;
      }
      
      if (error?.message?.includes('API Key') || error?.message?.includes('API key')) {
        errorMessage = 'Erro de configuração da API OpenAI. Verifique se a chave está correta.';
      } else if (error?.message?.includes('formato inválido')) {
        errorMessage = 'A API retornou um formato inválido. Verifique a configuração.';
      } else if (error?.message?.includes('Failed to fetch')) {
        errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
      }
      
      alert(`❌ Ops! ${errorMessage}\n\nDetalhes técnicos: ${error?.message || 'Nenhum detalhe disponível'}\n\nPor favor, tente novamente. Se o problema persistir, entre em contato com o suporte.`);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  // Tela de processamento
  if (isProcessing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center max-w-2xl px-6">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] rounded-full mb-6 animate-pulse">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-[#001F3F] mb-4">
            A IA do Roteirize está trabalhando...
          </h2>
          
          {/* Status atual */}
          {processingStatus && (
            <div className="mb-6 flex items-center justify-center gap-2 text-[#FF6B35] font-semibold">
              <Clock className="w-5 h-5 animate-spin" />
              <span>{processingStatus}</span>
            </div>
          )}
          
          <div className="space-y-2 text-gray-600">
            <p className="animate-pulse">Analisando 1.000+ preços de combustíveis...</p>
            <p className="animate-pulse delay-100">Calculando o impacto da sazonalidade em {quizData.destino}...</p>
            <p className="animate-pulse delay-200">Ajustando o orçamento para sua vibe de viagem...</p>
          </div>
          
          {/* Aviso sobre rate limit */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-left">
                <p className="font-semibold text-blue-900 mb-1">Processamento Inteligente</p>
                <p>Estamos usando IA avançada para criar seu roteiro personalizado. Em caso de alta demanda, o sistema tentará automaticamente até 3 vezes antes de solicitar que você aguarde.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header com Progresso */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-2 rounded-xl">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-[#001F3F]">ROTEIRIZE</h1>
            </div>
            <div className="text-sm font-semibold text-gray-600">
              Passo {currentStep} de {TOTAL_STEPS}
            </div>
          </div>
          
          {/* Barra de Progresso */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Conteúdo do Quiz */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          
          {/* PERGUNTA 1: Destino e Mood */}
          {currentStep === 1 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] rounded-full mb-4">
                  <MapPin className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Para onde vamos e qual o espírito dessa jornada?
                </h2>
                <p className="text-gray-600 text-lg">
                  Defina seu destino e o propósito da viagem
                </p>
              </div>

              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Cidade de Origem
                    </label>
                    <input
                      type="text"
                      value={quizData.origem}
                      onChange={(e) => updateQuizData({ origem: e.target.value })}
                      placeholder="Ex: São Paulo, SP"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Destino
                    </label>
                    <input
                      type="text"
                      value={quizData.destino}
                      onChange={(e) => updateQuizData({ destino: e.target.value })}
                      placeholder="Ex: Rio de Janeiro, RJ"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#001F3F] mb-4">
                    Espírito da Jornada
                  </label>
                  <div className="grid md:grid-cols-4 gap-4">
                    {[
                      { value: 'lazer', label: 'Lazer', icon: Palmtree, color: 'blue' },
                      { value: 'aventura', label: 'Aventura', icon: Sparkles, color: 'green' },
                      { value: 'trabalho', label: 'Trabalho', icon: Briefcase, color: 'purple' },
                      { value: 'evento', label: 'Evento', icon: PartyPopper, color: 'pink' }
                    ].map((mood) => (
                      <button
                        key={mood.value}
                        onClick={() => updateQuizData({ mood: mood.value as any })}
                        className={`relative p-6 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                          quizData.mood === mood.value
                            ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 mx-auto ${
                          quizData.mood === mood.value 
                            ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                            : `bg-${mood.color}-100`
                        }`}>
                          <mood.icon className={`w-6 h-6 ${quizData.mood === mood.value ? 'text-white' : `text-${mood.color}-600`}`} />
                        </div>
                        <h3 className="text-sm font-bold text-[#001F3F] text-center">{mood.label}</h3>
                        {quizData.mood === mood.value && (
                          <div className="absolute top-2 right-2">
                            <div className="bg-[#FF6B35] rounded-full p-1">
                              <Check className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PERGUNTA 2: Modal de Transporte */}
          {currentStep === 2 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mb-4">
                  <CarIcon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Como você pretende desbravar o caminho?
                </h2>
                <p className="text-gray-600 text-lg">
                  Escolha seu meio de transporte
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { value: 'carro', label: 'Carro Próprio', icon: CarIcon, desc: 'Conforto e flexibilidade' },
                  { value: 'moto', label: 'Moto', icon: Bike, desc: 'Liberdade na estrada' },
                  { value: 'aviao-aluguel', label: 'Avião + Aluguel', icon: Plane, desc: 'Rapidez com mobilidade' },
                  { value: 'aviao-app', label: 'Avião + App/Bus', icon: Bus, desc: 'Rapidez econômica' }
                ].map((modal) => (
                  <button
                    key={modal.value}
                    onClick={() => updateQuizData({ modal: modal.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.modal === modal.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.modal === modal.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-blue-100'
                    }`}>
                      <modal.icon className={`w-8 h-8 ${quizData.modal === modal.value ? 'text-white' : 'text-blue-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{modal.label}</h3>
                    <p className="text-gray-600 text-sm text-center">{modal.desc}</p>
                    {quizData.modal === modal.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 3: Consumo (Condicional) */}
          {currentStep === 3 && (quizData.modal === 'carro' || quizData.modal === 'moto') && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mb-4">
                  <CarIcon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Qual a média de consumo do seu veículo?
                </h2>
                <p className="text-gray-600 text-lg">
                  Informe o consumo (km/l) e o tipo de combustível
                </p>
              </div>

              <div className="space-y-8">
                <div>
                  <label className="block text-sm font-semibold text-[#001F3F] mb-4">
                    Consumo do Veículo (km/l)
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="25"
                    step="0.5"
                    value={quizData.consumoVeiculo || 12}
                    onChange={(e) => updateQuizData({ consumoVeiculo: parseFloat(e.target.value) })}
                    className="w-full h-4 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FF6B35]"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-3">
                    <span>5 km/l</span>
                    <span className="font-bold text-[#FF6B35] text-2xl">{quizData.consumoVeiculo || 12} km/l</span>
                    <span>25 km/l</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#001F3F] mb-4">
                    Tipo de Combustível
                  </label>
                  <div className="grid md:grid-cols-4 gap-4">
                    {[
                      { value: 'gasolina', label: 'Gasolina' },
                      { value: 'alcool', label: 'Álcool' },
                      { value: 'diesel', label: 'Diesel' },
                      { value: 'eletrico', label: 'Elétrico' }
                    ].map((combustivel) => (
                      <button
                        key={combustivel.value}
                        onClick={() => updateQuizData({ tipoCombustivel: combustivel.value as any })}
                        className={`p-4 rounded-xl border-2 transition-all hover:scale-105 ${
                          quizData.tipoCombustivel === combustivel.value
                            ? 'border-[#FF6B35] bg-orange-50 font-bold'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {combustivel.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Se avião, pular para próxima pergunta */}
          {currentStep === 3 && (quizData.modal === 'aviao-aluguel' || quizData.modal === 'aviao-app') && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
                  <Plane className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-[#001F3F] mb-3">
                  Modo Avião Selecionado
                </h2>
                <p className="text-gray-600">
                  Vamos calcular os custos de passagem e transporte local
                </p>
                <button
                  onClick={nextStep}
                  className="mt-6 px-8 py-4 text-white bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl font-bold text-lg hover:shadow-2xl transition-all"
                >
                  Continuar
                </button>
              </div>
            </div>
          )}

          {/* PERGUNTA 4: Tripulação */}
          {currentStep === 4 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mb-4">
                  <Users className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Quem divide essa história com você?
                </h2>
                <p className="text-gray-600 text-lg">
                  Defina o tipo de grupo e número de pessoas
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {[
                  { value: 'solo', label: 'Solo', pessoas: 1, icon: Users },
                  { value: 'casal', label: 'Casal', pessoas: 2, icon: Users },
                  { value: 'familia', label: 'Família', pessoas: 4, icon: Users },
                  { value: 'grupo', label: 'Grupo de Amigos', pessoas: 6, icon: Users }
                ].map((trip) => (
                  <button
                    key={trip.value}
                    onClick={() => updateQuizData({ tripulacao: trip.value as any, numeroPessoas: trip.pessoas })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.tripulacao === trip.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.tripulacao === trip.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-purple-100'
                    }`}>
                      <trip.icon className={`w-8 h-8 ${quizData.tripulacao === trip.value ? 'text-white' : 'text-purple-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{trip.label}</h3>
                    <p className="text-gray-600 text-sm text-center">{trip.pessoas} pessoa(s)</p>
                    {quizData.tripulacao === trip.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {quizData.tripulacao && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <label className="block text-sm font-semibold text-[#001F3F] mb-3">
                    Ajustar número de pessoas
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={quizData.numeroPessoas}
                    onChange={(e) => updateQuizData({ numeroPessoas: parseInt(e.target.value) || 1 })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                  />
                </div>
              )}
            </div>
          )}

          {/* PERGUNTA 5: Padrão de Pouso */}
          {currentStep === 5 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full mb-4">
                  <Hotel className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Onde você recarrega as energias à noite?
                </h2>
                <p className="text-gray-600 text-lg">
                  Escolha seu padrão de hospedagem
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { value: 'camping', label: 'Camping/Hostel', desc: 'Econômico e social', preco: 'R$ 30-80/noite' },
                  { value: 'airbnb', label: 'Airbnb Prático', desc: 'Conforto e privacidade', preco: 'R$ 100-200/noite' },
                  { value: 'hotel', label: 'Hotel Conforto', desc: 'Serviços e comodidade', preco: 'R$ 200-400/noite' },
                  { value: 'resort', label: 'Resort/Luxo', desc: 'Experiência premium', preco: 'R$ 500+/noite' }
                ].map((hosp) => (
                  <button
                    key={hosp.value}
                    onClick={() => updateQuizData({ hospedagem: hosp.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.hospedagem === hosp.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.hospedagem === hosp.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-blue-100'
                    }`}>
                      <Hotel className={`w-8 h-8 ${quizData.hospedagem === hosp.value ? 'text-white' : 'text-blue-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{hosp.label}</h3>
                    <p className="text-gray-600 text-sm text-center mb-2">{hosp.desc}</p>
                    <p className="text-[#FF6B35] text-xs font-semibold text-center">{hosp.preco}</p>
                    {quizData.hospedagem === hosp.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 6: Cultura Gastronômica */}
          {currentStep === 6 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full mb-4">
                  <UtensilsCrossed className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Como você gosta de se alimentar em viagem?
                </h2>
                <p className="text-gray-600 text-lg">
                  Defina seu estilo gastronômico
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { value: 'cozinho', label: 'Cozinho no local', desc: 'Máxima economia', preco: 'R$ 20-40/dia' },
                  { value: 'populares', label: 'Restaurantes Populares', desc: 'Comida local autêntica', preco: 'R$ 50-80/dia' },
                  { value: 'turisticos', label: 'Turísticos de Qualidade', desc: 'Conforto e variedade', preco: 'R$ 100-150/dia' },
                  { value: 'experiencias', label: 'Experiências Gastronômicas', desc: 'Alta gastronomia', preco: 'R$ 200+/dia' }
                ].map((alim) => (
                  <button
                    key={alim.value}
                    onClick={() => updateQuizData({ alimentacao: alim.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.alimentacao === alim.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.alimentacao === alim.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-pink-100'
                    }`}>
                      <UtensilsCrossed className={`w-8 h-8 ${quizData.alimentacao === alim.value ? 'text-white' : 'text-pink-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{alim.label}</h3>
                    <p className="text-gray-600 text-sm text-center mb-2">{alim.desc}</p>
                    <p className="text-[#FF6B35] text-xs font-semibold text-center">{alim.preco}</p>
                    {quizData.alimentacao === alim.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 7: Ritmo de Experiências */}
          {currentStep === 7 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-teal-500 rounded-full mb-4">
                  <Ticket className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Quantas atrações pagas você pretende visitar por dia?
                </h2>
                <p className="text-gray-600 text-lg">
                  Defina o ritmo das suas experiências
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { value: 'nenhuma', label: 'Nenhuma', desc: 'Foco em atrações gratuitas', icon: '🆓' },
                  { value: 'uma-dia', label: 'Uma por dia', desc: 'Ritmo equilibrado', icon: '🎫' },
                  { value: 'roteiro-completo', label: 'Roteiro Completo', desc: 'Máximo de experiências', icon: '🎢' }
                ].map((atr) => (
                  <button
                    key={atr.value}
                    onClick={() => updateQuizData({ atracoes: atr.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.atracoes === atr.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="text-5xl mb-4 text-center">{atr.icon}</div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{atr.label}</h3>
                    <p className="text-gray-600 text-sm text-center">{atr.desc}</p>
                    {quizData.atracoes === atr.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 8: Volume de Carga */}
          {currentStep === 8 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full mb-4">
                  <Luggage className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Qual o seu volume de bagagem?
                </h2>
                <p className="text-gray-600 text-lg">
                  Isso afeta custos de transporte
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { value: 'mochila', label: 'Só mochila', desc: 'Leve e prático', taxa: 'Sem taxa' },
                  { value: 'bordo', label: 'Mala de bordo', desc: 'Conforto básico', taxa: 'Sem taxa' },
                  { value: 'despachada', label: 'Mala despachada', desc: 'Equipamento extra', taxa: quizData.modal?.includes('aviao') ? 'R$ 80-150' : 'Sem taxa' }
                ].map((bag) => (
                  <button
                    key={bag.value}
                    onClick={() => updateQuizData({ bagagem: bag.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.bagagem === bag.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.bagagem === bag.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-orange-100'
                    }`}>
                      <Luggage className={`w-8 h-8 ${quizData.bagagem === bag.value ? 'text-white' : 'text-orange-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{bag.label}</h3>
                    <p className="text-gray-600 text-sm text-center mb-2">{bag.desc}</p>
                    <p className="text-[#FF6B35] text-xs font-semibold text-center">{bag.taxa}</p>
                    {quizData.bagagem === bag.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 9: Margem de Segurança */}
          {currentStep === 9 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-red-500 to-pink-500 rounded-full mb-4">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Qual seu nível de tolerância a imprevistos?
                </h2>
                <p className="text-gray-600 text-lg">
                  Adicione uma margem de segurança ao orçamento
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { value: 'sorte', label: 'Vou na sorte', desc: 'Sem margem extra', margem: '+0%' },
                  { value: 'prevenido', label: 'Prevenido', desc: 'Margem moderada', margem: '+10%' },
                  { value: 'total', label: 'Segurança Total', desc: 'Margem confortável', margem: '+20%' }
                ].map((seg) => (
                  <button
                    key={seg.value}
                    onClick={() => updateQuizData({ seguranca: seg.value as any })}
                    className={`relative p-8 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                      quizData.seguranca === seg.value
                        ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 mx-auto ${
                      quizData.seguranca === seg.value 
                        ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                        : 'bg-red-100'
                    }`}>
                      <Shield className={`w-8 h-8 ${quizData.seguranca === seg.value ? 'text-white' : 'text-red-600'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#001F3F] mb-2 text-center">{seg.label}</h3>
                    <p className="text-gray-600 text-sm text-center mb-2">{seg.desc}</p>
                    <p className="text-[#FF6B35] text-xl font-bold text-center">{seg.margem}</p>
                    {quizData.seguranca === seg.value && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-[#FF6B35] rounded-full p-1">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PERGUNTA 10: Foco do Roteiro */}
          {currentStep === 10 && (
            <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full mb-4">
                  <Target className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#001F3F] mb-3">
                  Ao final, você quer um plano para economizar ou um roteiro para aproveitar?
                </h2>
                <p className="text-gray-600 text-lg">
                  Defina o foco principal do seu roteiro
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <button
                  onClick={() => updateQuizData({ foco: 'economia' })}
                  className={`relative p-12 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                    quizData.foco === 'economia'
                      ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className={`w-20 h-20 rounded-xl flex items-center justify-center mb-6 mx-auto ${
                    quizData.foco === 'economia' 
                      ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                      : 'bg-green-100'
                  }`}>
                    <span className="text-4xl">💰</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#001F3F] mb-3 text-center">Foco em Economia</h3>
                  <p className="text-gray-600 text-center">
                    Maximize suas economias com alternativas mais baratas e dicas de como gastar menos
                  </p>
                  {quizData.foco === 'economia' && (
                    <div className="absolute top-4 right-4">
                      <div className="bg-[#FF6B35] rounded-full p-1">
                        <Check className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => updateQuizData({ foco: 'experiencia' })}
                  className={`relative p-12 rounded-2xl border-3 transition-all duration-300 hover:scale-105 ${
                    quizData.foco === 'experiencia'
                      ? 'border-[#FF6B35] bg-orange-50 shadow-xl'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className={`w-20 h-20 rounded-xl flex items-center justify-center mb-6 mx-auto ${
                    quizData.foco === 'experiencia' 
                      ? 'bg-gradient-to-br from-[#FF6B35] to-[#FF8C42]' 
                      : 'bg-purple-100'
                  }`}>
                    <span className="text-4xl">✨</span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#001F3F] mb-3 text-center">Foco em Experiência</h3>
                  <p className="text-gray-600 text-center">
                    Aproveite ao máximo com as melhores atrações, restaurantes e experiências únicas
                  </p>
                  {quizData.foco === 'experiencia' && (
                    <div className="absolute top-4 right-4">
                      <div className="bg-[#FF6B35] rounded-full p-1">
                        <Check className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Botões de Navegação */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2 px-6 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar
            </button>

            <button
              onClick={nextStep}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-8 py-4 text-white bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl font-bold text-lg hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentStep === TOTAL_STEPS ? 'Gerar Roteiro Inteligente' : 'Próximo'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
