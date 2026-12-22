// The back wall of Shift: a sheet of liquid metal that never sits still. It was a mirror that only showed a blur.
import {THREE,U} from './stage.js';
export default async function(M){
 const z=M.info.zones.find(q=>q.id==='friend');if(!z)return{};const w=5.2,h=2.8,y=z.d-.055,c=Math.cos(z.r),s=Math.sin(z.r);
 const m=new THREE.ShaderMaterial({uniforms:{t:U.time,la:U.lamp,me:{value:new THREE.Vector2(99,99)}},vertexShader:'varying vec2 u;varying vec3 v;void main(){u=position.xy;vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:`varying vec2 u;varying vec3 v;uniform float t;uniform vec3 la;uniform vec2 me;
  float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
  float g(vec2 p){vec2 q=p+vec2(N(p*.7+t*.11),N(p*.7+7.-t*.09))*1.3;float a=N(q*.9+vec2(0.,t*.16))*1.1+N(q*2.1-vec2(t*.10,-t*.12))*.38;float d=length(p-me);a+=exp(-d*d*2.2)*.55+sin(d*9.-t*4.)*exp(-d*1.6)*.05;return a;}
  void main(){float e=.02,a=g(u);vec3 n=normalize(vec3((a-g(u+vec2(e,0.)))/e,(a-g(u+vec2(0.,e)))/e,1.25));vec3 R=reflect(normalize(v),n);
  float y=R.y*1.15+R.x*.18;vec3 c=mix(vec3(.05,.055,.07),vec3(.52,.55,.60),smoothstep(-.75,-.04,y));c=mix(c,vec3(.10,.11,.14),smoothstep(-.03,.03,y));c=mix(c,vec3(.93,.96,1.),smoothstep(.05,.62,y));c+=vec3(1.)*pow(max(0.,1.-abs(R.x+.32)*3.4),3.)*smoothstep(.1,.5,y)*.7;c+=vec3(.20,.32,.55)*pow(1.-max(n.z,0.),2.)*.5;
  vec2 b=vec2(2.6,1.4)-abs(u);c*=smoothstep(0.,.05,min(b.x,b.y))*.35+.65;gl_FragColor=vec4(c*(.45+la.r*.42),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(z.cx-y*s,z.z+1.9,-(z.cy+y*c));o.rotation.y=z.r;M.st.loose(o);M.st.s.add(o);
 // it leans toward you when you come close
 return{frame(){const dx=M.me.x-z.cx,dy=M.me.y-z.cy,lx=dx*c+dy*s,ly=-dx*s+dy*c;o.visible=Math.hypot(dx,dy)<34&&M.me.z<4;const n=Math.max(0,1-Math.abs(ly-y)/6);m.uniforms.me.value.set(n>0?Math.max(-2.4,Math.min(2.4,lx)):99,n>0?-.1+.2*Math.sin(M.t*.7):99);}};
}
