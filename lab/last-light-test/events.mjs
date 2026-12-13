// Public event ids are shared by the room and the race page.
export const circuits=Object.freeze({
  oval:{id:'oval',name:'Suncrest Oval',short:'Suncrest',laps:3},
  eight:{id:'eight',name:'Highline Eight',short:'Highline',laps:2}
});
export const validTrack=id=>typeof id==='string'&&Object.hasOwn(circuits,id);
export const circuit=id=>circuits[validTrack(id)?id:'oval'];
