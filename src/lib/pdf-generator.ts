'use client';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompleteTravelPlan } from '@/lib/types';
import { formatCurrency } from '@/lib/travel-calculator';

export function generatePDF(plan: CompleteTravelPlan) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;
  
  // Título
  doc.setFontSize(24);
  doc.setTextColor(59, 130, 246); // blue-500
  doc.text('ROTEIRIZE', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 10;
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('Seu Roteiro Personalizado', pageWidth / 2, yPosition, { align: 'center' });
  
  yPosition += 15;
  
  // Informações da viagem
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Informações da Viagem', 14, yPosition);
  yPosition += 8;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Origem: ${plan.formData.origem}`, 14, yPosition);
  yPosition += 6;
  doc.text(`Destino: ${plan.destinoInfo.nome}, ${plan.destinoInfo.estado}`, 14, yPosition);
  yPosition += 6;
  doc.text(`Duração: ${plan.formData.numeroDias} dias`, 14, yPosition);
  yPosition += 6;
  doc.text(`Modal escolhido: ${plan.formData.modal.toUpperCase()}`, 14, yPosition);
  yPosition += 6;
  doc.text(`Perfil de conforto: ${plan.formData.perfilConforto.toUpperCase()}`, 14, yPosition);
  yPosition += 6;
  doc.text(`Distância: ${plan.formData.distanciaKm} km`, 14, yPosition);
  yPosition += 12;
  
  // Comparação de custos
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Comparação de Custos', 14, yPosition);
  yPosition += 8;
  
  const costData = [
    ['Modal', 'Transporte', 'Alimentação', 'Hospedagem', 'Total'],
    [
      'Carro',
      formatCurrency(plan.comparison.carro.gastoTransporte),
      formatCurrency(plan.comparison.carro.gastoAlimentacao),
      formatCurrency(plan.comparison.carro.gastoHospedagem),
      formatCurrency(plan.comparison.carro.gastoTotal)
    ],
    [
      'Moto',
      formatCurrency(plan.comparison.moto.gastoTransporte),
      formatCurrency(plan.comparison.moto.gastoAlimentacao),
      formatCurrency(plan.comparison.moto.gastoHospedagem),
      formatCurrency(plan.comparison.moto.gastoTotal)
    ],
    [
      'Avião',
      formatCurrency(plan.comparison.aviao.gastoTransporte),
      formatCurrency(plan.comparison.aviao.gastoAlimentacao),
      formatCurrency(plan.comparison.aviao.gastoHospedagem),
      formatCurrency(plan.comparison.aviao.gastoTotal)
    ]
  ];
  
  autoTable(doc, {
    startY: yPosition,
    head: [costData[0]],
    body: costData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    styles: { fontSize: 9 }
  });
  
  yPosition = (doc as any).lastAutoTable.finalY + 12;
  
  // Roteiro dia a dia
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Roteiro Dia a Dia', 14, yPosition);
  yPosition += 8;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  
  plan.itinerary.rotaDiaria.forEach((dia) => {
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(12);
    doc.setTextColor(59, 130, 246);
    doc.text(`Dia ${dia.dia}`, 14, yPosition);
    yPosition += 6;
    
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    
    doc.text('Lugares:', 14, yPosition);
    yPosition += 5;
    dia.lugares.forEach((lugar) => {
      doc.text(`• ${lugar}`, 18, yPosition);
      yPosition += 5;
    });
    
    yPosition += 2;
    doc.text('Atividades:', 14, yPosition);
    yPosition += 5;
    dia.atividades.forEach((atividade) => {
      doc.text(`• ${atividade}`, 18, yPosition);
      yPosition += 5;
    });
    
    yPosition += 2;
    doc.text('Dicas:', 14, yPosition);
    yPosition += 5;
    dia.dicas.forEach((dica) => {
      const lines = doc.splitTextToSize(`• ${dica}`, pageWidth - 32);
      doc.text(lines, 18, yPosition);
      yPosition += 5 * lines.length;
    });
    
    yPosition += 8;
  });
  
  // Nova página para dicas gerais
  doc.addPage();
  yPosition = 20;
  
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Dicas Gerais', 14, yPosition);
  yPosition += 8;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  plan.itinerary.dicasGerais.forEach((dica) => {
    const lines = doc.splitTextToSize(`• ${dica}`, pageWidth - 28);
    doc.text(lines, 14, yPosition);
    yPosition += 6 * lines.length;
  });
  
  yPosition += 8;
  doc.setFontSize(12);
  doc.setTextColor(59, 130, 246);
  doc.text('Melhor Época', 14, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  const melhorEpocaLines = doc.splitTextToSize(plan.itinerary.melhorEpoca, pageWidth - 28);
  doc.text(melhorEpocaLines, 14, yPosition);
  yPosition += 6 * melhorEpocaLines.length + 8;
  
  doc.setFontSize(12);
  doc.setTextColor(59, 130, 246);
  doc.text('Observações Importantes', 14, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  plan.itinerary.observacoes.forEach((obs) => {
    const lines = doc.splitTextToSize(`• ${obs}`, pageWidth - 28);
    doc.text(lines, 14, yPosition);
    yPosition += 6 * lines.length;
  });
  
  // Atrativos principais
  yPosition += 8;
  doc.setFontSize(12);
  doc.setTextColor(59, 130, 246);
  doc.text('Atrativos Principais', 14, yPosition);
  yPosition += 6;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  plan.destinoInfo.atrativos.forEach((atrativo) => {
    doc.text(`• ${atrativo}`, 14, yPosition);
    yPosition += 5;
  });
  
  // Rodapé
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Gerado em ${plan.dataGeracao} | ROTEIRIZE - Página ${i} de ${totalPages}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  // Salvar PDF
  const fileName = `roteiro-${plan.destinoInfo.nome.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.pdf`;
  doc.save(fileName);
}
