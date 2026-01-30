import { Destination } from './types';

// Base de dados mockada de destinos brasileiros populares
export const destinations: Destination[] = [
  {
    id: 'rio-de-janeiro',
    nome: 'Rio de Janeiro',
    estado: 'RJ',
    precoMedioCombustivel: 6.20,
    custoRefeicao: {
      economico: 25,
      medio: 50,
      premium: 120
    },
    custoMedioHospedagem: 180,
    atrativos: [
      'Cristo Redentor',
      'Pão de Açúcar',
      'Copacabana',
      'Ipanema',
      'Lapa',
      'Jardim Botânico'
    ],
    dicasLocais: [
      'Use transporte público ou apps de mobilidade',
      'Evite ostentar objetos de valor',
      'Experimente a culinária local nos quiosques da praia'
    ]
  },
  {
    id: 'sao-paulo',
    nome: 'São Paulo',
    estado: 'SP',
    precoMedioCombustivel: 5.80,
    custoRefeicao: {
      economico: 30,
      medio: 60,
      premium: 150
    },
    custoMedioHospedagem: 200,
    atrativos: [
      'Avenida Paulista',
      'Parque Ibirapuera',
      'MASP',
      'Mercado Municipal',
      'Beco do Batman',
      'Pinacoteca'
    ],
    dicasLocais: [
      'Use metrô para evitar trânsito',
      'Reserve restaurantes com antecedência',
      'Explore os diversos bairros gastronômicos'
    ]
  },
  {
    id: 'salvador',
    nome: 'Salvador',
    estado: 'BA',
    precoMedioCombustivel: 5.90,
    custoRefeicao: {
      economico: 20,
      medio: 45,
      premium: 100
    },
    custoMedioHospedagem: 150,
    atrativos: [
      'Pelourinho',
      'Elevador Lacerda',
      'Farol da Barra',
      'Mercado Modelo',
      'Praia do Porto da Barra',
      'Igreja do Bonfim'
    ],
    dicasLocais: [
      'Prove a culinária baiana típica',
      'Visite o Pelourinho durante o dia',
      'Aproveite as praias urbanas'
    ]
  },
  {
    id: 'florianopolis',
    nome: 'Florianópolis',
    estado: 'SC',
    precoMedioCombustivel: 6.10,
    custoRefeicao: {
      economico: 28,
      medio: 55,
      premium: 130
    },
    custoMedioHospedagem: 170,
    atrativos: [
      'Praia da Joaquina',
      'Lagoa da Conceição',
      'Praia Mole',
      'Centro Histórico',
      'Projeto TAMAR',
      'Fortaleza de São José'
    ],
    dicasLocais: [
      'Alugue carro para explorar as praias',
      'Experimente a sequência de camarão',
      'Visite as praias do norte e sul da ilha'
    ]
  },
  {
    id: 'gramado',
    nome: 'Gramado',
    estado: 'RS',
    precoMedioCombustivel: 6.30,
    custoRefeicao: {
      economico: 35,
      medio: 70,
      premium: 160
    },
    custoMedioHospedagem: 220,
    atrativos: [
      'Rua Coberta',
      'Mini Mundo',
      'Snowland',
      'Lago Negro',
      'Gramado Zoo',
      'Fábricas de Chocolate'
    ],
    dicasLocais: [
      'Visite no inverno para clima europeu',
      'Reserve ingressos online com antecedência',
      'Experimente o fondue e chocolates artesanais'
    ]
  },
  {
    id: 'foz-do-iguacu',
    nome: 'Foz do Iguaçu',
    estado: 'PR',
    precoMedioCombustivel: 5.70,
    custoRefeicao: {
      economico: 22,
      medio: 48,
      premium: 110
    },
    custoMedioHospedagem: 160,
    atrativos: [
      'Cataratas do Iguaçu',
      'Parque das Aves',
      'Itaipu Binacional',
      'Marco das Três Fronteiras',
      'Templo Budista',
      'Mesquita Omar Ibn Al-Khattab'
    ],
    dicasLocais: [
      'Reserve 2 dias para lado brasileiro e argentino',
      'Use roupas leves e impermeáveis',
      'Visite Itaipu à noite (iluminação especial)'
    ]
  },
  {
    id: 'bonito',
    nome: 'Bonito',
    estado: 'MS',
    precoMedioCombustivel: 6.00,
    custoRefeicao: {
      economico: 30,
      medio: 60,
      premium: 140
    },
    custoMedioHospedagem: 190,
    atrativos: [
      'Gruta do Lago Azul',
      'Rio da Prata',
      'Abismo Anhumas',
      'Aquário Natural',
      'Buraco das Araras',
      'Cachoeira Boca da Onça'
    ],
    dicasLocais: [
      'Contrate passeios com agências credenciadas',
      'Leve protetor solar biodegradável',
      'Reserve com antecedência (limite de visitantes)'
    ]
  },
  {
    id: 'jericoacoara',
    nome: 'Jericoacoara',
    estado: 'CE',
    precoMedioCombustivel: 5.95,
    custoRefeicao: {
      economico: 25,
      medio: 50,
      premium: 120
    },
    custoMedioHospedagem: 180,
    atrativos: [
      'Pedra Furada',
      'Duna do Pôr do Sol',
      'Lagoa Azul',
      'Lagoa do Paraíso',
      'Praia de Jericoacoara',
      'Árvore da Preguiça'
    ],
    dicasLocais: [
      'Acesso apenas por 4x4 ou buggy',
      'Leve dinheiro em espécie',
      'Pratique kitesurf (ventos ideais)'
    ]
  }
];

export function getDestinationById(id: string): Destination | undefined {
  return destinations.find(d => d.id === id);
}

export function getDestinationByName(name: string): Destination | undefined {
  return destinations.find(d => 
    d.nome.toLowerCase() === name.toLowerCase()
  );
}
