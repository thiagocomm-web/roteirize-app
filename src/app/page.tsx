'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Car, 
  Bike, 
  Plane, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Download,
  Loader2,
  TrendingUp,
  Zap,
  Shield,
  ArrowRight,
  Users,
  Star,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { destinations } from '@/lib/destinations-data';
import { calculateComparison, formatCurrency, getMostEconomical } from '@/lib/travel-calculator';
import { generateItinerary } from '@/lib/ai-itinerary';
import { generatePDF } from '@/lib/pdf-generator';
import { TravelFormData, CompleteTravelPlan, TravelComparison } from '@/lib/types';

const formSchema = z.object({
  origem: z.string().min(3, 'Informe a cidade de origem'),
  destino: z.string().min(1, 'Selecione um destino'),
  distanciaKm: z.number().min(1, 'Distância deve ser maior que 0'),
  modal: z.enum(['carro', 'moto', 'aviao']),
  consumoVeiculo: z.number().min(1, 'Consumo deve ser maior que 0'),
  perfilConforto: z.enum(['economico', 'medio', 'premium']),
  numeroDias: z.number().min(1, 'Mínimo 1 dia').max(30, 'Máximo 30 dias')
});

type FormData = z.infer<typeof formSchema>;

export default function Home() {
  const [step, setStep] = useState<'landing' | 'form' | 'comparison' | 'itinerary'>('landing');
  const [comparison, setComparison] = useState<TravelComparison | null>(null);
  const [completePlan, setCompletePlan] = useState<CompleteTravelPlan | null>(null);
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      modal: 'carro',
      perfilConforto: 'medio',
      numeroDias: 3,
      consumoVeiculo: 12
    }
  });
  
  const selectedModal = watch('modal');
  
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    
    try {
      const destination = destinations.find(d => d.id === data.destino);
      if (!destination) {
        alert('Destino não encontrado');
        return;
      }
      
      const comp = calculateComparison(data as TravelFormData, destination);
      setComparison(comp);
      setStep('comparison');
      
    } catch (error) {
      console.error('Erro ao calcular:', error);
      alert('Erro ao processar dados');
    } finally {
      setLoading(false);
    }
  };
  
  const generateFullItinerary = async () => {
    if (!comparison) return;
    
    setLoading(true);
    
    try {
      const formData = watch() as TravelFormData;
      const destination = destinations.find(d => d.id === formData.destino);
      
      if (!destination) return;
      
      const itinerary = await generateItinerary(formData, destination);
      
      const plan: CompleteTravelPlan = {
        formData,
        destinoInfo: destination,
        comparison,
        itinerary,
        dataGeracao: new Date().toLocaleDateString('pt-BR')
      };
      
      setCompletePlan(plan);
      setStep('itinerary');
      
    } catch (error) {
      console.error('Erro ao gerar roteiro:', error);
      alert('Erro ao gerar roteiro com IA');
    } finally {
      setLoading(false);
    }
  };
  
  const downloadPDF = () => {
    if (!completePlan) return;
    generatePDF(completePlan);
  };
  
  const resetToLanding = () => {
    setStep('landing');
    setComparison(null);
    setCompletePlan(null);
  };

  // Landing Page
  if (step === 'landing') {
    return (
      <div className="min-h-screen bg-[#FFFBF5]">
        {/* Hero Section com Background */}
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Background Image com Overlay */}
          <div 
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1920&h=1080&fit=crop)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#001F3F]/85 via-[#001F3F]/75 to-[#001F3F]/90" />
          </div>

          {/* Content */}
          <div className="relative z-10 container mx-auto px-4 py-16 text-center">
            {/* Logo */}
            <div className="flex items-center justify-center gap-3 mb-8 animate-fade-in">
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-4 rounded-2xl shadow-2xl">
                <MapPin className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-white">
                ROTEIRIZE
              </h1>
            </div>

            {/* Headline */}
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight max-w-5xl mx-auto">
              Viaje sem o medo de gastar mais do que planejou.
            </h2>

            {/* Subheadline */}
            <p className="text-xl md:text-2xl text-gray-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              O primeiro simulador de viagens que calcula combustível, pedágios, alimentação e passeios com precisão de 95%. 
              <span className="block mt-3 font-bold text-white text-2xl md:text-3xl">
                Planejado por IA, executado por você.
              </span>
            </p>

            {/* Badges de Destaque */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-3 rounded-full border border-white/30">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span className="text-white font-semibold text-sm">95% de Precisão</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-3 rounded-full border border-white/30">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-white font-semibold text-sm">Powered by AI</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-3 rounded-full border border-white/30">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="text-white font-semibold text-sm">4.9/5 Avaliação</span>
              </div>
            </div>

            {/* CTA Button */}
            <button
              onClick={() => window.location.href = '/quiz'}
              className="group bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white px-12 py-6 rounded-full text-xl font-bold shadow-2xl hover:shadow-[0_20px_60px_rgba(255,107,53,0.6)] transition-all duration-300 hover:scale-105 flex items-center gap-3 mx-auto mb-6"
            >
              Criar meu Roteiro Inteligente
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="text-gray-300 text-sm mb-16">
              Sem cadastro • Gratuito • Resultado em 30 segundos
            </p>

            {/* Prova de Valor - 3 Cards */}
            <div className="mt-20 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Card 1 */}
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#001F3F] mb-3">
                  Dados em Tempo Real
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  Preços de combustíveis e câmbio atualizados hoje.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-green-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Atualizado diariamente
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#001F3F] mb-3">
                  Multimodal
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  Compare custos entre Carro, Moto ou Avião em segundos.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-green-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  3 modais disponíveis
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100">
                <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#001F3F] mb-3">
                  Perfil Adaptativo
                </h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                  Do mochileiro ao luxo, o cálculo se ajusta ao seu estilo.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-green-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  3 perfis de conforto
                </div>
              </div>
            </div>

            {/* Seção de Estatísticas */}
            <div className="mt-20 max-w-4xl mx-auto">
              <div className="bg-gradient-to-r from-[#FF6B35]/20 to-[#FF8C42]/20 backdrop-blur-md rounded-3xl p-8 md:p-12 border-2 border-[#FF6B35]/30 shadow-2xl">
                <div className="grid md:grid-cols-3 gap-8 mb-8">
                  <div className="text-center">
                    <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                      15K+
                    </div>
                    <div className="text-gray-200 text-lg font-medium">
                      Viajantes Ativos
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                      R$ 2.8M
                    </div>
                    <div className="text-gray-200 text-lg font-medium">
                      Economizados
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                      95%
                    </div>
                    <div className="text-gray-200 text-lg font-medium">
                      Precisão nos Custos
                    </div>
                  </div>
                </div>

                {/* Rodapé de Credibilidade DESTACADO */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-2xl blur-xl opacity-50" />
                  <div className="relative bg-white rounded-2xl p-6 shadow-2xl">
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-full">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <div className="text-2xl md:text-3xl font-bold text-[#001F3F]">
                            +15.000 viajantes
                          </div>
                          <div className="text-gray-600 font-medium">
                            economizaram em suas rotas este mês
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Depoimentos Rápidos */}
            <div className="mt-16 grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-white text-sm mb-3 italic">
                  "Economizei R$ 800 na minha viagem para Gramado. O app é incrível!"
                </p>
                <p className="text-gray-300 text-xs font-semibold">
                  — Maria S., São Paulo
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-white text-sm mb-3 italic">
                  "Comparação entre modais me ajudou a escolher o melhor custo-benefício."
                </p>
                <p className="text-gray-300 text-xs font-semibold">
                  — João P., Rio de Janeiro
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-white text-sm mb-3 italic">
                  "Roteiro da IA foi perfeito! Não perdi tempo planejando."
                </p>
                <p className="text-gray-300 text-xs font-semibold">
                  — Ana L., Belo Horizonte
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button onClick={resetToLanding} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-xl">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[#001F3F]">
                  ROTEIRIZE
                </h1>
                <p className="text-sm text-gray-600">Seu roteiro personalizado com IA</p>
              </div>
            </button>
            
            {step !== 'form' && (
              <button
                onClick={resetToLanding}
                className="px-6 py-3 text-sm font-semibold text-white bg-[#FF6B35] hover:bg-[#FF8C42] rounded-lg transition-colors shadow-lg"
              >
                Nova Viagem
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Formulário */}
        {step === 'form' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-[#001F3F] mb-2">
                  Planeje sua viagem dos sonhos
                </h2>
                <p className="text-gray-600 text-lg">
                  Preencha os dados abaixo e receba um roteiro completo com comparação de custos
                </p>
              </div>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Origem e Destino */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Cidade de Origem
                    </label>
                    <input
                      {...register('origem')}
                      type="text"
                      placeholder="Ex: São Paulo"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                    {errors.origem && (
                      <p className="mt-1 text-sm text-red-600">{errors.origem.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Destino
                    </label>
                    <select
                      {...register('destino')}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    >
                      <option value="">Selecione um destino</option>
                      {destinations.map(dest => (
                        <option key={dest.id} value={dest.id}>
                          {dest.nome}, {dest.estado}
                        </option>
                      ))}
                    </select>
                    {errors.destino && (
                      <p className="mt-1 text-sm text-red-600">{errors.destino.message}</p>
                    )}
                  </div>
                </div>
                
                {/* Distância e Dias */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Distância (km)
                    </label>
                    <input
                      {...register('distanciaKm', { valueAsNumber: true })}
                      type="number"
                      placeholder="Ex: 500"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                    {errors.distanciaKm && (
                      <p className="mt-1 text-sm text-red-600">{errors.distanciaKm.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Número de Dias
                    </label>
                    <input
                      {...register('numeroDias', { valueAsNumber: true })}
                      type="number"
                      min="1"
                      max="30"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                    {errors.numeroDias && (
                      <p className="mt-1 text-sm text-red-600">{errors.numeroDias.message}</p>
                    )}
                  </div>
                </div>
                
                {/* Modal de Transporte */}
                <div>
                  <label className="block text-sm font-semibold text-[#001F3F] mb-3">
                    Como você vai viajar?
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { value: 'carro', icon: Car, label: 'Carro' },
                      { value: 'moto', icon: Bike, label: 'Moto' },
                      { value: 'aviao', icon: Plane, label: 'Avião' }
                    ].map(({ value, icon: Icon, label }) => (
                      <label
                        key={value}
                        className={`relative flex flex-col items-center justify-center p-6 border-2 rounded-xl cursor-pointer transition-all hover:scale-105 ${
                          selectedModal === value
                            ? 'border-[#FF6B35] bg-orange-50 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          {...register('modal')}
                          type="radio"
                          value={value}
                          className="sr-only"
                        />
                        <Icon className={`w-10 h-10 mb-2 ${
                          selectedModal === value ? 'text-[#FF6B35]' : 'text-gray-400'
                        }`} />
                        <span className={`text-sm font-semibold ${
                          selectedModal === value ? 'text-[#FF6B35]' : 'text-gray-700'
                        }`}>
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Consumo (apenas para carro/moto) */}
                {(selectedModal === 'carro' || selectedModal === 'moto') && (
                  <div>
                    <label className="block text-sm font-semibold text-[#001F3F] mb-2">
                      Consumo do Veículo (km/l)
                    </label>
                    <input
                      {...register('consumoVeiculo', { valueAsNumber: true })}
                      type="number"
                      step="0.1"
                      placeholder="Ex: 12"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FF6B35] focus:border-[#FF6B35] transition-all"
                    />
                    {errors.consumoVeiculo && (
                      <p className="mt-1 text-sm text-red-600">{errors.consumoVeiculo.message}</p>
                    )}
                  </div>
                )}
                
                {/* Perfil de Conforto */}
                <div>
                  <label className="block text-sm font-semibold text-[#001F3F] mb-3">
                    Perfil de Conforto
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { value: 'economico', label: 'Econômico', desc: 'Básico' },
                      { value: 'medio', label: 'Médio', desc: 'Confortável' },
                      { value: 'premium', label: 'Premium', desc: 'Luxo' }
                    ].map(({ value, label, desc }) => (
                      <label
                        key={value}
                        className="relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all hover:border-gray-300"
                      >
                        <input
                          {...register('perfilConforto')}
                          type="radio"
                          value={value}
                          className="sr-only peer"
                        />
                        <div className="peer-checked:border-[#FF6B35] peer-checked:bg-orange-50 absolute inset-0 border-2 rounded-xl transition-all" />
                        <span className="relative text-sm font-semibold text-[#001F3F]">{label}</span>
                        <span className="relative text-xs text-gray-500">{desc}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Botão Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white py-5 rounded-xl text-lg font-bold hover:shadow-2xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Calculando...
                    </>
                  ) : (
                    <>
                      <DollarSign className="w-6 h-6" />
                      Calcular Custos
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
        
        {/* Comparação de Custos */}
        {step === 'comparison' && comparison && (
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h2 className="text-3xl font-bold text-[#001F3F] mb-6">
                Comparação de Custos
              </h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { modal: 'carro', icon: Car, data: comparison.carro, color: 'blue' },
                  { modal: 'moto', icon: Bike, data: comparison.moto, color: 'green' },
                  { modal: 'aviao', icon: Plane, data: comparison.aviao, color: 'purple' }
                ].map(({ modal, icon: Icon, data, color }) => {
                  const isEconomical = getMostEconomical(comparison) === modal;
                  
                  return (
                    <div
                      key={modal}
                      className={`relative p-6 rounded-xl border-2 transition-all ${
                        isEconomical
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 bg-white'
                      }`}
                    >
                      {isEconomical && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          Mais Econômico
                        </div>
                      )}
                      
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`bg-${color}-100 p-3 rounded-lg`}>
                          <Icon className={`w-6 h-6 text-${color}-600`} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 capitalize">
                          {modal}
                        </h3>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Transporte</span>
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(data.gastoTransporte)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Alimentação</span>
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(data.gastoAlimentacao)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Hospedagem</span>
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(data.gastoHospedagem)}
                          </span>
                        </div>
                        <div className="pt-3 border-t border-gray-200">
                          <div className="flex justify-between items-center">
                            <span className="text-base font-bold text-gray-900">Total</span>
                            <span className="text-xl font-bold text-gray-900">
                              {formatCurrency(data.gastoTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-8 flex justify-center">
                <button
                  onClick={generateFullItinerary}
                  disabled={loading}
                  className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white px-10 py-5 rounded-xl text-lg font-bold hover:shadow-2xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Gerando roteiro com IA...
                    </>
                  ) : (
                    <>
                      <Calendar className="w-6 h-6" />
                      Gerar Roteiro Completo
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Roteiro Completo */}
        {step === 'itinerary' && completePlan && (
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Header do Roteiro */}
            <div className="bg-gradient-to-r from-[#001F3F] to-[#003366] rounded-2xl shadow-xl p-8 text-white">
              <h2 className="text-3xl font-bold mb-2">
                Roteiro para {completePlan.destinoInfo.nome}
              </h2>
              <p className="text-blue-100">
                {completePlan.formData.numeroDias} dias • {completePlan.formData.modal.toUpperCase()} • 
                Perfil {completePlan.formData.perfilConforto}
              </p>
            </div>
            
            {/* Roteiro Dia a Dia */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-[#001F3F] mb-6">Roteiro Dia a Dia</h3>
              
              <div className="space-y-6">
                {completePlan.itinerary.rotaDiaria.map((dia) => (
                  <div key={dia.dia} className="border-l-4 border-[#FF6B35] pl-6 py-4">
                    <h4 className="text-xl font-bold text-[#001F3F] mb-3">
                      Dia {dia.dia}
                    </h4>
                    
                    <div className="space-y-4">
                      <div>
                        <h5 className="font-semibold text-gray-700 mb-2">Lugares</h5>
                        <ul className="space-y-1">
                          {dia.lugares.map((lugar, idx) => (
                            <li key={idx} className="text-gray-600 flex items-start gap-2">
                              <MapPin className="w-4 h-4 mt-1 text-[#FF6B35] flex-shrink-0" />
                              {lugar}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-semibold text-gray-700 mb-2">Atividades</h5>
                        <ul className="space-y-1">
                          {dia.atividades.map((atividade, idx) => (
                            <li key={idx} className="text-gray-600 flex items-start gap-2">
                              <span className="text-[#FF6B35] mt-1">•</span>
                              {atividade}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-semibold text-gray-700 mb-2">Dicas</h5>
                        <ul className="space-y-1">
                          {dia.dicas.map((dica, idx) => (
                            <li key={idx} className="text-gray-600 flex items-start gap-2">
                              <span className="text-green-500 mt-1">💡</span>
                              {dica}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Informações Adicionais */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-[#001F3F] mb-4">Dicas Gerais</h3>
                <ul className="space-y-2">
                  {completePlan.itinerary.dicasGerais.map((dica, idx) => (
                    <li key={idx} className="text-gray-600 flex items-start gap-2">
                      <span className="text-[#FF6B35] mt-1">•</span>
                      {dica}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-[#001F3F] mb-4">Melhor Época</h3>
                <p className="text-gray-600 mb-6">{completePlan.itinerary.melhorEpoca}</p>
                
                <h3 className="text-xl font-bold text-[#001F3F] mb-4">Observações</h3>
                <ul className="space-y-2">
                  {completePlan.itinerary.observacoes.map((obs, idx) => (
                    <li key={idx} className="text-gray-600 flex items-start gap-2">
                      <span className="text-orange-500 mt-1">⚠️</span>
                      {obs}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            {/* Botão Download PDF */}
            <div className="flex justify-center">
              <button
                onClick={downloadPDF}
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-10 py-5 rounded-xl text-lg font-bold hover:shadow-2xl transition-all shadow-lg flex items-center gap-2"
              >
                <Download className="w-6 h-6" />
                Baixar Roteiro em PDF
              </button>
            </div>
          </div>
        )}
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
