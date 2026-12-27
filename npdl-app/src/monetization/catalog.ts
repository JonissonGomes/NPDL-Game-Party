import type { Card } from '../engine/types';

export const PLUS_ID = 'festa_plus';
export const PACKS = [
  {
    id: 'pack_cinema_extra',
    name: 'Cinema Extra',
    description: 'Cenas, objetos e personagens do cinema.',
    words: ['Claquete', 'Dublê', 'Tapete vermelho', 'Estúdio', 'Trailer', 'Bilheteria', 'Câmera lenta', 'Efeito especial', 'Narrador', 'Premiação', 'Musical', 'Documentário', 'Animação', 'Legenda', 'Dublagem', 'Cineasta', 'Roteiro', 'Figurino', 'Maquiagem', 'Sala de cinema', 'Pipoca', 'Projetor', 'Sessão da meia-noite', 'Ficção científica', 'Comédia', 'Suspense', 'Aventura', 'Herói mascarado', 'Máquina do tempo', 'Ilha deserta'],
  },
  {
    id: 'pack_brasil_extra',
    name: 'Brasil Extra',
    description: 'Festas, sabores e costumes brasileiros.',
    words: ['Bumba meu boi', 'Frevo', 'Maracatu', 'Carimbó', 'Ciranda', 'Coco de roda', 'Fandango', 'Catira', 'Congada', 'Cavalhada', 'Festa do Divino', 'Quadrilha junina', 'Correio elegante', 'Pau de sebo', 'Pescaria', 'Canjica', 'Pamonha', 'Curau', 'Cuscuz', 'Tapioca', 'Acarajé', 'Tacacá', 'Pão de queijo', 'Brigadeiro', 'Beijinho', 'Cocada', 'Berimbau', 'Pandeiro', 'Cuíca', 'Viola caipira'],
  },
] as const;

export const PRODUCT_IDS = [...PACKS.map((p) => p.id), PLUS_ID];

export const SEASONAL = [
  { id: 'festa-junina', name: 'Festa Junina', words: ['Bandeirinha', 'Fogueira', 'Quadrilha', 'Pescaria', 'Pamonha', 'Correio elegante', 'Chapéu de palha', 'Canjica', 'Barraca', 'Paçoca', 'Balão de papel', 'Milho cozido'] },
  { id: 'carnaval', name: 'Carnaval', words: ['Serpentina', 'Confete', 'Bloco de rua', 'Tamborim', 'Máscara', 'Folião', 'Samba', 'Fantasia', 'Estandarte', 'Abre-alas', 'Passista', 'Bateria'] },
  { id: 'ferias', name: 'Férias', words: ['Guarda-sol', 'Castelo de areia', 'Mochila', 'Cachoeira', 'Acampamento', 'Prancha', 'Passeio de barco', 'Sorvete', 'Chinelo', 'Óculos de sol', 'Mala', 'Piquenique'] },
] as const;

export function seasonalCards(id: string): Card[] {
  const theme = SEASONAL.find((t) => t.id === id);
  return theme ? theme.words.map((texto, i) => ({
    id: `${id}-season-${i}`, texto, tema: theme.name, isCustom: true,
  })) : [];
}

export function ownsPack(owned: readonly string[], id: string): boolean {
  return owned.includes(PLUS_ID) || owned.includes(id);
}

export function packCards(id: string): Card[] {
  const pack = PACKS.find((p) => p.id === id);
  return pack ? pack.words.map((texto, i) => ({
    id: `${id}-${i}`, texto, tema: pack.name, dificuldade: 'medio', isCustom: true,
  })) : [];
}
