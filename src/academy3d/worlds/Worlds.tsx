import { AcademyHub } from './AcademyHub';
import { CitrusMarket } from './CitrusMarket';
import { LogicLab } from './LogicLab';
import { AnatomyWorld } from './AnatomyWorld';
import { ScienceGarden } from './ScienceGarden';
import { AnimalsKingdom } from './AnimalsKingdom';
import { MusicStage } from './MusicStage';
import { FeelingsWorld } from './FeelingsWorld';
import { LanguageUniverse } from './LanguageUniverse';
import { Finale } from './Finale';

/**
 * Every world lives in the one shared canvas at its own coordinates, so the
 * guided camera can fly between them with no loading screens.
 */
export function Worlds() {
  return (
    <group>
      <AcademyHub />
      <CitrusMarket />
      <LogicLab />
      <AnatomyWorld />
      <ScienceGarden />
      <AnimalsKingdom />
      <MusicStage />
      <FeelingsWorld />
      <LanguageUniverse />
      <Finale />
    </group>
  );
}
