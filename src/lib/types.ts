// Tipos do sistema ROTEIRIZE

export type TransportModal = 'carro' | 'moto' | 'aviao';
export type ComfortProfile = 'economico' | 'medio' | 'premium';

export interface Destination {
  id: string;
  nome: string;
  estado: string;
  precoMedioCombustivel: number; // R$ por litro
  custoRefeicao: {
    economico: number;
    medio: number;
    premium: number;
  };
  custoMedioHospedagem: number; // R$ por diária
  atrativos: string[];
  dicasLocais: string[];
}

export interface TravelFormData {
  origem: string;
  destino: string;
  distanciaKm: number;
  modal: TransportModal;
  consumoVeiculo: number; // km/l para carro/moto
  perfilConforto: ComfortProfile;
  numeroDias: number;
}

export interface TravelCost {
  modal: TransportModal;
  gastoTransporte: number;
  gastoAlimentacao: number;
  gastoHospedagem: number;
  gastoTotal: number;
}

export interface TravelComparison {
  carro: TravelCost;
  moto: TravelCost;
  aviao: TravelCost;
}

export interface AIItinerary {
  rotaDiaria: {
    dia: number;
    atividades: string[];
    lugares: string[];
    dicas: string[];
  }[];
  dicasGerais: string[];
  melhorEpoca: string;
  observacoes: string[];
}

export interface CompleteTravelPlan {
  formData: TravelFormData;
  destinoInfo: Destination;
  comparison: TravelComparison;
  itinerary: AIItinerary;
  dataGeracao: string;
}
