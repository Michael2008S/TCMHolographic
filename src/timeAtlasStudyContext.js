import {motionRefs} from './timeAtlasMotion.js'
import {officers,special} from './timeAtlasStudyFu.js'
import {vesselScene} from './timeAtlasStudyNetwork.js'
import {flow,blood} from './timeAtlasStudyMaterial.js'
import {herbs,herbSources} from './herbs.js'
import {layouts,facets,sweet,pairTerms} from './timeAtlasStudyMateriaMedica.js'
import {lessons as cases} from './cases.js'
import {formulas,pathways} from './study.js'
import {stories,evils,traces} from './timeAtlasStudyConstitution.js'
import {organLink} from './timeAtlasOrgans.js'
import {clues,mechanisms,pairs} from './timeAtlasStudyReasoning.js'
import {stages as life} from './lifeStages.js'
import {thinking,spirits} from './timeAtlasStudyMind.js'
import {stops as inscriptions} from './inscriptions.js'
import {changes as imbalance} from './timeAtlasStudyYinYang.js'
import {hours,qi as climate,qBase,terms,clock,dateOf,qiNames,start,read} from './timeAtlasCycles.js'
import {termStart} from './solarTerms.js'
import {describe,gua,levels,operations} from './timeAtlasYiLab.js'
import * as yi from './timeAtlasYiModel.js'
import {waterNodes,waterEdges,paths as waterPaths} from './timeAtlasStudyWater.js'
import {bookLessons} from './teacherBooks.js'
import {shuRows} from './timeAtlasStudyRivers.js'
import {edition,readings} from './readings.js'
import {channels} from './routes.js'
import * as network from './timeAtlasStudyChannels.js'
import {inside,axes} from './timeAtlasStudyElements.js'
import {roleFor} from './timeAtlasStudyRelations.js'

const {short,markedPoint,vessels}=network

// Only vetted, bundled records enter lesson templates. Optional
// personal packets are opened in the isolated teacher reader, never here.
// Follow the current Lichun-to-Dahan cycle without changing the shared clock.
const calendar={terms,qBase,qiNames,dateOf,clock,
 // Work on fixed classroom years without changing the active atlas clock.
 atTerm(year,index,offset=60000){return read(start(year,index)+offset)},
 boundary(t,i){
   const ms=termStart(t.y-Number(t.i===23),i)
   return dateOf(ms)+' '+clock(ms)
 }
}
export const materialIndex={motionRefs,calendar,officers,special,vesselScene,flow,blood,bookLessons,shuRows,short,markedPoint,inside,axes,roleFor,waterNodes,waterEdges,waterPaths,yi,life,stories,evils,traces,layouts,facets,sweet,pairTerms,herbs,herbSources,formulas,pathways,cases,mechanisms,pairs,clues,organLink,climate,vessels,network,readings,edition,channels,hours,imbalance,thinking,spirits,inscriptions,lab:{describe,gua,levels,operations}}
