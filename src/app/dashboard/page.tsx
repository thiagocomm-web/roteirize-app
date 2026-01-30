'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  MapPin, 
  Download,
  TrendingDown,
  Sparkles,
  DollarSign,
  Car,
  Hotel,
  UtensilsCrossed,
  Ticket,
  ArrowLeft,
  Loader2,
  Lock,
  User
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tripAnalysis, setTripAnalysis] = useState<any>(null);
  const [processingMessages] = useState([
    'Analisando 1.000+ preços de combustíveis...',
    'Calculando o impacto da sazonalidade no destino...',
    'Ajustando o orçamento para a tua vibe de viagem...',
    'Otimizando rotas e paragens estratégicas...',
    'Finalizando o teu roteiro personalizado...'
  ]);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    // Carregar análise do localStorage
    const savedAnalysis = localStorage.getItem('tripAnalysis');
    if (savedAnalysis) {
      const analysis = JSON.parse(savedAnalysis);
      setTripAnalysis(analysis);
    }

    // Simulação de processamento
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        if (prev < processingMessages.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => setLoading(false), 1000);
          return prev;
        }
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#001F3F] via-[#003366] to-[#001F3F] flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="mb-8 animate-pulse">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] rounded-full shadow-2xl">
              <Sparkles className="w-12 h-12 text-white animate-spin" />
            </div>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            A IA do Roteirize está a trabalhar...
          </h2>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Loader2 className="w-6 h-6 text-[#FF6B35] animate-spin" />
              <p className="text-xl text-white font-semibold">
                {processingMessages[currentMessageIndex]}
              </p>
            </div>

            <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden mt-6">
              <div 
                className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${((currentMessageIndex + 1) / processingMessages.length) * 100}%` }}
              />
            </div>

            <div className="mt-6 space-y-2 text-left">
              {processingMessages.map((msg, idx) => (
                <div 
                  key={idx}
                  className={`flex items-center gap-3 text-sm ${
                    idx <= currentMessageIndex ? 'text-green-400' : 'text-gray-400'
                  }`}
                >
                  {idx < currentMessageIndex ? (
                    <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  ) : idx === currentMessageIndex ? (
                    <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-400 flex-shrink-0" />
                  )}
                  <span>{msg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Dados do resultado (da OpenAI ou mockados)
  const resultado = tripAnalysis?.custos || {
    total: 3450.00,
    totalComMargem: 3795.00,
    transporte: { valor: 850.00 },
    hospedagem: { valor: 1200.00 },
    alimentacao: { valor: 900.00 },
    atracoes: { valor: 500.00 }
  };

  const insights = tripAnalysis?.insights || [
    'Vimos que o transporte de moto para Rio de Janeiro te economiza 35% comparado ao carro',
    'Para a tua vibe de aventura, a IA sugere reservar 25% do orçamento para atividades de última hora'
  ];

  const custoTotal = resultado.totalComMargem || resultado.total;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => router.push('/')}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-xl">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[#001F3F]">ROTEIRIZE</h1>
                <p className="text-sm text-gray-600">Seu roteiro personalizado com IA</p>
              </div>
            </button>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/user')}
                className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#001F3F] border-2 border-[#001F3F] hover:bg-[#001F3F] hover:text-white rounded-lg transition-all shadow-lg"
              >
                <User className="w-4 h-4" />
                Área do Usuário
              </button>
              <button
                onClick={() => router.push('/')}
                className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#FF6B35] hover:bg-[#FF8C42] rounded-lg transition-colors shadow-lg"
              >
                <ArrowLeft className="w-4 h-4" />
                Nova Viagem
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Título do Dashboard */}
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mb-4 shadow-xl">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-[#001F3F] mb-3">
              Seu Planejamento Inteligente está pronto!
            </h2>
            <p className="text-gray-600 text-lg">
              A IA analisou milhares de dados para criar o roteiro perfeito para você
            </p>
          </div>

          {/* Custo Total Destacado */}
          <div className="bg-gradient-to-r from-[#001F3F] to-[#003366] rounded-3xl shadow-2xl p-8 md:p-12 text-center text-white animate-fade-in">
            <p className="text-xl md:text-2xl font-semibold mb-3 text-blue-200">
              Custo Total Estimado
            </p>
            <div className="text-6xl md:text-7xl font-bold mb-4">
              R$ {custoTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="flex items-center justify-center gap-2 text-green-400 text-lg">
              <TrendingDown className="w-6 h-6" />
              <span>Economia de até 35% comparado a outras opções</span>
            </div>
          </div>

          {/* Gráfico de Barras Interativo */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 animate-fade-in">
            <h3 className="text-2xl font-bold text-[#001F3F] mb-6">
              Divisão de Custos por Categoria
            </h3>
            
            <div className="space-y-6">
              {/* Transporte */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Car className="w-5 h-5 text-blue-600" />
                    </div>
                    <span className="font-semibold text-gray-700">Transporte</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    R$ {resultado.transporte.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(resultado.transporte.valor / custoTotal) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {((resultado.transporte.valor / custoTotal) * 100).toFixed(1)}% do total
                </p>
              </div>

              {/* Hospedagem */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <Hotel className="w-5 h-5 text-purple-600" />
                    </div>
                    <span className="font-semibold text-gray-700">Hospedagem</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    R$ {resultado.hospedagem.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(resultado.hospedagem.valor / custoTotal) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {((resultado.hospedagem.valor / custoTotal) * 100).toFixed(1)}% do total
                </p>
              </div>

              {/* Alimentação */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-100 p-2 rounded-lg">
                      <UtensilsCrossed className="w-5 h-5 text-orange-600" />
                    </div>
                    <span className="font-semibold text-gray-700">Alimentação</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    R$ {resultado.alimentacao.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-orange-600 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(resultado.alimentacao.valor / custoTotal) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {((resultado.alimentacao.valor / custoTotal) * 100).toFixed(1)}% do total
                </p>
              </div>

              {/* Atrações */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <Ticket className="w-5 h-5 text-green-600" />
                    </div>
                    <span className="font-semibold text-gray-700">Atrações</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">
                    R$ {resultado.atracoes.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-green-600 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(resultado.atracoes.valor / custoTotal) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {((resultado.atracoes.valor / custoTotal) * 100).toFixed(1)}% do total
                </p>
              </div>
            </div>
          </div>

          {/* Insights da IA */}
          <div className="bg-gradient-to-br from-[#FF6B35]/10 to-[#FF8C42]/10 rounded-2xl p-8 border-2 border-[#FF6B35]/30 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-xl">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-[#001F3F]">
                Insights da IA
              </h3>
            </div>
            
            <div className="space-y-4">
              {insights.map((insight: string, idx: number) => (
                <div key={idx} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm">
                  <div className="bg-[#FF6B35] rounded-full p-1 mt-1">
                    <span className="text-white text-xs font-bold">💡</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action - Paywall */}
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100 text-center animate-fade-in">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 rounded-full mb-4">
                <Lock className="w-8 h-8 text-gray-500" />
              </div>
              <h3 className="text-2xl font-bold text-[#001F3F] mb-3">
                Desbloquear Roteiro Completo
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                Acesse o roteiro detalhado em PDF e a planilha Excel para gestão de gastos
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8 text-left">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6">
                <h4 className="font-bold text-[#001F3F] mb-3 flex items-center gap-2">
                  <Download className="w-5 h-5 text-[#FF6B35]" />
                  Roteiro em PDF
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Roteiro dia a dia detalhado
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Mapa de rota otimizada
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Dicas exclusivas da IA
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Sugestões de hospedagem e restaurantes
                  </li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6">
                <h4 className="font-bold text-[#001F3F] mb-3 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-[#FF6B35]" />
                  Planilha Excel
                </h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Controle de gastos diários
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Comparação orçado vs. realizado
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Divisão de contas para grupos
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF6B35] mt-1">•</span>
                    Gráficos automáticos
                  </li>
                </ul>
              </div>
            </div>

            <button
              disabled
              className="w-full md:w-auto px-12 py-5 bg-gray-400 text-white rounded-xl text-lg font-bold cursor-not-allowed flex items-center justify-center gap-3 mx-auto"
            >
              <Lock className="w-6 h-6" />
              Desbloquear Roteiro Detalhado (PDF) e Planilha (Excel)
            </button>
            
            <p className="text-sm text-gray-500 mt-4">
              Funcionalidade de pagamento em breve
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>ROTEIRIZE © 2024 - Planeje sua viagem com inteligência artificial</p>
        </div>
      </footer>
    </div>
  );
}
