// Four original margin paintings. Plain paths keep the small menu pictures
// and the large scene in sync without images, fonts, filters or external URLs.
const at=(x,y,s,r,art)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${art}</g>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const branch='<path d="M319 322Q265 276 244 226L216 196L203 158L155 114L140 82L90 54L65 26L93 49L145 78L161 109L210 153L222 191L248 213L276 270L285 265L318 285Z"/><path d="M218 192L175 174L143 148L97 144L63 122L97 141L146 143L176 166L211 181ZM156 111Q151 69 176 36Q156 74 163 109ZM248 226L254 175L242 150L237 103L246 149L262 172L258 234Z"/>'
const petals=repeat(5,i=>`<path transform="rotate(${72*i})" d="M0 1C-21 -12 -7 -23 0 -19C13 -24 17 -10 0 1Z" opacity="${.94-i*.06}"/>`)
const blossom=`<g fill="#ffc4b4">${petals}</g><g fill="#ffd77d">${repeat(8,i=>`<circle transform="rotate(${45*i})" cy="-6" r="1.3"/>`)}<circle r="3"/></g>`
const spring=`<g fill="var(--twig)">${branch}<path d="M138 79L106 89L50 78L103 86L132 75ZM257 177L296 136L260 185ZM190 165L173 198L124 213L171 194Z"/></g>
 <g fill="var(--glint)" opacity=".7">${[[67,26,30],[93,53,-48],[109,87,108],[155,97,-55],[103,142,-32],[176,169,-83],[241,142,31],[201,150,162],[254,204,-8],[175,196,-66]].map(([x,y,r])=>at(x,y,1,r,'<path d="M0 0Q-20 -3 -28 -23Q-3 -18 0 0Z"/>')).join('')}</g>
 ${[[83,43,.63],[140,81,.85],[127,78,.4],[65,79,.65],[171,46,.48],[163,62,.76],[146,145,1],[114,144,.52],[195,172,.57],[240,122,.76],[256,181,1.13],[278,156,.61],[162,198,.48],[219,195,.55]].map(([x,y,s],i)=>at(x,y,s,i*13,blossom)).join('')}`

const lotus=`<g fill="#e89b94" stroke="#fdd8b4" stroke-width=".8">
 ${repeat(7,i=>at(0,0,1.1-Math.abs(3-i)*.075,(i-3)*25,'<path d="M0 0Q-30 -22 0 -77Q31 -28 0 0Z"/>'))}</g>
 <g fill="#ffdbbb">${repeat(5,i=>at(0,0,.86,(i-2)*36,'<path d="M0 0Q-34 -12 0 -48Q27 -23 0 0Z"/>'))}</g>
 <ellipse cy="-7" rx="13" ry="4" fill="#dea15a"/>`
const pad=`<path d="M4 2Q-28 -29 -78 -18Q-105 4 -71 10Q-64 19 -32 17Q-5 32 57 16Q79 17 91 -4Q66 -26 27 -17L4 2" fill="var(--reed)"/><path d="M0 1L-61 -7M0 1L44 14M0 1L70 -7M0 1L-32 14M0 1L-72 7" stroke="var(--glint)" fill="none" opacity=".48"/>`
const summer=`<g stroke="var(--reed)" stroke-width="4" fill="none"><path d="M178 318Q90 196 108 143M216 303Q269 186 229 86M265 276Q212 258 182 191M58 220Q94 202 131 299"/></g>
 ${at(227,93,.64,14,lotus)}${at(116,148,1,-11,lotus)}${at(188,192,1.24,8,pad)}${at(58,218,.68,-10,pad)}${at(253,269,1.1,-5,pad)}
 <g fill="none" stroke="var(--glint)" opacity=".52"><path d="M10 247Q84 240 154 247M74 260Q137 255 176 260M67 301Q89 297 211 300"/></g>`

const maple=`<path d="M0 19L-21 22L-16 16L-38 2L-28 1L-37 -10L-14 -4L-20 -27L-7 -17L0 -44L6 -19L16 -29L14 -3L39 -13L31 1L39 3L18 17L21 22L1 19L0 34Z"/><path d="M0 26V-32M0 16L28 -3M0 16L-26 -1" fill="none" stroke="#fff1be" opacity=".46"/>`
const autumn=`<g fill="var(--twig)">${branch}</g>${[[66,19,.51],[95,58,.64],[125,73,.75],[172,39,.65],[165,85,.52],[245,117,.87],[64,123,.6],[142,144,.86],[220,149,1],[181,178,.45],[274,172,.49],[114,209,.53],[35,184,.42]].map(([x,y,s],i)=>at(x,y,s,i*68,`<g fill="${['#e67e4d','#e9492c','#f7ba62'][i%3]}">${maple}</g>`)).join('')}`

const tuft=`<path fill="var(--reed)" d="M-57 0Q-59 -11 -32 -12Q-40 -28 -11 -22Q8 -39 28 -21Q48 -22 46 -11Q65 -10 60 0L38 4L14 -2L7 7L-8 3L-29 7L-32 -1Z"/>
 <path fill="#e2eef5" d="M-55 -6Q-51 -13 -34 -14Q-28 -28 -12 -24Q6 -42 28 -25Q43 -26 48 -14L34 -17L19 -10L4 -16L-12 -12L-20 -15Z"/>`
const winter=`<g fill="var(--twig)">${branch}<path d="M197 148Q140 132 84 162L58 157L90 157Q123 130 165 129ZM225 197L209 221L150 233L208 214L217 190Z"/></g>
 ${[[120,60,1],[171,53,.58],[97,144,1.1],[38,162,.64],[231,117,.77],[268,149,.52],[165,221,.97],[115,230,.63],[278,197,.61]].map(([x,y,s],i)=>at(x,y,s,i%2?8:-6,tuft)).join('')}`

export function flora(season){
 return `<svg aria-hidden="true" class="seasonPlant" viewBox="0 0 310 310">${[spring,summer,autumn,winter][season]}</svg>`
}
