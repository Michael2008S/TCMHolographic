import * as T from 'three'
export function glow(anchor,tex,col,size){
  const spr=new T.Sprite(new T.SpriteMaterial({map:tex,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  spr.renderOrder=8;spr.scale.set(size,size,1);anchor.add(spr)
}

