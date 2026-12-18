// One illustrative cycle. These phases are animation cues, not measured vital signs.
export function rhythm(seconds,{breathing=true,beating=true}={}){
  const phase=(seconds%4.8)/4.8,angle=phase*Math.PI*2
  const breath=(1-Math.cos(angle))/2
  const heart=(phase*6+.12*breath)%1
  const beat=Math.exp(-(((heart-.29)/(heart<.29?.105:.2))**2))
  return {cardiac:heart,breath:breathing?breath:0,beat:beating?beat:0,inhaling:breathing&&phase<.5}
}
