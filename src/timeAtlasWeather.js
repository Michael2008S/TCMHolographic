const limits=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max
export function point(lat,lon){
 if(!limits(lat,-90,90)||!limits(lon,-180,180))throw Error('coordinates')
 return {lat:Math.round(lat*10)/10,lon:Math.round(lon*10)/10}
}
export function weatherUrl(request){
 if(request.provider==='hko')return 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=en'
 if(request.provider!=='grid')throw Error('provider')
 const {lat,lon}=point(request.lat,request.lon)
 return 'https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timeformat=unixtime'
}
export function measured(temp,rh,time,wind=null){
 if(!limits(temp,-100,70)||!limits(rh,0,100)||!limits(time,1,8640000000000000)||wind!==null&&!limits(wind,0,550))throw Error('value')
 return {temp,rh,time,wind}
}
export function decodeWeather(provider,r){
 if(provider==='hko'){
  const station=k=>r[k].data.find(x=>x.place==='Hong Kong Observatory')
  const t=station('temperature'),h=station('humidity')
  if(t.unit!=='C'||h.unit!=='percent'||r.temperature.recordTime!==r.humidity.recordTime)throw Error('station')
  return measured(t.value,h.value,Date.parse(r.temperature.recordTime))
 }
 const v=r.current,u=r.current_units
 if(provider!=='grid'||u.time!=='unixtime'||u.temperature_2m!=='°C'||u.relative_humidity_2m!=='%'||u.wind_speed_10m!=='km/h'||!Number.isInteger(v.time))throw Error('units')
 return measured(v.temperature_2m,v.relative_humidity_2m,v.time*1000,v.wind_speed_10m)
}
export async function fetchWeather(request,signal,fetchImpl=fetch){
 const response=await fetchImpl(weatherUrl(request),{signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'})
 if(!response.ok)throw Error('weather')
 return decodeWeather(request.provider,await response.json())
}
