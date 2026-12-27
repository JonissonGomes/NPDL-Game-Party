export const FACE_ASSETS = [
  require('../../assets/loading/1-original.png'),
  require('../../assets/loading/2-roxa.png'),
  require('../../assets/loading/3-piscadinha.png'),
  require('../../assets/loading/4-dentuca.png'),
  require('../../assets/loading/5-oculos.png'),
  require('../../assets/loading/6-festa.png'),
];

export function faceUnlocked(index: number, matches: number) {
  return index < 2 || matches >= (index - 1) * 2;
}
