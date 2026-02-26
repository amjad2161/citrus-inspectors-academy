// Realistic produce images - each fruit/vegetable has a unique, distinguishable photo
import orangeImg from '@/assets/produce/orange.png';
import lemonImg from '@/assets/produce/lemon.png';
import limeImg from '@/assets/produce/lime.png';
import grapefruitImg from '@/assets/produce/grapefruit.png';
import clementineImg from '@/assets/produce/clementine.png';
import pomeloImg from '@/assets/produce/pomelo.png';
import tangerineImg from '@/assets/produce/tangerine.png';
import mangoImg from '@/assets/produce/mango.png';
import pineappleImg from '@/assets/produce/pineapple.png';
import bananaImg from '@/assets/produce/banana.png';
import passionfruitImg from '@/assets/produce/passionfruit.png';
import watermelonImg from '@/assets/produce/watermelon.png';
import tomatoImg from '@/assets/produce/tomato.png';
import carrotImg from '@/assets/produce/carrot.png';
import pepperImg from '@/assets/produce/pepper.png';
import cucumberImg from '@/assets/produce/cucumber.png';
import spinachImg from '@/assets/produce/spinach.png';
import broccoliImg from '@/assets/produce/broccoli.png';
import avocadoImg from '@/assets/produce/avocado.png';

export const produceImages: Record<string, string> = {
  orange: orangeImg,
  lemon: lemonImg,
  lime: limeImg,
  grapefruit: grapefruitImg,
  clementine: clementineImg,
  pomelo: pomeloImg,
  tangerine: tangerineImg,
  mango: mangoImg,
  pineapple: pineappleImg,
  banana: bananaImg,
  passionfruit: passionfruitImg,
  watermelon: watermelonImg,
  tomato: tomatoImg,
  carrot: carrotImg,
  pepper: pepperImg,
  cucumber: cucumberImg,
  spinach: spinachImg,
  broccoli: broccoliImg,
  avocado: avocadoImg,
};

export function getProduceImage(id: string): string {
  return produceImages[id] || '';
}
