// Display regions in the atlas pose. No assertion of anatomical contact.
export function pointLayers([x,y,z]){
 const lateral=Math.abs(x)
 let region,ids
 if(y<-.63&&z<=.073){
   region='踝部';ids=['legs','feet','calf','sole']
 }else if(y<-.71){
   region='足部';ids=['feet','sole','calf']
 }else if(y<-.32){
   region='小腿';ids=['legs','calf','lower']
 }else if(y>.58){
   region='头面';ids=['skull','jaw','ocular','torso','spine']
 }else if(lateral>.46&&y>-.1){
   region='腕手';ids=['hands','palm','arms','forearm']
 }else if(lateral>.245&&y>-.1){
   region='上肢';ids=['arms','upper','forearm','pelvis']
 }else if(y<.11){
   region='髋腿';ids=['pelvis','legs','lower','torso','spine']
 }else{
   region='躯干';ids=['torso','ribs','spine','upper','pelvis']
 }
 return {region,ids,side:x<0?'R':'L'}
}
