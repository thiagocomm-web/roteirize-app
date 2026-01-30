import { TravelFormData, TravelCost, TravelComparison, Destination } from './types';

// Custos médios de passagens aéreas (ida e volta) por distância
const CUSTO_AVIAO_POR_KM = 0.35; // R$ por km (média)
const CUSTO_MINIMO_AVIAO = 400; // R$ mínimo para passagem

// Consumo médio padrão
const CONSUMO_MEDIO_CARRO = 12; // km/l
const CONSUMO_MEDIO_MOTO = 25; // km/l

export function calculateTravelCost(
  formData: TravelFormData,
  destination: Destination,
  modal: 'carro' | 'moto' | 'aviao'
): TravelCost {
  const { distanciaKm, numeroDias, perfilConforto } = formData;
  
  let gastoTransporte = 0;
  
  // Cálculo de transporte baseado no modal
  if (modal === 'carro') {
    const consumo = formData.modal === 'carro' ? formData.consumoVeiculo : CONSUMO_MEDIO_CARRO;
    gastoTransporte = ((distanciaKm * 2) / consumo) * destination.precoMedioCombustivel;
  } else if (modal === 'moto') {
    const consumo = formData.modal === 'moto' ? formData.consumoVeiculo : CONSUMO_MEDIO_MOTO;
    gastoTransporte = ((distanciaKm * 2) / consumo) * destination.precoMedioCombustivel;
  } else if (modal === 'aviao') {
    // Custo estimado de passagem aérea (ida e volta)
    gastoTransporte = Math.max(
      distanciaKm * CUSTO_AVIAO_POR_KM,
      CUSTO_MINIMO_AVIAO
    );
  }
  
  // Cálculo de alimentação (3 refeições por dia)
  const custoRefeicaoDiaria = destination.custoRefeicao[perfilConforto];
  const gastoAlimentacao = custoRefeicaoDiaria * 3 * numeroDias;
  
  // Cálculo de hospedagem
  const gastoHospedagem = destination.custoMedioHospedagem * numeroDias;
  
  // Gasto total
  const gastoTotal = gastoTransporte + gastoAlimentacao + gastoHospedagem;
  
  return {
    modal,
    gastoTransporte,
    gastoAlimentacao,
    gastoHospedagem,
    gastoTotal
  };
}

export function calculateComparison(
  formData: TravelFormData,
  destination: Destination
): TravelComparison {
  return {
    carro: calculateTravelCost(formData, destination, 'carro'),
    moto: calculateTravelCost(formData, destination, 'moto'),
    aviao: calculateTravelCost(formData, destination, 'aviao')
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

export function getMostEconomical(comparison: TravelComparison): 'carro' | 'moto' | 'aviao' {
  const costs = [
    { modal: 'carro' as const, total: comparison.carro.gastoTotal },
    { modal: 'moto' as const, total: comparison.moto.gastoTotal },
    { modal: 'aviao' as const, total: comparison.aviao.gastoTotal }
  ];
  
  costs.sort((a, b) => a.total - b.total);
  return costs[0].modal;
}
