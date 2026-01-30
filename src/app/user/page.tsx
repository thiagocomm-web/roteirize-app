'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, 
  MapPin, 
  Calendar, 
  Gift, 
  Download,
  Trash2,
  Eye,
  TrendingUp,
  Award,
  Sparkles
} from 'lucide-react';

interface TripHistory {
  id: string;
  destino: string;
  origem: string;
  data: string;
  custo: number;
  status: 'pago' | 'gratis';
}

export default function UserAreaPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Viajante');
  const [tripCount, setTripCount] = useState(0);
  const [freeTripsAvailable, setFreeTripsAvailable] = useState(0);
  const [tripHistory, setTripHistory] = useState<TripHistory[]>([]);

  useEffect(() => {
    // Carregar dados do localStorage
    const savedName = localStorage.getItem('userName') || 'Viajante';
    const savedTripCount = parseInt(localStorage.getItem('tripCount') || '0');
    const savedHistory = JSON.parse(localStorage.getItem('tripHistory') || '[]');

    setUserName(savedName);
    setTripCount(savedTripCount);
    setTripHistory(savedHistory);

    // Calcular viagens grátis disponíveis (1 a cada 10)
    const freeTrips = Math.floor(savedTripCount / 10);
    const usedFreeTrips = savedHistory.filter((t: TripHistory) => t.status === 'gratis').length;
    setFreeTripsAvailable(freeTrips - usedFreeTrips);
  }, []);

  const handleDeleteTrip = (id: string) => {
    const updatedHistory = tripHistory.filter(trip => trip.id !== id);
    setTripHistory(updatedHistory);
    localStorage.setItem('tripHistory', JSON.stringify(updatedHistory));
  };

  const handleViewTrip = (id: string) => {
    // Redirecionar para visualização do roteiro
    router.push(`/dashboard?tripId=${id}`);
  };

  const progressToNextFree = ((tripCount % 10) / 10) * 100;
  const tripsUntilNextFree = 10 - (tripCount % 10);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-xl">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-[#001F3F]">ROTEIRIZE</h1>
                <p className="text-gray-600">Área do Usuário</p>
              </div>
            </div>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 text-[#001F3F] border-2 border-[#001F3F] rounded-xl font-semibold hover:bg-[#001F3F] hover:text-white transition-all"
            >
              Voltar ao Início
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          
          {/* Perfil do Usuário */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold text-[#001F3F] mb-2">{userName}</h2>
                <p className="text-gray-600">Membro desde 2024</p>
              </div>
              <button
                onClick={() => {
                  const newName = prompt('Digite seu nome:', userName);
                  if (newName) {
                    setUserName(newName);
                    localStorage.setItem('userName', newName);
                  }
                }}
                className="px-6 py-3 text-[#FF6B35] border-2 border-[#FF6B35] rounded-xl font-semibold hover:bg-[#FF6B35] hover:text-white transition-all"
              >
                Editar Perfil
              </button>
            </div>

            {/* Estatísticas */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <h3 className="font-semibold text-[#001F3F]">Total de Viagens</h3>
                </div>
                <p className="text-4xl font-bold text-blue-600">{tripCount}</p>
                <p className="text-sm text-gray-600 mt-1">Roteiros criados</p>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6 border border-orange-200">
                <div className="flex items-center gap-3 mb-2">
                  <Gift className="w-6 h-6 text-[#FF6B35]" />
                  <h3 className="font-semibold text-[#001F3F]">Viagens Grátis</h3>
                </div>
                <p className="text-4xl font-bold text-[#FF6B35]">{freeTripsAvailable}</p>
                <p className="text-sm text-gray-600 mt-1">Disponíveis para usar</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Award className="w-6 h-6 text-purple-600" />
                  <h3 className="font-semibold text-[#001F3F]">Próxima Grátis</h3>
                </div>
                <p className="text-4xl font-bold text-purple-600">{tripsUntilNextFree}</p>
                <p className="text-sm text-gray-600 mt-1">Viagens restantes</p>
              </div>
            </div>
          </div>

          {/* Programa de Recompensas */}
          <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] rounded-2xl shadow-xl p-8 mb-8 text-white">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Programa de Recompensas</h2>
                <p className="text-white/90">A cada 10 pesquisas compradas, ganhe 1 GRÁTIS!</p>
              </div>
            </div>

            {/* Barra de Progresso */}
            <div className="bg-white/20 rounded-full h-6 overflow-hidden backdrop-blur-sm mb-4">
              <div 
                className="bg-white h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3"
                style={{ width: `${progressToNextFree}%` }}
              >
                <span className="text-[#FF6B35] font-bold text-sm">
                  {tripCount % 10}/10
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-white/90">
                Faltam apenas <span className="font-bold text-2xl">{tripsUntilNextFree}</span> viagens para sua próxima pesquisa grátis!
              </p>
              {freeTripsAvailable > 0 && (
                <button
                  onClick={() => router.push('/quiz')}
                  className="px-8 py-4 bg-white text-[#FF6B35] rounded-xl font-bold hover:shadow-2xl transition-all flex items-center gap-2"
                >
                  <Gift className="w-5 h-5" />
                  Usar Viagem Grátis
                </button>
              )}
            </div>
          </div>

          {/* Histórico de Viagens */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-[#FF6B35]" />
              <h2 className="text-2xl font-bold text-[#001F3F]">Histórico de Viagens</h2>
            </div>

            {tripHistory.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg mb-4">Você ainda não criou nenhum roteiro</p>
                <button
                  onClick={() => router.push('/quiz')}
                  className="px-8 py-4 text-white bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl font-bold hover:shadow-2xl transition-all"
                >
                  Criar Primeiro Roteiro
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {tripHistory.map((trip) => (
                  <div 
                    key={trip.id}
                    className="flex items-center justify-between p-6 bg-gray-50 rounded-xl border border-gray-200 hover:border-[#FF6B35] transition-all"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="bg-gradient-to-br from-[#FF6B35] to-[#FF8C42] p-3 rounded-xl">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-[#001F3F]">
                            {trip.origem} → {trip.destino}
                          </h3>
                          {trip.status === 'gratis' && (
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1">
                              <Gift className="w-3 h-3" />
                              GRÁTIS
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(trip.data).toLocaleDateString('pt-BR')}
                          </span>
                          <span className="font-semibold text-[#FF6B35]">
                            R$ {trip.custo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewTrip(trip.id)}
                        className="p-3 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                        title="Visualizar"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          // Simular download do PDF
                          alert('Download do PDF iniciado!');
                        }}
                        className="p-3 text-green-600 hover:bg-green-50 rounded-xl transition-all"
                        title="Baixar PDF"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Deseja realmente excluir este roteiro?')) {
                            handleDeleteTrip(trip.id);
                          }
                        }}
                        className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        title="Excluir"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CTA para criar novo roteiro */}
          {tripHistory.length > 0 && (
            <div className="mt-8 text-center">
              <button
                onClick={() => router.push('/quiz')}
                className="px-12 py-5 text-white bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl font-bold text-lg hover:shadow-2xl transition-all inline-flex items-center gap-3"
              >
                <MapPin className="w-6 h-6" />
                Criar Novo Roteiro
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
