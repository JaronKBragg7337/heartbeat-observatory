// The lie of the land. Same formulas as build/land.py. Everything here is in "map" metres: x along the road, y to the north, z up.
export const X0=-90,X1=1060;
export const ZONES=[
 {id:'harvest',name:'The woods',x0:X0,x1:142,start:[52,1.2,60]},{id:'sawmill',name:'The sawmill',x0:142,x1:349,start:[228,8,60]},{id:'drying',name:'The drying yard',x0:349,x1:495,start:[424,12.5,60]},
 {id:'workshop',name:'The chair shop',x0:495,x1:694,start:[540,11,55]},{id:'highway',name:'The highway',x0:694,x1:853,start:[748,-24.5,40]},{id:'store',name:'The store',x0:853,x1:X1,start:[923,14.5,90]}];
const BENDS=[[106,178,4,3.0],[324,374,-2,1.4],[472,518,2,1.2],[670,718,-2.4,1.5],[836,870,1.2,1.0]];
const PADS=[[4,-2,100,46],[180,-4,322,80],[376,-4,470,72],[520,-4,668,68],[720,-28,834,18],[872,-4,1026,64]];
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
export const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const bump=(x,a,b)=>x>a&&x<b?Math.sin(Math.PI*(x-a)/(b-a))**2:0;
export const cy=x=>{let s=0;for(const[a,b,k]of BENDS)s+=k*bump(x,a,b);return s;},cz=x=>{let s=0;for(const[a,b,,u]of BENDS)s+=u*bump(x,a,b);return s;};
export const win=(x,a,b,c,d)=>sm(a,b,x)*(1-sm(c,d,x));
export const rin=x=>2.4*win(x,690,724,832,862),rout=x=>3.4+.6*sm(100,122,x)+6.8*win(x,690,724,832,862),lane=x=>1.8+.2*sm(100,122,x)+6.35*win(x,690,724,832,862);
export const SCALE=17.6,laneTruck=x=>lane(x)+(SCALE-8.35)*win(x,733,752,794,815),laneCar=x=>lane(x)-3.75*win(x,690,724,832,862);
const hills=(x,y)=>2.6*Math.sin(x*.031+1.3)*Math.cos(y*.043+.4)+1.7*Math.sin(x*.067+y*.052)+.5*Math.sin(x*.17+2)*Math.sin(y*.19)+2.2;
export function ground(x,y){
 const dr=Math.abs(y-cy(x)),base=cz(x);let w=sm(9,34,dr),near=1e9;
 for(const[a,b,c,d]of PADS){const dx=Math.max(a-x,x-c,0),dy=Math.max(b-y,y-d,0);near=Math.min(near,Math.hypot(dx,dy));}
 w=Math.min(w,sm(1,26,near));const far=sm(60,120,Math.abs(y)),open=sm(650,720,x)*.72,ditch=-.35*Math.exp(-(((dr-6.8)/1.3)**2))*sm(.5,6,near);
 return base*(1-sm(8,40,dr))+hills(x,y)*w*(1-open)*(1+far*1.2)+ditch+.05*Math.sin(x*1.3)*Math.sin(y*1.7)*w;
}
// indoor floors sit a little above the ground
export function floor(x,y){
 const g=ground(x,y);
 if(x>601&&x<612.3&&y>28.4&&y<31.8)return .05+1.15*clamp((x-601)/7.4);
 if(x>949&&x<960.3&&y>30.2&&y<33.8)return .05+1.15*clamp((x-949)/4.95);
 if((x>231.5&&x<293.5&&y>25.5&&y<46.5)||(x>528&&x<612&&y>16&&y<44)||(x>900&&x<960&&y>24&&y<54))return .05;
 return g-.01;
}
