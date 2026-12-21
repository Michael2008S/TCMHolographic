import {terms} from './solarTerms.js'

// English renderings of the existing prompts. Keep the original sources,
// adult-model limits and calendar angles from the same course catalogue.
export const solar=[
 ['Start of Spring','Hand bones','Turn the palm toward you. Follow one finger from palm to tip and compare the bone segments.'],
 ['Rain Water','Large arteries','Follow a thick vessel to its branches. Which are still visible from behind?'],
 ['Awakening of Insects','Mandible','Look from the side for the part that rises from the back of the jaw.'],
 ['Spring Equinox','Both eyes','Compare both eyes from the front and side. What disappears behind another structure?'],
 ['Clear and Bright','Eye sockets','Find both sockets in the skull. Compare the eyes with the surrounding bone margins.'],
 ['Grain Rain','Hand muscles','Compare the muscle outlines at the base of the thumb and along the little finger.'],
 ['Start of Summer','Shoulder and arm','Trace the muscles from the shoulder to the upper arm, then look from behind.'],
 ['Grain Buds','Rib cage','Follow a rib from back to front. Compare the middle and sides of the chest.'],
 ['Grain in Ear','Foot bones','Look along the sole from heel to toes. Where do the bones fan out?'],
 ['Summer Solstice','Heart and arteries','Follow the red vessels away from the heart. Pause to compare the light markers with the walls.'],
 ['Minor Heat','Airways and diaphragm','Follow the airway branches. Watch the diaphragm below the estimated lung outlines.'],
 ['Major Heat','Major veins','Follow the blue vessels upward and rotate to see where branches meet in this illustration.'],
 ['Start of Autumn','Neck and back','Look along the vertebrae from behind, then turn to the side to see the curve.'],
 ['End of Heat','Forearm muscles','Compare the muscles with the two long bones. Change the view to see where they overlap.'],
 ['White Dew','Airway branches','Find the first division below the trachea and follow each branch.'],
 ['Autumn Equinox','Kidneys','View both kidneys from the back and compare their shape and location in this one model.'],
 ['Cold Dew','Foot muscles','Compare the muscles and bones from below, then turn the foot over. What is hidden?'],
 ['Frost Descent','Skull','Find the orbits and nasal opening. View the cheekbone from the side.'],
 ['Start of Winter','Chest','Locate the heart from the front. Compare it with the rib cage from the side. The lung outlines are estimates.'],
 ['Minor Snow','Brain and cranial nerves','Look at the base of the brain from below. This layer includes selected nerves only.'],
 ['Major Snow','Pelvis and lower limbs','Trace the long bones up to the hips and compare the two sides.'],
 ['Winter Solstice','Heart','Compare the front and side views. Pause and resume the illustrated beat.'],
 ['Minor Cold','Lower leg muscles','Look behind the lower leg. Compare the direction of the muscles with the bones.'],
 ['Major Cold','Diaphragm','Turn from a front view to a view from below. Compare the curves on either side.']
]
export const seasons=[
 ['Spring','Shoulder','Find the upper arm bone. Compare the shoulder muscles from the back and front.'],
 ['Spring','Forearm','Trace the forearm from elbow to wrist. Turn it to compare overlapping muscles and bones.'],
 ['Spring','Palm','Follow the thumb from the wrist, then return along the little finger side. Compare the paths.'],
 ['Summer','Heart','Watch the rhythm, then pause. Compare the lower end of the heart from both sides.'],
 ['Summer','Arteries','Find a vessel running toward an arm and a branch toward a leg. Compare from the back.'],
 ['Summer','Veins','Find the large veins above and below the heart. Compare with the last stop. Only selected vessels are shown.'],
 ['Autumn','Airway','Trace the branches from the trachea. Rotate to distinguish branches that overlap from the front.'],
 ['Autumn','Lungs','Compare the airways with the translucent lung outlines from both sides. The outlines are estimates.'],
 ['Autumn','Diaphragm','Compare the curve beneath the estimated lung outlines with the ribs. Pause or resume from a side view.'],
 ['Winter','Skull','Find the jaw from the side. Turn to compare the eye sockets and jaw from the front.'],
 ['Winter','Spine','Follow the midline down the back. Turn sideways to see the curve of the spine.'],
 ['Winter','Pelvis','Follow the bones of the legs up to the hips. Compare both sides and look into the pelvis from above.']
]
const life=[
 ['Infancy','Skull and fontanelles','Why are there spaces between the bones of a baby’s skull?','Look down from above. This adult reference does not show infant fontanelles.'],
 ['Childhood','Long bones and growth plates','Where does a long bone in the arm grow longer?','Trace the upper arm bone from shaft to ends. Growth plates are not shown separately in this adult model.'],
 ['Adolescence','Sleep and the body clock','Why do many teenagers get sleepy later?','Compare the eyes and brain. The model cannot show light signals or melatonin levels.'],
 ['Early adulthood','Bone renewal','Do bones change after we stop growing taller?','Compare the metacarpals. Their outlines do not show microscopic remodeling.'],
 ['Midlife','Eye focus','Why might someone hold small print farther away?','Find the eyeball in the socket. These layers show the sclera and iris, without a lens or simulated light path.'],
 ['Later life','Joint movement','Why might joints feel less flexible over time?','Trace the thigh bone to the knee and compare the bones from the side. The model does not show changes in cartilage or joint fluid.']
]
export function englishTopic(t,review=false){
 const {kind,index:i,step}=t
 const stage=kind==='life',term=kind==='term'
 const [a,b,c,d]=stage?life[i]:term?solar[i]:seasons[3*i+step]
 const name=a+' · '+b+(stage?(step?' · Compare':' · Main view'):'')
 const limit=stage?'The same adult model is used throughout. It cannot assess personal development or aging.':'The link between a season and a body part is a creative choice. It does not predict changes in the body.'
 const intro=stage?c:term?a+' marks a solar longitude near '+terms[i].longitude+' degrees. Explore '+b.toLowerCase()+'.':a+' tour. Look at the '+b.toLowerCase()+'.'
 return {title:(review?'Revisit · ':'')+name,lines:[review?d||c:intro,limit]}
}
