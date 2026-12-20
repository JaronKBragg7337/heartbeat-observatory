(()=>{var cu=0,vc=1,hu=2;var Mc=1,pa=2,Qn=3,gi=0,Ze=1,dn=2,wi=0,is=1,bc=2,Sc=3,wc=4,uu=5,Oi=100,fu=101,du=102,pu=103,mu=104,gu=200,xu=201,_u=202,yu=203,Ho=204,Go=205,vu=206,Mu=207,bu=208,Su=209,wu=210,Tu=211,Eu=212,Au=213,Cu=214,ma=0,ga=1,xa=2,ss=3,_a=4,ya=5,va=6,Ma=7,Tc=0,Ru=1,Iu=2,Ti=0,Pu=1,Lu=2,Du=3,ba=4,Uu=5,Nu=6,Fu=7,hc="attached",Ou="detached",Ec=300,ls=301,cs=302,Qs=303,Sa=304,Zr=306,Hs=1e3,$n=1001,Wo=1002,fn=1003,Bu=1004;var Jr=1005;var Ye=1006,wa=1007;var Ei=1008;var Gn=1009,Ac=1010,Cc=1011,tr=1012,Ta=1013,Gi=1014,ln=1015,Wn=1016,Ea=1017,Aa=1018,er=1020,Rc=35902,Ic=35899,Pc=1021,Lc=1022,wn=1023,Gs=1026,nr=1027,Dc=1028,Ca=1029,Uc=1030,Ra=1031;var Ia=1033,$r=33776,Kr=33777,jr=33778,Qr=33779,Pa=35840,La=35841,Da=35842,Ua=35843,Na=36196,Fa=37492,Oa=37496,Ba=37808,za=37809,ka=37810,Va=37811,Ha=37812,Ga=37813,Wa=37814,Xa=37815,qa=37816,Ya=37817,Za=37818,Ja=37819,$a=37820,Ka=37821,ja=36492,Qa=36494,tl=36495,el=36283,nl=36284,il=36285,sl=36286;var br=2300,Xo=2301,Vo=2302,uc=2400,fc=2401,dc=2402;var zu=3200,ku=3201;var Nc=0,Vu=1,Ai="",Fe="srgb",xi="srgb-linear",Sr="linear",he="srgb";var ns=7680;var pc=519,Hu=512,Gu=513,Wu=514,Fc=515,Xu=516,qu=517,Yu=518,Zu=519,mc=35044;var Oc="300 es",Vn=2e3,wr=2001;var _i=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},je=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Dh=1234567,vr=Math.PI/180,Ws=180/Math.PI;function hs(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(je[i&255]+je[i>>8&255]+je[i>>16&255]+je[i>>24&255]+"-"+je[t&255]+je[t>>8&255]+"-"+je[t>>16&15|64]+je[t>>24&255]+"-"+je[e&63|128]+je[e>>8&255]+"-"+je[e>>16&255]+je[e>>24&255]+je[n&255]+je[n>>8&255]+je[n>>16&255]+je[n>>24&255]).toLowerCase()}function $t(i,t,e){return Math.max(t,Math.min(e,i))}function Bc(i,t){return(i%t+t)%t}function yd(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function vd(i,t,e){return i!==t?(e-i)/(t-i):0}function Mr(i,t,e){return(1-e)*i+e*t}function Md(i,t,e,n){return Mr(i,t,1-Math.exp(-e*n))}function bd(i,t=1){return t-Math.abs(Bc(i,t*2)-t)}function Sd(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function wd(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Td(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Ed(i,t){return i+Math.random()*(t-i)}function Ad(i){return i*(.5-Math.random())}function Cd(i){i!==void 0&&(Dh=i);let t=Dh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Rd(i){return i*vr}function Id(i){return i*Ws}function Pd(i){return(i&i-1)===0&&i!==0}function Ld(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Dd(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Ud(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),u=o((t+n)/2),h=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),m=o((n-t)/2);switch(s){case"XYX":i.set(a*u,c*h,c*d,a*l);break;case"YZY":i.set(c*d,a*u,c*h,a*l);break;case"ZXZ":i.set(c*h,c*d,a*u,a*l);break;case"XZX":i.set(a*u,c*m,c*f,a*l);break;case"YXY":i.set(c*f,a*u,c*m,a*l);break;case"ZYZ":i.set(c*m,c*f,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function zs(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function on(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var zc={DEG2RAD:vr,RAD2DEG:Ws,generateUUID:hs,clamp:$t,euclideanModulo:Bc,mapLinear:yd,inverseLerp:vd,lerp:Mr,damp:Md,pingpong:bd,smoothstep:Sd,smootherstep:wd,randInt:Td,randFloat:Ed,randFloatSpread:Ad,seededRandom:Cd,degToRad:Rd,radToDeg:Id,isPowerOfTwo:Pd,ceilPowerOfTwo:Ld,floorPowerOfTwo:Dd,setQuaternionFromProperEuler:Ud,normalize:on,denormalize:zs},Kt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Pn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],d=r[o+0],f=r[o+1],m=r[o+2],x=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=d,t[e+1]=f,t[e+2]=m,t[e+3]=x;return}if(h!==x||c!==d||l!==f||u!==m){let g=1-a,p=c*d+l*f+u*m+h*x,S=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let C=Math.sqrt(y),R=Math.atan2(C,p*S);g=Math.sin(g*R)/C,a=Math.sin(a*R)/C}let _=a*S;if(c=c*g+d*_,l=l*g+f*_,u=u*g+m*_,h=h*g+x*_,g===1-a){let C=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=C,l*=C,u*=C,h*=C}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],m=r[o+3];return t[e]=a*m+u*h+c*f-l*d,t[e+1]=c*m+u*d+l*h-a*f,t[e+2]=l*m+u*f+a*d-c*h,t[e+3]=u*m-a*h-c*d-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),h=a(r/2),d=c(n/2),f=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=d*u*h+l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h-d*f*m;break;case"YXZ":this._x=d*u*h+l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h+d*f*m;break;case"ZXY":this._x=d*u*h-l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h-d*f*m;break;case"ZYX":this._x=d*u*h-l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h+d*f*m;break;case"YZX":this._x=d*u*h+l*f*m,this._y=l*f*h+d*u*m,this._z=l*u*m-d*f*h,this._w=l*u*h-d*f*m;break;case"XZY":this._x=d*u*h-l*f*m,this._y=l*f*h-d*u*m,this._z=l*u*m+d*f*h,this._w=l*u*h+d*f*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],d=n+a+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs($t(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-e)*u)/l,d=Math.sin(e*u)/l;return this._w=o*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Uh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Uh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zl.copy(this).projectOnVector(t),this.sub(zl)}reflect(t){return this.sub(zl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},zl=new H,Uh=new Pn,Wt=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],d=n[2],f=n[5],m=n[8],x=s[0],g=s[3],p=s[6],S=s[1],y=s[4],_=s[7],C=s[2],R=s[5],T=s[8];return r[0]=o*x+a*S+c*C,r[3]=o*g+a*y+c*R,r[6]=o*p+a*_+c*T,r[1]=l*x+u*S+h*C,r[4]=l*g+u*y+h*R,r[7]=l*p+u*_+h*T,r[2]=d*x+f*S+m*C,r[5]=d*g+f*y+m*R,r[8]=d*p+f*_+m*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,d=a*c-u*r,f=l*r-o*c,m=e*h+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=h*x,t[1]=(s*l-u*n)*x,t[2]=(a*n-s*o)*x,t[3]=d*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=f*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(kl.makeScale(t,e)),this}rotate(t){return this.premultiply(kl.makeRotation(-t)),this}translate(t,e){return this.premultiply(kl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},kl=new Wt;function kc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Xs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ju(){let i=Xs("canvas");return i.style.display="block",i}var Nh={};function qs(i){i in Nh||(Nh[i]=!0,console.warn(i))}function $u(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Fh=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Oh=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Nd(){let i={enabled:!0,workingColorSpace:xi,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===he&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===he&&(s.r=ks(s.r),s.g=ks(s.g),s.b=ks(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ai?Sr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return qs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return qs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[xi]:{primaries:t,whitePoint:n,transfer:Sr,toXYZ:Fh,fromXYZ:Oh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Fe},outputColorSpaceConfig:{drawingBufferColorSpace:Fe}},[Fe]:{primaries:t,whitePoint:n,transfer:he,toXYZ:Fh,fromXYZ:Oh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Fe}}}),i}var ne=Nd();function mi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ks(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Es,qo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Es===void 0&&(Es=Xs("canvas")),Es.width=t.width,Es.height=t.height;let s=Es.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Es}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Xs("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=mi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(mi(e[n]/255)*255):e[n]=mi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Fd=0,Ys=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=hs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Vl(s[o].image)):r.push(Vl(s[o]))}else r=Vl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Vl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?qo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Od=0,Hl=new H,en=class i extends _i{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=$n,s=$n,r=Ye,o=Ei,a=wn,c=Gn,l=i.DEFAULT_ANISOTROPY,u=Ai){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Od++}),this.uuid=hs(),this.name="",this.source=new Ys(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Kt(0,0),this.repeat=new Kt(1,1),this.center=new Kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ec)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Hs:t.x=t.x-Math.floor(t.x);break;case $n:t.x=t.x<0?0:1;break;case Wo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Hs:t.y=t.y-Math.floor(t.y);break;case $n:t.y=t.y<0?0:1;break;case Wo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=Ec;en.DEFAULT_ANISOTROPY=1;var xe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],h=c[8],d=c[1],f=c[5],m=c[9],x=c[2],g=c[6],p=c[10];if(Math.abs(u-d)<.01&&Math.abs(h-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+x)<.1&&Math.abs(m+g)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(l+1)/2,_=(f+1)/2,C=(p+1)/2,R=(u+d)/4,T=(h+x)/4,A=(m+g)/4;return y>_&&y>C?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=R/n,r=T/n):_>C?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=R/s,r=A/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=T/r,s=A/r),this.set(n,s,r,e),this}let S=Math.sqrt((g-m)*(g-m)+(h-x)*(h-x)+(d-u)*(d-u));return Math.abs(S)<.001&&(S=1),this.x=(g-m)/S,this.y=(h-x)/S,this.z=(d-u)/S,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this.w=$t(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this.w=$t(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yo=class extends _i{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ye,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);let s={width:t,height:e,depth:n.depth},r=new en(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Ye,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ys(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kn=class extends Yo{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Tr=class extends en{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=fn,this.minFilter=fn,this.wrapR=$n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Zo=class extends en{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=fn,this.minFilter=fn,this.wrapR=$n,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var yi=class{constructor(t=new H(1/0,1/0,1/0),e=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Bn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Bn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Bn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Bn):Bn.fromBufferAttribute(r,o),Bn.applyMatrix4(t.matrixWorld),this.expandByPoint(Bn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),vo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),vo.copy(n.boundingBox)),vo.applyMatrix4(t.matrixWorld),this.union(vo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Bn),Bn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(mr),Mo.subVectors(this.max,mr),As.subVectors(t.a,mr),Cs.subVectors(t.b,mr),Rs.subVectors(t.c,mr),Ii.subVectors(Cs,As),Pi.subVectors(Rs,Cs),ji.subVectors(As,Rs);let e=[0,-Ii.z,Ii.y,0,-Pi.z,Pi.y,0,-ji.z,ji.y,Ii.z,0,-Ii.x,Pi.z,0,-Pi.x,ji.z,0,-ji.x,-Ii.y,Ii.x,0,-Pi.y,Pi.x,0,-ji.y,ji.x,0];return!Gl(e,As,Cs,Rs,Mo)||(e=[1,0,0,0,1,0,0,0,1],!Gl(e,As,Cs,Rs,Mo))?!1:(bo.crossVectors(Ii,Pi),e=[bo.x,bo.y,bo.z],Gl(e,As,Cs,Rs,Mo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Bn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Bn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(li),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},li=[new H,new H,new H,new H,new H,new H,new H,new H],Bn=new H,vo=new yi,As=new H,Cs=new H,Rs=new H,Ii=new H,Pi=new H,ji=new H,mr=new H,Mo=new H,bo=new H,Qi=new H;function Gl(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Qi.fromArray(i,r);let a=s.x*Math.abs(Qi.x)+s.y*Math.abs(Qi.y)+s.z*Math.abs(Qi.z),c=t.dot(Qi),l=e.dot(Qi),u=n.dot(Qi);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Bd=new yi,gr=new H,Wl=new H,vi=class{constructor(t=new H,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Bd.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gr.subVectors(t,this.center);let e=gr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(gr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Wl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gr.copy(t.center).add(Wl)),this.expandByPoint(gr.copy(t.center).sub(Wl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ci=new H,Xl=new H,So=new H,Li=new H,ql=new H,wo=new H,Yl=new H,Zs=class{constructor(t=new H,e=new H(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ci)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ci.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ci.copy(this.origin).addScaledVector(this.direction,e),ci.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Xl.copy(t).add(e).multiplyScalar(.5),So.copy(e).sub(t).normalize(),Li.copy(this.origin).sub(Xl);let r=t.distanceTo(e)*.5,o=-this.direction.dot(So),a=Li.dot(this.direction),c=-Li.dot(So),l=Li.lengthSq(),u=Math.abs(1-o*o),h,d,f,m;if(u>0)if(h=o*c-a,d=o*a-c,m=r*u,h>=0)if(d>=-m)if(d<=m){let x=1/u;h*=x,d*=x,f=h*(h+o*d+2*a)+d*(o*h+d+2*c)+l}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;else d<=-m?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l):d<=m?(h=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+d*(d+2*c)+l);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Xl).addScaledVector(So,d),f}intersectSphere(t,e){ci.subVectors(t.center,this.origin);let n=ci.dot(this.direction),s=ci.dot(ci)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-d.z)*h,c=(t.max.z-d.z)*h):(a=(t.max.z-d.z)*h,c=(t.min.z-d.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ci)!==null}intersectTriangle(t,e,n,s,r){ql.subVectors(e,t),wo.subVectors(n,t),Yl.crossVectors(ql,wo);let o=this.direction.dot(Yl),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Li.subVectors(this.origin,t);let c=a*this.direction.dot(wo.crossVectors(Li,wo));if(c<0)return null;let l=a*this.direction.dot(ql.cross(Li));if(l<0||c+l>o)return null;let u=-a*Li.dot(Yl);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ee=class i{constructor(t,e,n,s,r,o,a,c,l,u,h,d,f,m,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,u,h,d,f,m,x,g)}set(t,e,n,s,r,o,a,c,l,u,h,d,f,m,x,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=u,p[10]=h,p[14]=d,p[3]=f,p[7]=m,p[11]=x,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Is.setFromMatrixColumn(t,0).length(),r=1/Is.setFromMatrixColumn(t,1).length(),o=1/Is.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let d=o*u,f=o*h,m=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=f+m*l,e[5]=d-x*l,e[9]=-a*c,e[2]=x-d*l,e[6]=m+f*l,e[10]=o*c}else if(t.order==="YXZ"){let d=c*u,f=c*h,m=l*u,x=l*h;e[0]=d+x*a,e[4]=m*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=f*a-m,e[6]=x+d*a,e[10]=o*c}else if(t.order==="ZXY"){let d=c*u,f=c*h,m=l*u,x=l*h;e[0]=d-x*a,e[4]=-o*h,e[8]=m+f*a,e[1]=f+m*a,e[5]=o*u,e[9]=x-d*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let d=o*u,f=o*h,m=a*u,x=a*h;e[0]=c*u,e[4]=m*l-f,e[8]=d*l+x,e[1]=c*h,e[5]=x*l+d,e[9]=f*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let d=o*c,f=o*l,m=a*c,x=a*l;e[0]=c*u,e[4]=x-d*h,e[8]=m*h+f,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=f*h+m,e[10]=d-x*h}else if(t.order==="XZY"){let d=o*c,f=o*l,m=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=d*h+x,e[5]=o*u,e[9]=f*h-m,e[2]=m*h-f,e[6]=a*u,e[10]=x*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(zd,t,kd)}lookAt(t,e,n){let s=this.elements;return yn.subVectors(t,e),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),Di.crossVectors(n,yn),Di.lengthSq()===0&&(Math.abs(n.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),Di.crossVectors(n,yn)),Di.normalize(),To.crossVectors(yn,Di),s[0]=Di.x,s[4]=To.x,s[8]=yn.x,s[1]=Di.y,s[5]=To.y,s[9]=yn.y,s[2]=Di.z,s[6]=To.z,s[10]=yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],d=n[9],f=n[13],m=n[2],x=n[6],g=n[10],p=n[14],S=n[3],y=n[7],_=n[11],C=n[15],R=s[0],T=s[4],A=s[8],M=s[12],v=s[1],b=s[5],D=s[9],B=s[13],z=s[2],U=s[6],F=s[10],K=s[14],G=s[3],Z=s[7],N=s[11],et=s[15];return r[0]=o*R+a*v+c*z+l*G,r[4]=o*T+a*b+c*U+l*Z,r[8]=o*A+a*D+c*F+l*N,r[12]=o*M+a*B+c*K+l*et,r[1]=u*R+h*v+d*z+f*G,r[5]=u*T+h*b+d*U+f*Z,r[9]=u*A+h*D+d*F+f*N,r[13]=u*M+h*B+d*K+f*et,r[2]=m*R+x*v+g*z+p*G,r[6]=m*T+x*b+g*U+p*Z,r[10]=m*A+x*D+g*F+p*N,r[14]=m*M+x*B+g*K+p*et,r[3]=S*R+y*v+_*z+C*G,r[7]=S*T+y*b+_*U+C*Z,r[11]=S*A+y*D+_*F+C*N,r[15]=S*M+y*B+_*K+C*et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],d=t[10],f=t[14],m=t[3],x=t[7],g=t[11],p=t[15];return m*(+r*c*h-s*l*h-r*a*d+n*l*d+s*a*f-n*c*f)+x*(+e*c*f-e*l*d+r*o*d-s*o*f+s*l*u-r*c*u)+g*(+e*l*h-e*a*f-r*o*h+n*o*f+r*a*u-n*l*u)+p*(-s*a*u-e*c*h+e*a*d+s*o*h-n*o*d+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],d=t[10],f=t[11],m=t[12],x=t[13],g=t[14],p=t[15],S=h*g*l-x*d*l+x*c*f-a*g*f-h*c*p+a*d*p,y=m*d*l-u*g*l-m*c*f+o*g*f+u*c*p-o*d*p,_=u*x*l-m*h*l+m*a*f-o*x*f-u*a*p+o*h*p,C=m*h*c-u*x*c-m*a*d+o*x*d+u*a*g-o*h*g,R=e*S+n*y+s*_+r*C;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/R;return t[0]=S*T,t[1]=(x*d*r-h*g*r-x*s*f+n*g*f+h*s*p-n*d*p)*T,t[2]=(a*g*r-x*c*r+x*s*l-n*g*l-a*s*p+n*c*p)*T,t[3]=(h*c*r-a*d*r-h*s*l+n*d*l+a*s*f-n*c*f)*T,t[4]=y*T,t[5]=(u*g*r-m*d*r+m*s*f-e*g*f-u*s*p+e*d*p)*T,t[6]=(m*c*r-o*g*r-m*s*l+e*g*l+o*s*p-e*c*p)*T,t[7]=(o*d*r-u*c*r+u*s*l-e*d*l-o*s*f+e*c*f)*T,t[8]=_*T,t[9]=(m*h*r-u*x*r-m*n*f+e*x*f+u*n*p-e*h*p)*T,t[10]=(o*x*r-m*a*r+m*n*l-e*x*l-o*n*p+e*a*p)*T,t[11]=(u*a*r-o*h*r-u*n*l+e*h*l+o*n*f-e*a*f)*T,t[12]=C*T,t[13]=(u*x*s-m*h*s+m*n*d-e*x*d-u*n*g+e*h*g)*T,t[14]=(m*a*s-o*x*s-m*n*c+e*x*c+o*n*g-e*a*g)*T,t[15]=(o*h*s-u*a*s+u*n*c-e*h*c-o*n*d+e*a*d)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,d=r*l,f=r*u,m=r*h,x=o*u,g=o*h,p=a*h,S=c*l,y=c*u,_=c*h,C=n.x,R=n.y,T=n.z;return s[0]=(1-(x+p))*C,s[1]=(f+_)*C,s[2]=(m-y)*C,s[3]=0,s[4]=(f-_)*R,s[5]=(1-(d+p))*R,s[6]=(g+S)*R,s[7]=0,s[8]=(m+y)*T,s[9]=(g-S)*T,s[10]=(1-(d+x))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Is.set(s[0],s[1],s[2]).length(),o=Is.set(s[4],s[5],s[6]).length(),a=Is.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],zn.copy(this);let l=1/r,u=1/o,h=1/a;return zn.elements[0]*=l,zn.elements[1]*=l,zn.elements[2]*=l,zn.elements[4]*=u,zn.elements[5]*=u,zn.elements[6]*=u,zn.elements[8]*=h,zn.elements[9]*=h,zn.elements[10]*=h,e.setFromRotationMatrix(zn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Vn,c=!1){let l=this.elements,u=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),m,x;if(c)m=r/(o-r),x=o*r/(o-r);else if(a===Vn)m=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===wr)m=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Vn,c=!1){let l=this.elements,u=2/(e-t),h=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s),m,x;if(c)m=1/(o-r),x=o/(o-r);else if(a===Vn)m=-2/(o-r),x=-(o+r)/(o-r);else if(a===wr)m=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Is=new H,zn=new ee,zd=new H(0,0,0),kd=new H(1,1,1),Di=new H,To=new H,yn=new H,Bh=new ee,zh=new Pn,Mn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin($t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-$t(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin($t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-$t(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin($t(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-$t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Bh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Bh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return zh.setFromEuler(this),this.setFromQuaternion(zh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mn.DEFAULT_ORDER="XYZ";var Er=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Vd=0,kh=new H,Ps=new Pn,hi=new ee,Eo=new H,xr=new H,Hd=new H,Gd=new Pn,Vh=new H(1,0,0),Hh=new H(0,1,0),Gh=new H(0,0,1),Wh={type:"added"},Wd={type:"removed"},Ls={type:"childadded",child:null},Zl={type:"childremoved",child:null},We=class i extends _i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vd++}),this.uuid=hs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new H,e=new Mn,n=new Pn,s=new H(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ee},normalMatrix:{value:new Wt}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Er,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(t,e){return Ps.setFromAxisAngle(t,e),this.quaternion.premultiply(Ps),this}rotateX(t){return this.rotateOnAxis(Vh,t)}rotateY(t){return this.rotateOnAxis(Hh,t)}rotateZ(t){return this.rotateOnAxis(Gh,t)}translateOnAxis(t,e){return kh.copy(t).applyQuaternion(this.quaternion),this.position.add(kh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Vh,t)}translateY(t){return this.translateOnAxis(Hh,t)}translateZ(t){return this.translateOnAxis(Gh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Eo.copy(t):Eo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(xr,Eo,this.up):hi.lookAt(Eo,xr,this.up),this.quaternion.setFromRotationMatrix(hi),s&&(hi.extractRotation(s.matrixWorld),Ps.setFromRotationMatrix(hi),this.quaternion.premultiply(Ps.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Wh),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Wd),Zl.child=t,this.dispatchEvent(Zl),Zl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hi.multiply(t.parent.matrixWorld)),t.applyMatrix4(hi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Wh),Ls.child=t,this.dispatchEvent(Ls),Ls.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,t,Hd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xr,Gd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),d=o(t.skeletons),f=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};We.DEFAULT_UP=new H(0,1,0);We.DEFAULT_MATRIX_AUTO_UPDATE=!0;We.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var kn=new H,ui=new H,Jl=new H,fi=new H,Ds=new H,Us=new H,Xh=new H,$l=new H,Kl=new H,jl=new H,Ql=new xe,tc=new xe,ec=new xe,Fi=class i{constructor(t=new H,e=new H,n=new H){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),kn.subVectors(t,e),s.cross(kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){kn.subVectors(s,e),ui.subVectors(n,e),Jl.subVectors(t,e);let o=kn.dot(kn),a=kn.dot(ui),c=kn.dot(Jl),l=ui.dot(ui),u=ui.dot(Jl),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(l*c-a*u)*d,m=(o*u-a*c)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,fi)===null?!1:fi.x>=0&&fi.y>=0&&fi.x+fi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,fi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,fi.x),c.addScaledVector(o,fi.y),c.addScaledVector(a,fi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return Ql.setScalar(0),tc.setScalar(0),ec.setScalar(0),Ql.fromBufferAttribute(t,e),tc.fromBufferAttribute(t,n),ec.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Ql,r.x),o.addScaledVector(tc,r.y),o.addScaledVector(ec,r.z),o}static isFrontFacing(t,e,n,s){return kn.subVectors(n,e),ui.subVectors(t,e),kn.cross(ui).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return kn.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),kn.cross(ui).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Ds.subVectors(s,n),Us.subVectors(r,n),$l.subVectors(t,n);let c=Ds.dot($l),l=Us.dot($l);if(c<=0&&l<=0)return e.copy(n);Kl.subVectors(t,s);let u=Ds.dot(Kl),h=Us.dot(Kl);if(u>=0&&h<=u)return e.copy(s);let d=c*h-u*l;if(d<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(Ds,o);jl.subVectors(t,r);let f=Ds.dot(jl),m=Us.dot(jl);if(m>=0&&f<=m)return e.copy(r);let x=f*l-c*m;if(x<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(Us,a);let g=u*m-f*h;if(g<=0&&h-u>=0&&f-m>=0)return Xh.subVectors(r,s),a=(h-u)/(h-u+(f-m)),e.copy(s).addScaledVector(Xh,a);let p=1/(g+x+d);return o=x*p,a=d*p,e.copy(n).addScaledVector(Ds,o).addScaledVector(Us,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ui={h:0,s:0,l:0},Ao={h:0,s:0,l:0};function nc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Gt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Fe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ne.workingColorSpace){if(t=Bc(t,1),e=$t(e,0,1),n=$t(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=nc(o,r,t+1/3),this.g=nc(o,r,t),this.b=nc(o,r,t-1/3)}return ne.colorSpaceToWorking(this,s),this}setStyle(t,e=Fe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Fe){let n=Ku[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=mi(t.r),this.g=mi(t.g),this.b=mi(t.b),this}copyLinearToSRGB(t){return this.r=ks(t.r),this.g=ks(t.g),this.b=ks(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Fe){return ne.workingToColorSpace(Qe.copy(this),t),Math.round($t(Qe.r*255,0,255))*65536+Math.round($t(Qe.g*255,0,255))*256+Math.round($t(Qe.b*255,0,255))}getHexString(t=Fe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.workingToColorSpace(Qe.copy(this),e);let n=Qe.r,s=Qe.g,r=Qe.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=ne.workingColorSpace){return ne.workingToColorSpace(Qe.copy(this),e),t.r=Qe.r,t.g=Qe.g,t.b=Qe.b,t}getStyle(t=Fe){ne.workingToColorSpace(Qe.copy(this),t);let e=Qe.r,n=Qe.g,s=Qe.b;return t!==Fe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ui),this.setHSL(Ui.h+t,Ui.s+e,Ui.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ui),t.getHSL(Ao);let n=Mr(Ui.h,Ao.h,e),s=Mr(Ui.s,Ao.s,e),r=Mr(Ui.l,Ao.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Qe=new Gt;Gt.NAMES=Ku;var Xd=0,Mi=class extends _i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xd++}),this.uuid=hs(),this.name="",this.type="Material",this.blending=is,this.side=gi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ho,this.blendDst=Go,this.blendEquation=Oi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ns,this.stencilZFail=ns,this.stencilZPass=ns,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==is&&(n.blending=this.blending),this.side!==gi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ho&&(n.blendSrc=this.blendSrc),this.blendDst!==Go&&(n.blendDst=this.blendDst),this.blendEquation!==Oi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ss&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==pc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ns&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ns&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ns&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},bn=class extends Mi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=Tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},pi=qd();function qd(){let i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,s[c]=-l-1,s[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,s[c]=13,s[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,u=0;for(;(l&8388608)===0;)l<<=1,u-=8388608;l&=-8388609,u+=947912704,r[c]=l|u}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(a[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function Yd(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=$t(i,-65504,65504),pi.floatView[0]=i;let t=pi.uint32View[0],e=t>>23&511;return pi.baseTable[e]+((t&8388607)>>pi.shiftTable[e])}function Zd(i){let t=i>>10;return pi.uint32View[0]=pi.mantissaTable[pi.offsetTable[t]+(i&1023)]+pi.exponentTable[t],pi.floatView[0]}var Bi=class{static toHalfFloat(t){return Yd(t)}static fromHalfFloat(t){return Zd(t)}},Ue=new H,Co=new Kt,Jd=0,an=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Jd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=mc,this.updateRanges=[],this.gpuType=ln,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Co.fromBufferAttribute(this,e),Co.applyMatrix3(t),this.setXY(e,Co.x,Co.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix3(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyMatrix4(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.applyNormalMatrix(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ue.fromBufferAttribute(this,e),Ue.transformDirection(t),this.setXYZ(e,Ue.x,Ue.y,Ue.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=zs(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=on(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=zs(e,this.array)),e}setX(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=zs(e,this.array)),e}setY(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=zs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=zs(e,this.array)),e}setW(t,e){return this.normalized&&(e=on(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array),s=on(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=on(e,this.array),n=on(n,this.array),s=on(s,this.array),r=on(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==mc&&(t.usage=this.usage),t}};var rs=class extends an{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ar=class extends an{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ie=class extends an{constructor(t,e,n){super(new Float32Array(t),e,n)}},$d=0,In=new ee,ic=new We,Ns=new H,vn=new yi,_r=new yi,Ge=new H,Xe=class i extends _i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=hs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(kc(t)?Ar:rs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return In.makeRotationFromQuaternion(t),this.applyMatrix4(In),this}rotateX(t){return In.makeRotationX(t),this.applyMatrix4(In),this}rotateY(t){return In.makeRotationY(t),this.applyMatrix4(In),this}rotateZ(t){return In.makeRotationZ(t),this.applyMatrix4(In),this}translate(t,e,n){return In.makeTranslation(t,e,n),this.applyMatrix4(In),this}scale(t,e,n){return In.makeScale(t,e,n),this.applyMatrix4(In),this}lookAt(t){return ic.lookAt(t),ic.updateMatrix(),this.applyMatrix4(ic.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ns).negate(),this.translate(Ns.x,Ns.y,Ns.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ie(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new yi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];vn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ge.addVectors(this.boundingBox.min,vn.min),this.boundingBox.expandByPoint(Ge),Ge.addVectors(this.boundingBox.max,vn.max),this.boundingBox.expandByPoint(Ge)):(this.boundingBox.expandByPoint(vn.min),this.boundingBox.expandByPoint(vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new H,1/0);return}if(t){let n=this.boundingSphere.center;if(vn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];_r.setFromBufferAttribute(a),this.morphTargetsRelative?(Ge.addVectors(vn.min,_r.min),vn.expandByPoint(Ge),Ge.addVectors(vn.max,_r.max),vn.expandByPoint(Ge)):(vn.expandByPoint(_r.min),vn.expandByPoint(_r.max))}vn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ge.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ge));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)Ge.fromBufferAttribute(a,l),c&&(Ns.fromBufferAttribute(t,l),Ge.add(Ns)),s=Math.max(s,n.distanceToSquared(Ge))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new an(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let A=0;A<n.count;A++)a[A]=new H,c[A]=new H;let l=new H,u=new H,h=new H,d=new Kt,f=new Kt,m=new Kt,x=new H,g=new H;function p(A,M,v){l.fromBufferAttribute(n,A),u.fromBufferAttribute(n,M),h.fromBufferAttribute(n,v),d.fromBufferAttribute(r,A),f.fromBufferAttribute(r,M),m.fromBufferAttribute(r,v),u.sub(l),h.sub(l),f.sub(d),m.sub(d);let b=1/(f.x*m.y-m.x*f.y);isFinite(b)&&(x.copy(u).multiplyScalar(m.y).addScaledVector(h,-f.y).multiplyScalar(b),g.copy(h).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(b),a[A].add(x),a[M].add(x),a[v].add(x),c[A].add(g),c[M].add(g),c[v].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let A=0,M=S.length;A<M;++A){let v=S[A],b=v.start,D=v.count;for(let B=b,z=b+D;B<z;B+=3)p(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let y=new H,_=new H,C=new H,R=new H;function T(A){C.fromBufferAttribute(s,A),R.copy(C);let M=a[A];y.copy(M),y.sub(C.multiplyScalar(C.dot(M))).normalize(),_.crossVectors(R,M);let b=_.dot(c[A])<0?-1:1;o.setXYZW(A,y.x,y.y,y.z,b)}for(let A=0,M=S.length;A<M;++A){let v=S[A],b=v.start,D=v.count;for(let B=b,z=b+D;B<z;B+=3)T(t.getX(B+0)),T(t.getX(B+1)),T(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new an(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new H,r=new H,o=new H,a=new H,c=new H,l=new H,u=new H,h=new H;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,g),a.add(u),c.add(u),l.add(u),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ge.fromBufferAttribute(t,e),Ge.normalize(),t.setXYZ(e,Ge.x,Ge.y,Ge.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,d=new l.constructor(c.length*u),f=0,m=0;for(let x=0,g=c.length;x<g;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*u;for(let p=0;p<u;p++)d[m++]=l[f++]}return new an(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let d=l[u],f=t(d,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,d=l.length;h<d;h++){let f=l[h];u.push(f.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},qh=new ee,ts=new Zs,Ro=new vi,Yh=new H,Io=new H,Po=new H,Lo=new H,sc=new H,Do=new H,Zh=new H,Uo=new H,Ne=class extends We{constructor(t=new Xe,e=new bn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Do.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(sc.fromBufferAttribute(h,t),o?Do.addScaledVector(sc,u):Do.addScaledVector(sc.sub(e),u))}e.add(Do)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ro.copy(n.boundingSphere),Ro.applyMatrix4(r),ts.copy(t.ray).recast(t.near),!(Ro.containsPoint(ts.origin)===!1&&(ts.intersectSphere(Ro,Yh)===null||ts.origin.distanceToSquared(Yh)>(t.far-t.near)**2))&&(qh.copy(r).invert(),ts.copy(t.ray).applyMatrix4(qh),!(n.boundingBox!==null&&ts.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ts)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=o[g.materialIndex],S=Math.max(g.start,f.start),y=Math.min(a.count,Math.min(g.start+g.count,f.start+f.count));for(let _=S,C=y;_<C;_+=3){let R=a.getX(_),T=a.getX(_+1),A=a.getX(_+2);s=No(this,p,t,n,l,u,h,R,T,A),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let g=m,p=x;g<p;g+=3){let S=a.getX(g),y=a.getX(g+1),_=a.getX(g+2);s=No(this,o,t,n,l,u,h,S,y,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=o[g.materialIndex],S=Math.max(g.start,f.start),y=Math.min(c.count,Math.min(g.start+g.count,f.start+f.count));for(let _=S,C=y;_<C;_+=3){let R=_,T=_+1,A=_+2;s=No(this,p,t,n,l,u,h,R,T,A),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let g=m,p=x;g<p;g+=3){let S=g,y=g+1,_=g+2;s=No(this,o,t,n,l,u,h,S,y,_),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Kd(i,t,e,n,s,r,o,a){let c;if(t.side===Ze?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===gi,a),c===null)return null;Uo.copy(a),Uo.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Uo);return l<e.near||l>e.far?null:{distance:l,point:Uo.clone(),object:i}}function No(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Io),i.getVertexPosition(c,Po),i.getVertexPosition(l,Lo);let u=Kd(i,t,e,n,Io,Po,Lo,Zh);if(u){let h=new H;Fi.getBarycoord(Zh,Io,Po,Lo,h),s&&(u.uv=Fi.getInterpolatedAttribute(s,a,c,l,h,new Kt)),r&&(u.uv1=Fi.getInterpolatedAttribute(r,a,c,l,h,new Kt)),o&&(u.normal=Fi.getInterpolatedAttribute(o,a,c,l,h,new H),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new H,materialIndex:0};Fi.getNormal(Io,Po,Lo,d.normal),u.face=d,u.barycoord=h}return u}var Ln=class i extends Xe{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ie(l,3)),this.setAttribute("normal",new ie(u,3)),this.setAttribute("uv",new ie(h,2));function m(x,g,p,S,y,_,C,R,T,A,M){let v=_/T,b=C/A,D=_/2,B=C/2,z=R/2,U=T+1,F=A+1,K=0,G=0,Z=new H;for(let N=0;N<F;N++){let et=N*b-B;for(let P=0;P<U;P++){let j=P*v-D;Z[x]=j*S,Z[g]=et*y,Z[p]=z,l.push(Z.x,Z.y,Z.z),Z[x]=0,Z[g]=0,Z[p]=R>0?1:-1,u.push(Z.x,Z.y,Z.z),h.push(P/T),h.push(1-N/A),K+=1}}for(let N=0;N<A;N++)for(let et=0;et<T;et++){let P=d+et+U*N,j=d+et+U*(N+1),ut=d+(et+1)+U*(N+1),lt=d+(et+1)+U*N;c.push(P,j,lt),c.push(j,ut,lt),G+=6}a.addGroup(f,G,M),f+=G,d+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function us(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function nn(i){let t={};for(let e=0;e<i.length;e++){let n=us(i[e]);for(let s in n)t[s]=n[s]}return t}function jd(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Vc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var ju={clone:us,merge:nn},Qd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Hn=class extends Mi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qd,this.fragmentShader=tp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=us(t.uniforms),this.uniformsGroups=jd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Cr=class extends We{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=Vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ni=new H,Jh=new Kt,$h=new Kt,tn=class extends Cr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ws*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(vr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ws*2*Math.atan(Math.tan(vr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Ni.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ni.x,Ni.y).multiplyScalar(-t/Ni.z),Ni.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ni.x,Ni.y).multiplyScalar(-t/Ni.z)}getViewSize(t,e){return this.getViewBounds(t,Jh,$h),e.subVectors($h,Jh)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(vr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Fs=-90,Os=1,Jo=class extends We{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new tn(Fs,Os,t,e);s.layers=this.layers,this.add(s);let r=new tn(Fs,Os,t,e);r.layers=this.layers,this.add(r);let o=new tn(Fs,Os,t,e);o.layers=this.layers,this.add(o);let a=new tn(Fs,Os,t,e);a.layers=this.layers,this.add(a);let c=new tn(Fs,Os,t,e);c.layers=this.layers,this.add(c);let l=new tn(Fs,Os,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===wr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Rr=class extends en{constructor(t=[],e=ls,n,s,r,o,a,c,l,u){super(t,e,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},$o=class extends Kn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Rr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ln(5,5,5),r=new Hn({name:"CubemapFromEquirect",uniforms:us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ze,blending:wi});r.uniforms.tEquirect.value=e;let o=new Ne(s,r),a=e.minFilter;return e.minFilter===Ei&&(e.minFilter=Ye),new Jo(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Le=class extends We{constructor(){super(),this.isGroup=!0,this.type="Group"}},ep={type:"move"},Js=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),p=this._getHandJoint(l,x);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,m=.005;l.inputState.pinching&&d>f+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=f-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ep)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Le;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Ir=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Gt(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Pr=class extends We{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mn,this.environmentIntensity=1,this.environmentRotation=new Mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Kh=new H,jh=new xe,Qh=new xe,np=new H,tu=new ee,Fo=new H,rc=new vi,eu=new ee,oc=new Zs,os=class extends Ne{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=hc,this.bindMatrix=new ee,this.bindMatrixInverse=new ee,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new yi),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Fo),this.boundingBox.expandByPoint(Fo)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new vi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Fo),this.boundingSphere.expandByPoint(Fo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),rc.copy(this.boundingSphere),rc.applyMatrix4(s),t.ray.intersectsSphere(rc)!==!1&&(eu.copy(s).invert(),oc.copy(t.ray).applyMatrix4(eu),!(this.boundingBox!==null&&oc.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,oc)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new xe,e=this.geometry.attributes.skinWeight;for(let n=0,s=e.count;n<s;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===hc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Ou?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,s=this.geometry;jh.fromBufferAttribute(s.attributes.skinIndex,t),Qh.fromBufferAttribute(s.attributes.skinWeight,t),Kh.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let o=Qh.getComponent(r);if(o!==0){let a=jh.getComponent(r);tu.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),e.addScaledVector(np.copy(Kh).applyMatrix4(tu),o)}}return e.applyMatrix4(this.bindMatrixInverse)}},$s=class extends We{constructor(){super(),this.isBone=!0,this.type="Bone"}},Lr=class extends en{constructor(t=null,e=1,n=1,s,r,o,a,c,l=fn,u=fn,h,d){super(null,o,a,c,l,u,s,r,h,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},nu=new ee,ip=new ee,Dr=class i{constructor(t=[],e=[]){this.uuid=hs(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new ee)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new ee;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=t.length;r<o;r++){let a=t[r]?t[r].matrixWorld:ip;nu.multiplyMatrices(a,e[r]),nu.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Lr(e,t,t,wn,ln);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let s=this.bones[e];if(s.name===t)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,s=t.bones.length;n<s;n++){let r=t.bones[n],o=e[r];o===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),o=new $s),this.bones.push(o),this.boneInverses.push(new ee().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let s=0,r=e.length;s<r;s++){let o=e[s];t.bones.push(o.uuid);let a=n[s];t.boneInverses.push(a.toArray())}return t}};var ac=new H,sp=new H,rp=new Wt,Jn=class{constructor(t=new H(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ac.subVectors(n,e).cross(sp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(ac),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||rp.getNormalMatrix(t),s=this.coplanarPoint(ac).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},es=new vi,op=new Kt(.5,.5),Oo=new H,Ks=class{constructor(t=new Jn,e=new Jn,n=new Jn,s=new Jn,r=new Jn,o=new Jn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Vn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],h=r[5],d=r[6],f=r[7],m=r[8],x=r[9],g=r[10],p=r[11],S=r[12],y=r[13],_=r[14],C=r[15];if(s[0].setComponents(l-o,f-u,p-m,C-S).normalize(),s[1].setComponents(l+o,f+u,p+m,C+S).normalize(),s[2].setComponents(l+a,f+h,p+x,C+y).normalize(),s[3].setComponents(l-a,f-h,p-x,C-y).normalize(),n)s[4].setComponents(c,d,g,_).normalize(),s[5].setComponents(l-c,f-d,p-g,C-_).normalize();else if(s[4].setComponents(l-c,f-d,p-g,C-_).normalize(),e===Vn)s[5].setComponents(l+c,f+d,p+g,C+_).normalize();else if(e===wr)s[5].setComponents(c,d,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(es)}intersectsSprite(t){es.center.set(0,0,0);let e=op.distanceTo(t.center);return es.radius=.7071067811865476+e,es.applyMatrix4(t.matrixWorld),this.intersectsSphere(es)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Oo.x=s.normal.x>0?t.max.x:t.min.x,Oo.y=s.normal.y>0?t.max.y:t.min.y,Oo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Oo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Ur=class extends Mi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Gt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ko=new H,jo=new H,iu=new ee,yr=new Zs,Bo=new vi,lc=new H,su=new H,Qo=class extends We{constructor(t=new Xe,e=new Ur){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ko.fromBufferAttribute(e,s-1),jo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ko.distanceTo(jo);t.setAttribute("lineDistance",new ie(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Bo.copy(n.boundingSphere),Bo.applyMatrix4(s),Bo.radius+=r,t.ray.intersectsSphere(Bo)===!1)return;iu.copy(s).invert(),yr.copy(t.ray).applyMatrix4(iu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let x=f,g=m-1;x<g;x+=l){let p=u.getX(x),S=u.getX(x+1),y=zo(this,t,yr,c,p,S,x);y&&e.push(y)}if(this.isLineLoop){let x=u.getX(m-1),g=u.getX(f),p=zo(this,t,yr,c,x,g,m-1);p&&e.push(p)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let x=f,g=m-1;x<g;x+=l){let p=zo(this,t,yr,c,x,x+1,x);p&&e.push(p)}if(this.isLineLoop){let x=zo(this,t,yr,c,m-1,f,m-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function zo(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(Ko.fromBufferAttribute(a,s),jo.fromBufferAttribute(a,r),e.distanceSqToSegment(Ko,jo,lc,su)>n)return;lc.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(lc);if(!(l<t.near||l>t.far))return{distance:l,point:su.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var ru=new H,ou=new H,ta=class extends Qo{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)ru.fromBufferAttribute(e,s),ou.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+ru.distanceTo(ou);t.setAttribute("lineDistance",new ie(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Nr=class extends en{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Fr=class extends en{constructor(t,e,n=Gi,s,r,o,a=fn,c=fn,l,u=Gs,h=1){if(u!==Gs&&u!==nr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:h};super(d,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ys(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Or=class extends en{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}};var Br=class i extends Xe{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new H,u=new Kt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,d=3;h<=e;h++,d+=3){let f=n+h/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[d]/t+1)/2,u.y=(o[d+1]/t+1)/2,c.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ie(o,3)),this.setAttribute("normal",new ie(a,3)),this.setAttribute("uv",new ie(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},jn=class i extends Xe{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],d=[],f=[],m=0,x=[],g=n/2,p=0;S(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new ie(h,3)),this.setAttribute("normal",new ie(d,3)),this.setAttribute("uv",new ie(f,2));function S(){let _=new H,C=new H,R=0,T=(e-t)/n;for(let A=0;A<=r;A++){let M=[],v=A/r,b=v*(e-t)+t;for(let D=0;D<=s;D++){let B=D/s,z=B*c+a,U=Math.sin(z),F=Math.cos(z);C.x=b*U,C.y=-v*n+g,C.z=b*F,h.push(C.x,C.y,C.z),_.set(U,T,F).normalize(),d.push(_.x,_.y,_.z),f.push(B,1-v),M.push(m++)}x.push(M)}for(let A=0;A<s;A++)for(let M=0;M<r;M++){let v=x[M][A],b=x[M+1][A],D=x[M+1][A+1],B=x[M][A+1];(t>0||M!==0)&&(u.push(v,b,B),R+=3),(e>0||M!==r-1)&&(u.push(b,D,B),R+=3)}l.addGroup(p,R,0),p+=R}function y(_){let C=m,R=new Kt,T=new H,A=0,M=_===!0?t:e,v=_===!0?1:-1;for(let D=1;D<=s;D++)h.push(0,g*v,0),d.push(0,v,0),f.push(.5,.5),m++;let b=m;for(let D=0;D<=s;D++){let z=D/s*c+a,U=Math.cos(z),F=Math.sin(z);T.x=M*F,T.y=g*v,T.z=M*U,h.push(T.x,T.y,T.z),d.push(0,v,0),R.x=U*.5+.5,R.y=F*.5*v+.5,f.push(R.x,R.y),m++}for(let D=0;D<s;D++){let B=C+D,z=b+D;_===!0?u.push(z,z+1,B):u.push(z+1,z,B),A+=3}l.addGroup(p,A,_===!0?1:2),p+=A}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var bi=class i extends Xe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,h=t/a,d=e/c,f=[],m=[],x=[],g=[];for(let p=0;p<u;p++){let S=p*d-o;for(let y=0;y<l;y++){let _=y*h-r;m.push(_,-S,0),x.push(0,0,1),g.push(y/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let S=0;S<a;S++){let y=S+l*p,_=S+l*(p+1),C=S+1+l*(p+1),R=S+1+l*p;f.push(y,_,R),f.push(_,C,R)}this.setIndex(f),this.setAttribute("position",new ie(m,3)),this.setAttribute("normal",new ie(x,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},zr=class i extends Xe{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],u=[],h=t,d=(e-t)/s,f=new H,m=new Kt;for(let x=0;x<=s;x++){for(let g=0;g<=n;g++){let p=r+g/n*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),m.x=(f.x/e+1)/2,m.y=(f.y/e+1)/2,u.push(m.x,m.y)}h+=d}for(let x=0;x<s;x++){let g=x*(n+1);for(let p=0;p<n;p++){let S=p+g,y=S,_=S+n+1,C=S+n+2,R=S+1;a.push(y,_,R),a.push(_,C,R)}}this.setIndex(a),this.setAttribute("position",new ie(c,3)),this.setAttribute("normal",new ie(l,3)),this.setAttribute("uv",new ie(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Si=class i extends Xe{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new H,d=new H,f=[],m=[],x=[],g=[];for(let p=0;p<=n;p++){let S=[],y=p/n,_=0;p===0&&o===0?_=.5/e:p===n&&c===Math.PI&&(_=-.5/e);for(let C=0;C<=e;C++){let R=C/e;h.x=-t*Math.cos(s+R*r)*Math.sin(o+y*a),h.y=t*Math.cos(o+y*a),h.z=t*Math.sin(s+R*r)*Math.sin(o+y*a),m.push(h.x,h.y,h.z),d.copy(h).normalize(),x.push(d.x,d.y,d.z),g.push(R+_,1-y),S.push(l++)}u.push(S)}for(let p=0;p<n;p++)for(let S=0;S<e;S++){let y=u[p][S+1],_=u[p][S],C=u[p+1][S],R=u[p+1][S+1];(p!==0||o>0)&&f.push(y,_,R),(p!==n-1||c<Math.PI)&&f.push(_,C,R)}this.setIndex(f),this.setAttribute("position",new ie(m,3)),this.setAttribute("normal",new ie(x,3)),this.setAttribute("uv",new ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var kr=class i extends Xe{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],u=new H,h=new H,d=new H;for(let f=0;f<=n;f++)for(let m=0;m<=s;m++){let x=m/s*r,g=f/n*Math.PI*2;h.x=(t+e*Math.cos(g))*Math.cos(x),h.y=(t+e*Math.cos(g))*Math.sin(x),h.z=e*Math.sin(g),a.push(h.x,h.y,h.z),u.x=t*Math.cos(x),u.y=t*Math.sin(x),d.subVectors(h,u).normalize(),c.push(d.x,d.y,d.z),l.push(m/s),l.push(f/n)}for(let f=1;f<=n;f++)for(let m=1;m<=s;m++){let x=(s+1)*f+m-1,g=(s+1)*(f-1)+m-1,p=(s+1)*(f-1)+m,S=(s+1)*f+m;o.push(x,g,S),o.push(g,p,S)}this.setIndex(o),this.setAttribute("position",new ie(a,3)),this.setAttribute("normal",new ie(c,3)),this.setAttribute("uv",new ie(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var zi=class extends Mi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Gt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Gt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Nc,this.normalScale=new Kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ea=class extends Mi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},na=class extends Mi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ko(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ap(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var as=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ia=class extends as{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uc,endingEnd:uc}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case fc:r=t,a=2*e-n;break;case dc:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case fc:o=t,c=2*n-e;break;case dc:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(s-e),x=m*m,g=x*m,p=-d*g+2*d*x-d*m,S=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*m+1,y=(-1-f)*g+(1.5+f)*x+.5*m,_=f*g-f*x;for(let C=0;C!==a;++C)r[C]=p*o[u+C]+S*o[l+C]+y*o[c+C]+_*o[h+C];return r}},sa=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(s-e),h=1-u;for(let d=0;d!==a;++d)r[d]=o[l+d]*h+o[c+d]*u;return r}},ra=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Sn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ko(e,this.TimeBufferType),this.values=ko(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ko(t.times,Array),values:ko(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new sa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ia(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case br:e=this.InterpolantFactoryMethodDiscrete;break;case Xo:e=this.InterpolantFactoryMethodLinear;break;case Vo:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return br;case this.InterpolantFactoryMethodLinear:return Xo;case this.InterpolantFactoryMethodSmooth:return Vo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&ap(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Vo,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(s)c=!0;else{let h=a*n,d=h-n,f=h+n;for(let m=0;m!==n;++m){let x=e[h+m];if(x!==e[d+m]||x!==e[f+m]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,d=o*n;for(let f=0;f!==n;++f)e[d+f]=e[h+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Sn.prototype.ValueTypeName="";Sn.prototype.TimeBufferType=Float32Array;Sn.prototype.ValueBufferType=Float32Array;Sn.prototype.DefaultInterpolation=Xo;var ki=class extends Sn{constructor(t,e,n){super(t,e,n)}};ki.prototype.ValueTypeName="bool";ki.prototype.ValueBufferType=Array;ki.prototype.DefaultInterpolation=br;ki.prototype.InterpolantFactoryMethodLinear=void 0;ki.prototype.InterpolantFactoryMethodSmooth=void 0;var oa=class extends Sn{constructor(t,e,n,s){super(t,e,n,s)}};oa.prototype.ValueTypeName="color";var aa=class extends Sn{constructor(t,e,n,s){super(t,e,n,s)}};aa.prototype.ValueTypeName="number";var la=class extends as{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let u=l+a;l!==u;l+=4)Pn.slerpFlat(r,0,o,l-a,o,l,c);return r}},Vr=class extends Sn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new la(this.times,this.values,this.getValueSize(),t)}};Vr.prototype.ValueTypeName="quaternion";Vr.prototype.InterpolantFactoryMethodSmooth=void 0;var Vi=class extends Sn{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="string";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=br;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var ca=class extends Sn{constructor(t,e,n,s){super(t,e,n,s)}};ca.prototype.ValueTypeName="vector";var Vs={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},ha=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=l.length;h<d;h+=2){let f=l[h],m=l[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Qu=new ha,Hi=class{constructor(t){this.manager=t!==void 0?t:Qu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Hi.DEFAULT_MATERIAL_NAME="__DEFAULT";var di={},gc=class extends Error{constructor(t,e){super(t),this.response=e}},ua=class extends Hi{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=Vs.get(`file:${t}`);if(r!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0),r;if(di[t]!==void 0){di[t].push({onLoad:e,onProgress:n,onError:s});return}di[t]=[],di[t].push({onLoad:e,onProgress:n,onError:s});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=di[t],h=l.body.getReader(),d=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,x=0,g=new ReadableStream({start(p){S();function S(){h.read().then(({done:y,value:_})=>{if(y)p.close();else{x+=_.byteLength;let C=new ProgressEvent("progress",{lengthComputable:m,loaded:x,total:f});for(let R=0,T=u.length;R<T;R++){let A=u[R];A.onProgress&&A.onProgress(C)}p.enqueue(_),S()}},y=>{p.error(y)})}}});return new Response(g)}else throw new gc(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return l.json();default:if(a==="")return l.text();{let h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return l.arrayBuffer().then(m=>f.decode(m))}}}).then(l=>{Vs.add(`file:${t}`,l);let u=di[t];delete di[t];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(l)}}).catch(l=>{let u=di[t];if(u===void 0)throw this.manager.itemError(t),l;delete di[t];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Bs=new WeakMap,fa=class extends Hi{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,o=Vs.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let h=Bs.get(o);h===void 0&&(h=[],Bs.set(o,h)),h.push({onLoad:e,onError:s})}return o}let a=Xs("img");function c(){u(),e&&e(this);let h=Bs.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}Bs.delete(this),r.manager.itemEnd(t)}function l(h){u(),s&&s(h),Vs.remove(`image:${t}`);let d=Bs.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(h)}Bs.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Vs.add(`image:${t}`,a),r.manager.itemStart(t),a.src=t,a}};var Hr=class extends Hi{constructor(t){super(t)}load(t,e,n,s){let r=this,o=new Lr,a=new ua(this.manager);return a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(t,function(c){let l;try{l=r.parse(c)}catch(u){if(s!==void 0)s(u);else{console.error(u);return}}l.image!==void 0?o.image=l.image:l.data!==void 0&&(o.image.width=l.width,o.image.height=l.height,o.image.data=l.data),o.wrapS=l.wrapS!==void 0?l.wrapS:$n,o.wrapT=l.wrapT!==void 0?l.wrapT:$n,o.magFilter=l.magFilter!==void 0?l.magFilter:Ye,o.minFilter=l.minFilter!==void 0?l.minFilter:Ye,o.anisotropy=l.anisotropy!==void 0?l.anisotropy:1,l.colorSpace!==void 0&&(o.colorSpace=l.colorSpace),l.flipY!==void 0&&(o.flipY=l.flipY),l.format!==void 0&&(o.format=l.format),l.type!==void 0&&(o.type=l.type),l.mipmaps!==void 0&&(o.mipmaps=l.mipmaps,o.minFilter=Ei),l.mipmapCount===1&&(o.minFilter=Ye),l.generateMipmaps!==void 0&&(o.generateMipmaps=l.generateMipmaps),o.needsUpdate=!0,e&&e(o,l)},n,s),o}},Gr=class extends Hi{constructor(t){super(t)}load(t,e,n,s){let r=new en,o=new fa(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}},Wr=class extends We{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Gt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Xr=class extends Wr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Gt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},cc=new ee,au=new H,lu=new H,xc=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Kt(512,512),this.mapType=Gn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ks,this._frameExtents=new Kt(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;au.setFromMatrixPosition(t.matrixWorld),e.position.copy(au),lu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(lu),e.updateMatrixWorld(),cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(cc,e.coordinateSystem,e.reversedDepth),e.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(cc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var qr=class extends Cr{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},_c=class extends xc{constructor(){super(new qr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},js=class extends Wr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(We.DEFAULT_UP),this.updateMatrix(),this.target=new We,this.shadow=new _c}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var da=class extends tn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Hc="\\[\\]\\.:\\/",lp=new RegExp("["+Hc+"]","g"),Gc="[^"+Hc+"]",cp="[^"+Hc.replace("\\.","")+"]",hp=/((?:WC+[\/:])*)/.source.replace("WC",Gc),up=/(WCOD+)?/.source.replace("WCOD",cp),fp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gc),dp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gc),pp=new RegExp("^"+hp+up+fp+dp+"$"),mp=["material","materials","bones","map"],yc=class{constructor(t,e,n){let s=n||ve.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ve=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(lp,"")}static parseTrackName(t){let e=pp.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);mp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ve.Composite=yc;ve.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ve.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ve.prototype.GetterByBindingType=[ve.prototype._getValue_direct,ve.prototype._getValue_array,ve.prototype._getValue_arrayElement,ve.prototype._getValue_toArray];ve.prototype.SetterByBindingTypeAndVersioning=[[ve.prototype._setValue_direct,ve.prototype._setValue_direct_setNeedsUpdate,ve.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_array,ve.prototype._setValue_array_setNeedsUpdate,ve.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_arrayElement,ve.prototype._setValue_arrayElement_setNeedsUpdate,ve.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ve.prototype._setValue_fromArray,ve.prototype._setValue_fromArray_setNeedsUpdate,ve.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var U_=new Float32Array(1);var Yr=class extends ta{constructor(t=10,e=10,n=4473924,s=8947848){n=new Gt(n),s=new Gt(s);let r=e/2,o=t/e,a=t/2,c=[],l=[];for(let d=0,f=0,m=-a;d<=e;d++,m+=o){c.push(-a,0,m,a,0,m),c.push(m,0,-a,m,0,a);let x=d===r?n:s;x.toArray(l,f),f+=3,x.toArray(l,f),f+=3,x.toArray(l,f),f+=3,x.toArray(l,f),f+=3}let u=new Xe;u.setAttribute("position",new ie(c,3)),u.setAttribute("color",new ie(l,3));let h=new Ur({vertexColors:!0,toneMapped:!1});super(u,h),this.type="GridHelper"}dispose(){this.geometry.dispose(),this.material.dispose()}};function Wc(i,t,e,n){let s=gp(n);switch(e){case Pc:return i*t;case Dc:return i*t/s.components*s.byteLength;case Ca:return i*t/s.components*s.byteLength;case Uc:return i*t*2/s.components*s.byteLength;case Ra:return i*t*2/s.components*s.byteLength;case Lc:return i*t*3/s.components*s.byteLength;case wn:return i*t*4/s.components*s.byteLength;case Ia:return i*t*4/s.components*s.byteLength;case $r:case Kr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case jr:case Qr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case La:case Ua:return Math.max(i,16)*Math.max(t,8)/4;case Pa:case Da:return Math.max(i,8)*Math.max(t,8)/2;case Na:case Fa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Oa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ba:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case za:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ka:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Va:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Ha:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ga:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Wa:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Xa:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case qa:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ya:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Za:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ja:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case $a:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ka:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ja:case Qa:case tl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case el:case nl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case il:case sl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function gp(i){switch(i){case Gn:case Ac:return{byteLength:1,components:1};case tr:case Cc:case Wn:return{byteLength:2,components:1};case Ea:case Aa:return{byteLength:2,components:4};case Gi:case Ta:case ln:return{byteLength:4,components:1};case Rc:case Ic:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function wf(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function _p(i){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,u),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,u);else{h.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<h.length;f++){let m=h[d],x=h[f];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++d,h[d]=x)}h.length=d+1;for(let f=0,m=h.length;f<m;f++){let x=h[f];i.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var yp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Mp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,bp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Sp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,wp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ep=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ap=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Cp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ip=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Pp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Lp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Dp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Up=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Np=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Op=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Bp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,zp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,kp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Hp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Gp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Wp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Xp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jp="gl_FragColor = linearToOutputTexel( gl_FragColor );",$p=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Kp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,jp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Qp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,tm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,em=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,nm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,im=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,sm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,rm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,om=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,am=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,hm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,um=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,fm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,dm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,pm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,mm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,gm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,xm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,_m=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ym=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,vm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Mm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,bm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Tm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Em=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Am=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Cm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Im=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Pm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Dm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Um=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Nm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Om=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Bm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,km=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Vm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Hm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Gm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Wm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Xm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,qm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ym=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Zm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,$m=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Km=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,jm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Qm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,t0=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,e0=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,n0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,i0=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,s0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,r0=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,o0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,a0=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,l0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,c0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,h0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,u0=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,f0=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,d0=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,p0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,m0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,g0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,x0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,_0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,y0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,v0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,M0=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,b0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,S0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,w0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,T0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,E0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,A0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,C0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,R0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,I0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,P0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,L0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,D0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,U0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,N0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,F0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,O0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,B0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,z0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,k0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,V0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,G0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,W0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,X0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,q0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Y0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Z0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,J0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,K0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Zt={alphahash_fragment:yp,alphahash_pars_fragment:vp,alphamap_fragment:Mp,alphamap_pars_fragment:bp,alphatest_fragment:Sp,alphatest_pars_fragment:wp,aomap_fragment:Tp,aomap_pars_fragment:Ep,batching_pars_vertex:Ap,batching_vertex:Cp,begin_vertex:Rp,beginnormal_vertex:Ip,bsdfs:Pp,iridescence_fragment:Lp,bumpmap_pars_fragment:Dp,clipping_planes_fragment:Up,clipping_planes_pars_fragment:Np,clipping_planes_pars_vertex:Fp,clipping_planes_vertex:Op,color_fragment:Bp,color_pars_fragment:zp,color_pars_vertex:kp,color_vertex:Vp,common:Hp,cube_uv_reflection_fragment:Gp,defaultnormal_vertex:Wp,displacementmap_pars_vertex:Xp,displacementmap_vertex:qp,emissivemap_fragment:Yp,emissivemap_pars_fragment:Zp,colorspace_fragment:Jp,colorspace_pars_fragment:$p,envmap_fragment:Kp,envmap_common_pars_fragment:jp,envmap_pars_fragment:Qp,envmap_pars_vertex:tm,envmap_physical_pars_fragment:um,envmap_vertex:em,fog_vertex:nm,fog_pars_vertex:im,fog_fragment:sm,fog_pars_fragment:rm,gradientmap_pars_fragment:om,lightmap_pars_fragment:am,lights_lambert_fragment:lm,lights_lambert_pars_fragment:cm,lights_pars_begin:hm,lights_toon_fragment:fm,lights_toon_pars_fragment:dm,lights_phong_fragment:pm,lights_phong_pars_fragment:mm,lights_physical_fragment:gm,lights_physical_pars_fragment:xm,lights_fragment_begin:_m,lights_fragment_maps:ym,lights_fragment_end:vm,logdepthbuf_fragment:Mm,logdepthbuf_pars_fragment:bm,logdepthbuf_pars_vertex:Sm,logdepthbuf_vertex:wm,map_fragment:Tm,map_pars_fragment:Em,map_particle_fragment:Am,map_particle_pars_fragment:Cm,metalnessmap_fragment:Rm,metalnessmap_pars_fragment:Im,morphinstance_vertex:Pm,morphcolor_vertex:Lm,morphnormal_vertex:Dm,morphtarget_pars_vertex:Um,morphtarget_vertex:Nm,normal_fragment_begin:Fm,normal_fragment_maps:Om,normal_pars_fragment:Bm,normal_pars_vertex:zm,normal_vertex:km,normalmap_pars_fragment:Vm,clearcoat_normal_fragment_begin:Hm,clearcoat_normal_fragment_maps:Gm,clearcoat_pars_fragment:Wm,iridescence_pars_fragment:Xm,opaque_fragment:qm,packing:Ym,premultiplied_alpha_fragment:Zm,project_vertex:Jm,dithering_fragment:$m,dithering_pars_fragment:Km,roughnessmap_fragment:jm,roughnessmap_pars_fragment:Qm,shadowmap_pars_fragment:t0,shadowmap_pars_vertex:e0,shadowmap_vertex:n0,shadowmask_pars_fragment:i0,skinbase_vertex:s0,skinning_pars_vertex:r0,skinning_vertex:o0,skinnormal_vertex:a0,specularmap_fragment:l0,specularmap_pars_fragment:c0,tonemapping_fragment:h0,tonemapping_pars_fragment:u0,transmission_fragment:f0,transmission_pars_fragment:d0,uv_pars_fragment:p0,uv_pars_vertex:m0,uv_vertex:g0,worldpos_vertex:x0,background_vert:_0,background_frag:y0,backgroundCube_vert:v0,backgroundCube_frag:M0,cube_vert:b0,cube_frag:S0,depth_vert:w0,depth_frag:T0,distanceRGBA_vert:E0,distanceRGBA_frag:A0,equirect_vert:C0,equirect_frag:R0,linedashed_vert:I0,linedashed_frag:P0,meshbasic_vert:L0,meshbasic_frag:D0,meshlambert_vert:U0,meshlambert_frag:N0,meshmatcap_vert:F0,meshmatcap_frag:O0,meshnormal_vert:B0,meshnormal_frag:z0,meshphong_vert:k0,meshphong_frag:V0,meshphysical_vert:H0,meshphysical_frag:G0,meshtoon_vert:W0,meshtoon_frag:X0,points_vert:q0,points_frag:Y0,shadow_vert:Z0,shadow_frag:J0,sprite_vert:$0,sprite_frag:K0},xt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new Kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new Kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},ti={basic:{uniforms:nn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:nn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:nn([xt.common,xt.specularmap,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,xt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:nn([xt.common,xt.envmap,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.roughnessmap,xt.metalnessmap,xt.fog,xt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:nn([xt.common,xt.aomap,xt.lightmap,xt.emissivemap,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.gradientmap,xt.fog,xt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:nn([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,xt.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:nn([xt.points,xt.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:nn([xt.common,xt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:nn([xt.common,xt.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:nn([xt.common,xt.bumpmap,xt.normalmap,xt.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:nn([xt.sprite,xt.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:nn([xt.common,xt.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:nn([xt.lights,xt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};ti.physical={uniforms:nn([ti.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new Kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new Kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new Kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};var rl={r:0,b:0,g:0},fs=new Mn,j0=new ee;function Q0(i,t,e,n,s,r,o){let a=new Gt(0),c=r===!0?0:1,l,u,h=null,d=0,f=null;function m(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?e:t).get(_)),_}function x(y){let _=!1,C=m(y);C===null?p(a,c):C&&C.isColor&&(p(C,1),_=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(y,_){let C=m(_);C&&(C.isCubeTexture||C.mapping===Zr)?(u===void 0&&(u=new Ne(new Ln(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:us(ti.backgroundCube.uniforms),vertexShader:ti.backgroundCube.vertexShader,fragmentShader:ti.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(R,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),fs.copy(_.backgroundRotation),fs.x*=-1,fs.y*=-1,fs.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(fs.y*=-1,fs.z*=-1),u.material.uniforms.envMap.value=C,u.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(j0.makeRotationFromEuler(fs)),u.material.toneMapped=ne.getTransfer(C.colorSpace)!==he,(h!==C||d!==C.version||f!==i.toneMapping)&&(u.material.needsUpdate=!0,h=C,d=C.version,f=i.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):C&&C.isTexture&&(l===void 0&&(l=new Ne(new bi(2,2),new Hn({name:"BackgroundMaterial",uniforms:us(ti.background.uniforms),vertexShader:ti.background.vertexShader,fragmentShader:ti.background.fragmentShader,side:gi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=C,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=ne.getTransfer(C.colorSpace)!==he,C.matrixAutoUpdate===!0&&C.updateMatrix(),l.material.uniforms.uvTransform.value.copy(C.matrix),(h!==C||d!==C.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=C,d=C.version,f=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function p(y,_){y.getRGB(rl,Vc(i)),n.buffers.color.setClear(rl.r,rl.g,rl.b,_,o)}function S(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),c=_,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,p(a,c)},render:x,addToRenderList:g,dispose:S}}function tg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(v,b,D,B,z){let U=!1,F=h(B,D,b);r!==F&&(r=F,l(r.object)),U=f(v,B,D,z),U&&m(v,B,D,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(U||o)&&(o=!1,_(v,b,D,B),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function c(){return i.createVertexArray()}function l(v){return i.bindVertexArray(v)}function u(v){return i.deleteVertexArray(v)}function h(v,b,D){let B=D.wireframe===!0,z=n[v.id];z===void 0&&(z={},n[v.id]=z);let U=z[b.id];U===void 0&&(U={},z[b.id]=U);let F=U[B];return F===void 0&&(F=d(c()),U[B]=F),F}function d(v){let b=[],D=[],B=[];for(let z=0;z<e;z++)b[z]=0,D[z]=0,B[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:b,enabledAttributes:D,attributeDivisors:B,object:v,attributes:{},index:null}}function f(v,b,D,B){let z=r.attributes,U=b.attributes,F=0,K=D.getAttributes();for(let G in K)if(K[G].location>=0){let N=z[G],et=U[G];if(et===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(et=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(et=v.instanceColor)),N===void 0||N.attribute!==et||et&&N.data!==et.data)return!0;F++}return r.attributesNum!==F||r.index!==B}function m(v,b,D,B){let z={},U=b.attributes,F=0,K=D.getAttributes();for(let G in K)if(K[G].location>=0){let N=U[G];N===void 0&&(G==="instanceMatrix"&&v.instanceMatrix&&(N=v.instanceMatrix),G==="instanceColor"&&v.instanceColor&&(N=v.instanceColor));let et={};et.attribute=N,N&&N.data&&(et.data=N.data),z[G]=et,F++}r.attributes=z,r.attributesNum=F,r.index=B}function x(){let v=r.newAttributes;for(let b=0,D=v.length;b<D;b++)v[b]=0}function g(v){p(v,0)}function p(v,b){let D=r.newAttributes,B=r.enabledAttributes,z=r.attributeDivisors;D[v]=1,B[v]===0&&(i.enableVertexAttribArray(v),B[v]=1),z[v]!==b&&(i.vertexAttribDivisor(v,b),z[v]=b)}function S(){let v=r.newAttributes,b=r.enabledAttributes;for(let D=0,B=b.length;D<B;D++)b[D]!==v[D]&&(i.disableVertexAttribArray(D),b[D]=0)}function y(v,b,D,B,z,U,F){F===!0?i.vertexAttribIPointer(v,b,D,z,U):i.vertexAttribPointer(v,b,D,B,z,U)}function _(v,b,D,B){x();let z=B.attributes,U=D.getAttributes(),F=b.defaultAttributeValues;for(let K in U){let G=U[K];if(G.location>=0){let Z=z[K];if(Z===void 0&&(K==="instanceMatrix"&&v.instanceMatrix&&(Z=v.instanceMatrix),K==="instanceColor"&&v.instanceColor&&(Z=v.instanceColor)),Z!==void 0){let N=Z.normalized,et=Z.itemSize,P=t.get(Z);if(P===void 0)continue;let j=P.buffer,ut=P.type,lt=P.bytesPerElement,W=ut===i.INT||ut===i.UNSIGNED_INT||Z.gpuType===Ta;if(Z.isInterleavedBufferAttribute){let q=Z.data,Q=q.stride,it=Z.offset;if(q.isInstancedInterleavedBuffer){for(let X=0;X<G.locationSize;X++)p(G.location+X,q.meshPerAttribute);v.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let X=0;X<G.locationSize;X++)g(G.location+X);i.bindBuffer(i.ARRAY_BUFFER,j);for(let X=0;X<G.locationSize;X++)y(G.location+X,et/G.locationSize,ut,N,Q*lt,(it+et/G.locationSize*X)*lt,W)}else{if(Z.isInstancedBufferAttribute){for(let q=0;q<G.locationSize;q++)p(G.location+q,Z.meshPerAttribute);v.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let q=0;q<G.locationSize;q++)g(G.location+q);i.bindBuffer(i.ARRAY_BUFFER,j);for(let q=0;q<G.locationSize;q++)y(G.location+q,et/G.locationSize,ut,N,et*lt,et/G.locationSize*q*lt,W)}}else if(F!==void 0){let N=F[K];if(N!==void 0)switch(N.length){case 2:i.vertexAttrib2fv(G.location,N);break;case 3:i.vertexAttrib3fv(G.location,N);break;case 4:i.vertexAttrib4fv(G.location,N);break;default:i.vertexAttrib1fv(G.location,N)}}}}S()}function C(){A();for(let v in n){let b=n[v];for(let D in b){let B=b[D];for(let z in B)u(B[z].object),delete B[z];delete b[D]}delete n[v]}}function R(v){if(n[v.id]===void 0)return;let b=n[v.id];for(let D in b){let B=b[D];for(let z in B)u(B[z].object),delete B[z];delete b[D]}delete n[v.id]}function T(v){for(let b in n){let D=n[b];if(D[v.id]===void 0)continue;let B=D[v.id];for(let z in B)u(B[z].object),delete B[z];delete D[v.id]}}function A(){M(),o=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:M,dispose:C,releaseStatesOfGeometry:R,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:g,disableUnusedAttributes:S}}function eg(i,t,e){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function o(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),e.update(u,n,h))}function a(l,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let f=0;for(let m=0;m<h;m++)f+=u[m];e.update(f,n,1)}function c(l,u,h,d){if(h===0)return;let f=t.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<l.length;m++)o(l[m],u[m],d[m]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,u,0,d,0,h);let m=0;for(let x=0;x<h;x++)m+=u[x]*d[x];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function ng(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==wn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let A=T===Wn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Gn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==ln&&!A)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.logarithmicDepthBuffer===!0,d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),C=m>0,R=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:S,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:C,maxSamples:R}}function ig(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Jn,a=new Wt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){e=u(h,d,0)},this.setState=function(h,d,f){let m=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,p=i.get(h);if(!s||m===null||m.length===0||r&&!g)r?u(null):l();else{let S=r?0:n,y=S*4,_=p.clippingState||null;c.value=_,_=u(m,d,y,f);for(let C=0;C!==y;++C)_[C]=e[C];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,d,f,m){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=c.value,m!==!0||g===null){let p=f+x*4,S=d.matrixWorldInverse;a.getNormalMatrix(S),(g===null||g.length<p)&&(g=new Float32Array(p));for(let y=0,_=f;y!==x;++y,_+=4)o.copy(h[y]).applyMatrix4(S,a),o.normal.toArray(g,_),g[_+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function sg(i){let t=new WeakMap;function e(o,a){return a===Qs?o.mapping=ls:a===Sa&&(o.mapping=cs),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Qs||a===Sa)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new $o(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var sr=4,tf=[.125,.215,.35,.446,.526,.582],ms=20,Xc=new qr,ef=new Gt,qc=null,Yc=0,Zc=0,Jc=!1,ps=(1+Math.sqrt(5))/2,ir=1/ps,nf=[new H(-ps,ir,0),new H(ps,ir,0),new H(-ir,0,ps),new H(ir,0,ps),new H(0,ps,-ir),new H(0,ps,ir),new H(-1,1,-1),new H(1,1,-1),new H(-1,1,1),new H(1,1,1)],rg=new H,ll=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=rg}=r;qc=this._renderer.getRenderTarget(),Yc=this._renderer.getActiveCubeFace(),Zc=this._renderer.getActiveMipmapLevel(),Jc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,n,s,c,a),e>0&&this._blur(c,0,0,e),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=of(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(qc,Yc,Zc),this._renderer.xr.enabled=Jc,t.scissorTest=!1,ol(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ls||t.mapping===cs?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),qc=this._renderer.getRenderTarget(),Yc=this._renderer.getActiveCubeFace(),Zc=this._renderer.getActiveMipmapLevel(),Jc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ye,minFilter:Ye,generateMipmaps:!1,type:Wn,format:wn,colorSpace:xi,depthBuffer:!1},s=sf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=sf(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=og(r)),this._blurMaterial=ag(r,t,e)}return s}_compileMaterial(t){let e=new Ne(this._lodPlanes[0],t);this._renderer.compile(e,Xc)}_sceneToCubeUV(t,e,n,s,r){let c=new tn(90,1,e,n),l=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(ef),h.toneMapping=Ti,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let x=new bn({name:"PMREM.Background",side:Ze,depthWrite:!1,depthTest:!1}),g=new Ne(new Ln,x),p=!1,S=t.background;S?S.isColor&&(x.color.copy(S),t.background=null,p=!0):(x.color.copy(ef),p=!0);for(let y=0;y<6;y++){let _=y%3;_===0?(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+u[y],r.y,r.z)):_===1?(c.up.set(0,0,l[y]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+u[y],r.z)):(c.up.set(0,l[y],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+u[y]));let C=this._cubeSize;ol(s,_*C,y>2?C:0,C,C),h.setRenderTarget(s),p&&h.render(g,c),h.render(t,c)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=S}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===ls||t.mapping===cs;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=of()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=rf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new Ne(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;ol(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Xc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=nf[(s-r-1)%nf.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new Ne(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ms-1),x=r/m,g=isFinite(r)?1+Math.floor(u*x):ms;g>ms&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ms}`);let p=[],S=0;for(let T=0;T<ms;++T){let A=T/x,M=Math.exp(-A*A/2);p.push(M),T===0?S+=M:T<g&&(S+=2*M)}for(let T=0;T<p.length;T++)p[T]=p[T]/S;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-n;let _=this._sizeLods[s],C=3*_*(s>y-sr?s-y+sr:0),R=4*(this._cubeSize-_);ol(e,C,R,3*_,2*_),c.setRenderTarget(e),c.render(h,Xc)}};function og(i){let t=[],e=[],n=[],s=i,r=i-sr+1+tf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-sr?c=tf[o-i+sr-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),u=-l,h=1+l,d=[u,u,h,u,h,h,u,u,h,h,u,h],f=6,m=6,x=3,g=2,p=1,S=new Float32Array(x*m*f),y=new Float32Array(g*m*f),_=new Float32Array(p*m*f);for(let R=0;R<f;R++){let T=R%3*2/3-1,A=R>2?0:-1,M=[T,A,0,T+2/3,A,0,T+2/3,A+1,0,T,A,0,T+2/3,A+1,0,T,A+1,0];S.set(M,x*m*R),y.set(d,g*m*R);let v=[R,R,R,R,R,R];_.set(v,p*m*R)}let C=new Xe;C.setAttribute("position",new an(S,x)),C.setAttribute("uv",new an(y,g)),C.setAttribute("faceIndex",new an(_,p)),t.push(C),s>sr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function sf(i,t,e){let n=new Kn(i,t,e);return n.texture.mapping=Zr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ol(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function ag(i,t,e){let n=new Float32Array(ms),s=new H(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:ms,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:wi,depthTest:!1,depthWrite:!1})}function rf(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:wi,depthTest:!1,depthWrite:!1})}function of(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:wi,depthTest:!1,depthWrite:!1})}function rh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function lg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Qs||c===Sa,u=c===ls||c===cs;if(l||u){let h=t.get(a),d=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new ll(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let f=a.image;return l&&f&&f.height>0||u&&f&&s(f)?(e===null&&(e=new ll(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function cg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&qs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function hg(i,t,e,n){let s={},r=new WeakMap;function o(h){let d=h.target;d.index!==null&&t.remove(d.index);for(let m in d.attributes)t.remove(d.attributes[m]);d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);f&&(t.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(h,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function c(h){let d=h.attributes;for(let f in d)t.update(d[f],i.ARRAY_BUFFER)}function l(h){let d=[],f=h.index,m=h.attributes.position,x=0;if(f!==null){let S=f.array;x=f.version;for(let y=0,_=S.length;y<_;y+=3){let C=S[y+0],R=S[y+1],T=S[y+2];d.push(C,R,R,T,T,C)}}else if(m!==void 0){let S=m.array;x=m.version;for(let y=0,_=S.length/3-1;y<_;y+=3){let C=y+0,R=y+1,T=y+2;d.push(C,R,R,T,T,C)}}else return;let g=new(kc(d)?Ar:rs)(d,1);g.version=x;let p=r.get(h);p&&t.remove(p),r.set(h,g)}function u(h){let d=r.get(h);if(d){let f=h.index;f!==null&&d.version<f.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:u}}function ug(i,t,e){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*o),e.update(f,n,1)}function l(d,f,m){m!==0&&(i.drawElementsInstanced(n,f,r,d*o,m),e.update(f,n,m))}function u(d,f,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,m);let g=0;for(let p=0;p<m;p++)g+=f[p];e.update(g,n,1)}function h(d,f,m,x){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<d.length;p++)l(d[p]/o,f[p],x[p]);else{g.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,x,0,m);let p=0;for(let S=0;S<m;S++)p+=f[S]*x[S];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function fg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function dg(i,t,e){let n=new WeakMap,s=new xe;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==h){let M=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],y=0;f===!0&&(y=1),m===!0&&(y=2),x===!0&&(y=3);let _=a.attributes.position.count*y,C=1;_>t.maxTextureSize&&(C=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let R=new Float32Array(_*C*4*h),T=new Tr(R,_,C,h);T.type=ln,T.needsUpdate=!0;let A=y*4;for(let v=0;v<h;v++){let b=g[v],D=p[v],B=S[v],z=_*C*4*v;for(let U=0;U<b.count;U++){let F=U*A;f===!0&&(s.fromBufferAttribute(b,U),R[z+F+0]=s.x,R[z+F+1]=s.y,R[z+F+2]=s.z,R[z+F+3]=0),m===!0&&(s.fromBufferAttribute(D,U),R[z+F+4]=s.x,R[z+F+5]=s.y,R[z+F+6]=s.z,R[z+F+7]=0),x===!0&&(s.fromBufferAttribute(B,U),R[z+F+8]=s.x,R[z+F+9]=s.y,R[z+F+10]=s.z,R[z+F+11]=B.itemSize===4?s.w:1)}}d={count:h,texture:T,size:new Kt(_,C)},n.set(a,d),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let x=0;x<l.length;x++)f+=l[x];let m=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function pg(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=t.get(c,u);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return h}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var Tf=new en,af=new Fr(1,1),Ef=new Tr,Af=new Zo,Cf=new Rr,lf=[],cf=[],hf=new Float32Array(16),uf=new Float32Array(9),ff=new Float32Array(4);function or(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=lf[s];if(r===void 0&&(r=new Float32Array(s),lf[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Oe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function hl(i,t){let e=cf[t];e===void 0&&(e=new Int32Array(t),cf[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function mg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function gg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function xg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function _g(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function yg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;ff.set(n),i.uniformMatrix2fv(this.addr,!1,ff),Be(e,n)}}function vg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;uf.set(n),i.uniformMatrix3fv(this.addr,!1,uf),Be(e,n)}}function Mg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;hf.set(n),i.uniformMatrix4fv(this.addr,!1,hf),Be(e,n)}}function bg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Sg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function wg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function Tg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function Eg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Ag(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function Cg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function Rg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function Ig(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(af.compareFunction=Fc,r=af):r=Tf,e.setTexture2D(t||r,s)}function Pg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Af,s)}function Lg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Cf,s)}function Dg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Ef,s)}function Ug(i){switch(i){case 5126:return mg;case 35664:return gg;case 35665:return xg;case 35666:return _g;case 35674:return yg;case 35675:return vg;case 35676:return Mg;case 5124:case 35670:return bg;case 35667:case 35671:return Sg;case 35668:case 35672:return wg;case 35669:case 35673:return Tg;case 5125:return Eg;case 36294:return Ag;case 36295:return Cg;case 36296:return Rg;case 35678:case 36198:case 36298:case 36306:case 35682:return Ig;case 35679:case 36299:case 36307:return Pg;case 35680:case 36300:case 36308:case 36293:return Lg;case 36289:case 36303:case 36311:case 36292:return Dg}}function Ng(i,t){i.uniform1fv(this.addr,t)}function Fg(i,t){let e=or(t,this.size,2);i.uniform2fv(this.addr,e)}function Og(i,t){let e=or(t,this.size,3);i.uniform3fv(this.addr,e)}function Bg(i,t){let e=or(t,this.size,4);i.uniform4fv(this.addr,e)}function zg(i,t){let e=or(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function kg(i,t){let e=or(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Vg(i,t){let e=or(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Hg(i,t){i.uniform1iv(this.addr,t)}function Gg(i,t){i.uniform2iv(this.addr,t)}function Wg(i,t){i.uniform3iv(this.addr,t)}function Xg(i,t){i.uniform4iv(this.addr,t)}function qg(i,t){i.uniform1uiv(this.addr,t)}function Yg(i,t){i.uniform2uiv(this.addr,t)}function Zg(i,t){i.uniform3uiv(this.addr,t)}function Jg(i,t){i.uniform4uiv(this.addr,t)}function $g(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Tf,r[o])}function Kg(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Af,r[o])}function jg(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Cf,r[o])}function Qg(i,t,e){let n=this.cache,s=t.length,r=hl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Ef,r[o])}function tx(i){switch(i){case 5126:return Ng;case 35664:return Fg;case 35665:return Og;case 35666:return Bg;case 35674:return zg;case 35675:return kg;case 35676:return Vg;case 5124:case 35670:return Hg;case 35667:case 35671:return Gg;case 35668:case 35672:return Wg;case 35669:case 35673:return Xg;case 5125:return qg;case 36294:return Yg;case 36295:return Zg;case 36296:return Jg;case 35678:case 36198:case 36298:case 36306:case 35682:return $g;case 35679:case 36299:case 36307:return Kg;case 35680:case 36300:case 36308:case 36293:return jg;case 36289:case 36303:case 36311:case 36292:return Qg}}var Kc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ug(e.type)}},jc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=tx(e.type)}},Qc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},$c=/(\w+)(\])?(\[|\.)?/g;function df(i,t){i.seq.push(t),i.map[t.id]=t}function ex(i,t,e){let n=i.name,s=n.length;for($c.lastIndex=0;;){let r=$c.exec(n),o=$c.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){df(e,l===void 0?new Kc(a,i,t):new jc(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new Qc(a),df(e,h)),e=h}}}var rr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);ex(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function pf(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var nx=37297,ix=0;function sx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var mf=new Wt;function rx(i){ne._getMatrix(mf,ne.workingColorSpace,i);let t=`mat3( ${mf.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(i)){case Sr:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function gf(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+sx(i.getShaderSource(t),a)}else return r}function ox(i,t){let e=rx(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ax(i,t){let e;switch(t){case Pu:e="Linear";break;case Lu:e="Reinhard";break;case Du:e="Cineon";break;case ba:e="ACESFilmic";break;case Nu:e="AgX";break;case Fu:e="Neutral";break;case Uu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var al=new H;function lx(){ne.getLuminanceCoefficients(al);let i=al.x.toFixed(4),t=al.y.toFixed(4),e=al.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function cx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(to).join(`
`)}function hx(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ux(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function to(i){return i!==""}function xf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function _f(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var fx=/^[ \t]*#include +<([\w\d./]+)>/gm;function th(i){return i.replace(fx,px)}var dx=new Map;function px(i,t){let e=Zt[t];if(e===void 0){let n=dx.get(t);if(n!==void 0)e=Zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return th(e)}var mx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yf(i){return i.replace(mx,gx)}function gx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function vf(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function xx(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Mc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===pa?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Qn&&(t="SHADOWMAP_TYPE_VSM"),t}function _x(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ls:case cs:t="ENVMAP_TYPE_CUBE";break;case Zr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function yx(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case cs:t="ENVMAP_MODE_REFRACTION";break}return t}function vx(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Tc:t="ENVMAP_BLENDING_MULTIPLY";break;case Ru:t="ENVMAP_BLENDING_MIX";break;case Iu:t="ENVMAP_BLENDING_ADD";break}return t}function Mx(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function bx(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=xx(e),l=_x(e),u=yx(e),h=vx(e),d=Mx(e),f=cx(e),m=hx(r),x=s.createProgram(),g,p,S=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(to).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(to).join(`
`),p.length>0&&(p+=`
`)):(g=[vf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(to).join(`
`),p=[vf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ti?"#define TONE_MAPPING":"",e.toneMapping!==Ti?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Ti?ax("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,ox("linearToOutputTexel",e.outputColorSpace),lx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(to).join(`
`)),o=th(o),o=xf(o,e),o=_f(o,e),a=th(a),a=xf(a,e),a=_f(a,e),o=yf(o),a=yf(a),e.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===Oc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Oc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=S+g+o,_=S+p+a,C=pf(s,s.VERTEX_SHADER,y),R=pf(s,s.FRAGMENT_SHADER,_);s.attachShader(x,C),s.attachShader(x,R),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(b){if(i.debug.checkShaderErrors){let D=s.getProgramInfoLog(x)||"",B=s.getShaderInfoLog(C)||"",z=s.getShaderInfoLog(R)||"",U=D.trim(),F=B.trim(),K=z.trim(),G=!0,Z=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,C,R);else{let N=gf(s,C,"vertex"),et=gf(s,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+b.name+`
Material Type: `+b.type+`

Program Info Log: `+U+`
`+N+`
`+et)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(F===""||K==="")&&(Z=!1);Z&&(b.diagnostics={runnable:G,programLog:U,vertexShader:{log:F,prefix:g},fragmentShader:{log:K,prefix:p}})}s.deleteShader(C),s.deleteShader(R),A=new rr(s,x),M=ux(s,x)}let A;this.getUniforms=function(){return A===void 0&&T(this),A};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let v=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(x,nx)),v},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ix++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=C,this.fragmentShader=R,this}var Sx=0,eh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new nh(t),e.set(t,n)),n}},nh=class{constructor(t){this.id=Sx++,this.code=t,this.usedTimes=0}};function wx(i,t,e,n,s,r,o){let a=new Er,c=new eh,l=new Set,u=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return l.add(M),M===0?"uv":`uv${M}`}function g(M,v,b,D,B){let z=D.fog,U=B.geometry,F=M.isMeshStandardMaterial?D.environment:null,K=(M.isMeshStandardMaterial?e:t).get(M.envMap||F),G=K&&K.mapping===Zr?K.image.height:null,Z=m[M.type];M.precision!==null&&(f=s.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));let N=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,et=N!==void 0?N.length:0,P=0;U.morphAttributes.position!==void 0&&(P=1),U.morphAttributes.normal!==void 0&&(P=2),U.morphAttributes.color!==void 0&&(P=3);let j,ut,lt,W;if(Z){let oe=ti[Z];j=oe.vertexShader,ut=oe.fragmentShader}else j=M.vertexShader,ut=M.fragmentShader,c.update(M),lt=c.getVertexShaderID(M),W=c.getFragmentShaderID(M);let q=i.getRenderTarget(),Q=i.state.buffers.depth.getReversed(),it=B.isInstancedMesh===!0,X=B.isBatchedMesh===!0,ot=!!M.map,At=!!M.matcap,L=!!K,Bt=!!M.aoMap,Lt=!!M.lightMap,wt=!!M.bumpMap,mt=!!M.normalMap,Yt=!!M.displacementMap,bt=!!M.emissiveMap,Vt=!!M.metalnessMap,He=!!M.roughnessMap,Pe=M.anisotropy>0,I=M.clearcoat>0,w=M.dispersion>0,Y=M.iridescence>0,nt=M.sheen>0,at=M.transmission>0,tt=Pe&&!!M.anisotropyMap,Pt=I&&!!M.clearcoatMap,pt=I&&!!M.clearcoatNormalMap,Ct=I&&!!M.clearcoatRoughnessMap,Rt=Y&&!!M.iridescenceMap,ft=Y&&!!M.iridescenceThicknessMap,vt=nt&&!!M.sheenColorMap,Ot=nt&&!!M.sheenRoughnessMap,It=!!M.specularMap,_t=!!M.specularColorMap,qt=!!M.specularIntensityMap,O=at&&!!M.transmissionMap,dt=at&&!!M.thicknessMap,gt=!!M.gradientMap,St=!!M.alphaMap,ct=M.alphaTest>0,rt=!!M.alphaHash,Et=!!M.extensions,Ht=Ti;M.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(Ht=i.toneMapping);let ge={shaderID:Z,shaderType:M.type,shaderName:M.name,vertexShader:j,fragmentShader:ut,defines:M.defines,customVertexShaderID:lt,customFragmentShaderID:W,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:X,batchingColor:X&&B._colorsTexture!==null,instancing:it,instancingColor:it&&B.instanceColor!==null,instancingMorph:it&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:q===null?i.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:xi,alphaToCoverage:!!M.alphaToCoverage,map:ot,matcap:At,envMap:L,envMapMode:L&&K.mapping,envMapCubeUVHeight:G,aoMap:Bt,lightMap:Lt,bumpMap:wt,normalMap:mt,displacementMap:d&&Yt,emissiveMap:bt,normalMapObjectSpace:mt&&M.normalMapType===Vu,normalMapTangentSpace:mt&&M.normalMapType===Nc,metalnessMap:Vt,roughnessMap:He,anisotropy:Pe,anisotropyMap:tt,clearcoat:I,clearcoatMap:Pt,clearcoatNormalMap:pt,clearcoatRoughnessMap:Ct,dispersion:w,iridescence:Y,iridescenceMap:Rt,iridescenceThicknessMap:ft,sheen:nt,sheenColorMap:vt,sheenRoughnessMap:Ot,specularMap:It,specularColorMap:_t,specularIntensityMap:qt,transmission:at,transmissionMap:O,thicknessMap:dt,gradientMap:gt,opaque:M.transparent===!1&&M.blending===is&&M.alphaToCoverage===!1,alphaMap:St,alphaTest:ct,alphaHash:rt,combine:M.combine,mapUv:ot&&x(M.map.channel),aoMapUv:Bt&&x(M.aoMap.channel),lightMapUv:Lt&&x(M.lightMap.channel),bumpMapUv:wt&&x(M.bumpMap.channel),normalMapUv:mt&&x(M.normalMap.channel),displacementMapUv:Yt&&x(M.displacementMap.channel),emissiveMapUv:bt&&x(M.emissiveMap.channel),metalnessMapUv:Vt&&x(M.metalnessMap.channel),roughnessMapUv:He&&x(M.roughnessMap.channel),anisotropyMapUv:tt&&x(M.anisotropyMap.channel),clearcoatMapUv:Pt&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:pt&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ct&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Rt&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:ft&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:vt&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:Ot&&x(M.sheenRoughnessMap.channel),specularMapUv:It&&x(M.specularMap.channel),specularColorMapUv:_t&&x(M.specularColorMap.channel),specularIntensityMapUv:qt&&x(M.specularIntensityMap.channel),transmissionMapUv:O&&x(M.transmissionMap.channel),thicknessMapUv:dt&&x(M.thicknessMap.channel),alphaMapUv:St&&x(M.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(mt||Pe),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!U.attributes.uv&&(ot||St),fog:!!z,useFog:M.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Q,skinning:B.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:P,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&b.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ht,decodeVideoTexture:ot&&M.map.isVideoTexture===!0&&ne.getTransfer(M.map.colorSpace)===he,decodeVideoTextureEmissive:bt&&M.emissiveMap.isVideoTexture===!0&&ne.getTransfer(M.emissiveMap.colorSpace)===he,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===dn,flipSided:M.side===Ze,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Et&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Et&&M.extensions.multiDraw===!0||X)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return ge.vertexUv1s=l.has(1),ge.vertexUv2s=l.has(2),ge.vertexUv3s=l.has(3),l.clear(),ge}function p(M){let v=[];if(M.shaderID?v.push(M.shaderID):(v.push(M.customVertexShaderID),v.push(M.customFragmentShaderID)),M.defines!==void 0)for(let b in M.defines)v.push(b),v.push(M.defines[b]);return M.isRawShaderMaterial===!1&&(S(v,M),y(v,M),v.push(i.outputColorSpace)),v.push(M.customProgramCacheKey),v.join()}function S(M,v){M.push(v.precision),M.push(v.outputColorSpace),M.push(v.envMapMode),M.push(v.envMapCubeUVHeight),M.push(v.mapUv),M.push(v.alphaMapUv),M.push(v.lightMapUv),M.push(v.aoMapUv),M.push(v.bumpMapUv),M.push(v.normalMapUv),M.push(v.displacementMapUv),M.push(v.emissiveMapUv),M.push(v.metalnessMapUv),M.push(v.roughnessMapUv),M.push(v.anisotropyMapUv),M.push(v.clearcoatMapUv),M.push(v.clearcoatNormalMapUv),M.push(v.clearcoatRoughnessMapUv),M.push(v.iridescenceMapUv),M.push(v.iridescenceThicknessMapUv),M.push(v.sheenColorMapUv),M.push(v.sheenRoughnessMapUv),M.push(v.specularMapUv),M.push(v.specularColorMapUv),M.push(v.specularIntensityMapUv),M.push(v.transmissionMapUv),M.push(v.thicknessMapUv),M.push(v.combine),M.push(v.fogExp2),M.push(v.sizeAttenuation),M.push(v.morphTargetsCount),M.push(v.morphAttributeCount),M.push(v.numDirLights),M.push(v.numPointLights),M.push(v.numSpotLights),M.push(v.numSpotLightMaps),M.push(v.numHemiLights),M.push(v.numRectAreaLights),M.push(v.numDirLightShadows),M.push(v.numPointLightShadows),M.push(v.numSpotLightShadows),M.push(v.numSpotLightShadowsWithMaps),M.push(v.numLightProbes),M.push(v.shadowMapType),M.push(v.toneMapping),M.push(v.numClippingPlanes),M.push(v.numClipIntersection),M.push(v.depthPacking)}function y(M,v){a.disableAll(),v.supportsVertexTextures&&a.enable(0),v.instancing&&a.enable(1),v.instancingColor&&a.enable(2),v.instancingMorph&&a.enable(3),v.matcap&&a.enable(4),v.envMap&&a.enable(5),v.normalMapObjectSpace&&a.enable(6),v.normalMapTangentSpace&&a.enable(7),v.clearcoat&&a.enable(8),v.iridescence&&a.enable(9),v.alphaTest&&a.enable(10),v.vertexColors&&a.enable(11),v.vertexAlphas&&a.enable(12),v.vertexUv1s&&a.enable(13),v.vertexUv2s&&a.enable(14),v.vertexUv3s&&a.enable(15),v.vertexTangents&&a.enable(16),v.anisotropy&&a.enable(17),v.alphaHash&&a.enable(18),v.batching&&a.enable(19),v.dispersion&&a.enable(20),v.batchingColor&&a.enable(21),v.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),M.push(a.mask)}function _(M){let v=m[M.type],b;if(v){let D=ti[v];b=ju.clone(D.uniforms)}else b=M.uniforms;return b}function C(M,v){let b;for(let D=0,B=u.length;D<B;D++){let z=u[D];if(z.cacheKey===v){b=z,++b.usedTimes;break}}return b===void 0&&(b=new bx(i,v,M,r),u.push(b)),b}function R(M){if(--M.usedTimes===0){let v=u.indexOf(M);u[v]=u[u.length-1],u.pop(),M.destroy()}}function T(M){c.remove(M)}function A(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:_,acquireProgram:C,releaseProgram:R,releaseShaderCache:T,programs:u,dispose:A}}function Tx(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Ex(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Mf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function bf(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,d,f,m,x,g){let p=i[t];return p===void 0?(p={id:h.id,object:h,geometry:d,material:f,groupOrder:m,renderOrder:h.renderOrder,z:x,group:g},i[t]=p):(p.id=h.id,p.object=h,p.geometry=d,p.material=f,p.groupOrder=m,p.renderOrder=h.renderOrder,p.z=x,p.group=g),t++,p}function a(h,d,f,m,x,g){let p=o(h,d,f,m,x,g);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function c(h,d,f,m,x,g){let p=o(h,d,f,m,x,g);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function l(h,d){e.length>1&&e.sort(h||Ex),n.length>1&&n.sort(d||Mf),s.length>1&&s.sort(d||Mf)}function u(){for(let h=t,d=i.length;h<d;h++){let f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function Ax(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new bf,i.set(n,[o])):s>=r.length?(o=new bf,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Cx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new H,color:new Gt};break;case"SpotLight":e={position:new H,direction:new H,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new H,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new H,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new H,halfWidth:new H,halfHeight:new H};break}return i[t.id]=e,e}}}function Rx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Ix=0;function Px(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Lx(i){let t=new Cx,e=Rx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new H);let s=new H,r=new ee,o=new ee;function a(l){let u=0,h=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,m=0,x=0,g=0,p=0,S=0,y=0,_=0,C=0,R=0,T=0;l.sort(Px);for(let M=0,v=l.length;M<v;M++){let b=l[M],D=b.color,B=b.intensity,z=b.distance,U=b.shadow&&b.shadow.map?b.shadow.map.texture:null;if(b.isAmbientLight)u+=D.r*B,h+=D.g*B,d+=D.b*B;else if(b.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(b.sh.coefficients[F],B);T++}else if(b.isDirectionalLight){let F=t.get(b);if(F.color.copy(b.color).multiplyScalar(b.intensity),b.castShadow){let K=b.shadow,G=e.get(b);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,n.directionalShadow[f]=G,n.directionalShadowMap[f]=U,n.directionalShadowMatrix[f]=b.shadow.matrix,S++}n.directional[f]=F,f++}else if(b.isSpotLight){let F=t.get(b);F.position.setFromMatrixPosition(b.matrixWorld),F.color.copy(D).multiplyScalar(B),F.distance=z,F.coneCos=Math.cos(b.angle),F.penumbraCos=Math.cos(b.angle*(1-b.penumbra)),F.decay=b.decay,n.spot[x]=F;let K=b.shadow;if(b.map&&(n.spotLightMap[C]=b.map,C++,K.updateMatrices(b),b.castShadow&&R++),n.spotLightMatrix[x]=K.matrix,b.castShadow){let G=e.get(b);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,n.spotShadow[x]=G,n.spotShadowMap[x]=U,_++}x++}else if(b.isRectAreaLight){let F=t.get(b);F.color.copy(D).multiplyScalar(B),F.halfWidth.set(b.width*.5,0,0),F.halfHeight.set(0,b.height*.5,0),n.rectArea[g]=F,g++}else if(b.isPointLight){let F=t.get(b);if(F.color.copy(b.color).multiplyScalar(b.intensity),F.distance=b.distance,F.decay=b.decay,b.castShadow){let K=b.shadow,G=e.get(b);G.shadowIntensity=K.intensity,G.shadowBias=K.bias,G.shadowNormalBias=K.normalBias,G.shadowRadius=K.radius,G.shadowMapSize=K.mapSize,G.shadowCameraNear=K.camera.near,G.shadowCameraFar=K.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=U,n.pointShadowMatrix[m]=b.shadow.matrix,y++}n.point[m]=F,m++}else if(b.isHemisphereLight){let F=t.get(b);F.skyColor.copy(b.color).multiplyScalar(B),F.groundColor.copy(b.groundColor).multiplyScalar(B),n.hemi[p]=F,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=xt.LTC_FLOAT_1,n.rectAreaLTC2=xt.LTC_FLOAT_2):(n.rectAreaLTC1=xt.LTC_HALF_1,n.rectAreaLTC2=xt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let A=n.hash;(A.directionalLength!==f||A.pointLength!==m||A.spotLength!==x||A.rectAreaLength!==g||A.hemiLength!==p||A.numDirectionalShadows!==S||A.numPointShadows!==y||A.numSpotShadows!==_||A.numSpotMaps!==C||A.numLightProbes!==T)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+C-R,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=R,n.numLightProbes=T,A.directionalLength=f,A.pointLength=m,A.spotLength=x,A.rectAreaLength=g,A.hemiLength=p,A.numDirectionalShadows=S,A.numPointShadows=y,A.numSpotShadows=_,A.numSpotMaps=C,A.numLightProbes=T,n.version=Ix++)}function c(l,u){let h=0,d=0,f=0,m=0,x=0,g=u.matrixWorldInverse;for(let p=0,S=l.length;p<S;p++){let y=l[p];if(y.isDirectionalLight){let _=n.directional[h];_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),h++}else if(y.isSpotLight){let _=n.spot[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(g),f++}else if(y.isRectAreaLight){let _=n.rectArea[m];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),o.identity(),r.copy(y.matrixWorld),r.premultiply(g),o.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),m++}else if(y.isPointLight){let _=n.point[d];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(g),d++}else if(y.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(g),x++}}}return{setup:a,setupView:c,state:n}}function Sf(i){let t=new Lx(i),e=[],n=[];function s(u){l.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function c(u){t.setupView(e,u)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Dx(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Sf(i),t.set(s,[a])):r>=o.length?(a=new Sf(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Ux=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Nx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Fx(i,t,e){let n=new Ks,s=new Kt,r=new Kt,o=new xe,a=new ea({depthPacking:ku}),c=new na,l={},u=e.maxTextureSize,h={[gi]:Ze,[Ze]:gi,[dn]:dn},d=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Kt},radius:{value:4}},vertexShader:Ux,fragmentShader:Nx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Xe;m.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Ne(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Mc;let p=this.type;this.render=function(R,T,A){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||R.length===0)return;let M=i.getRenderTarget(),v=i.getActiveCubeFace(),b=i.getActiveMipmapLevel(),D=i.state;D.setBlending(wi),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let B=p!==Qn&&this.type===Qn,z=p===Qn&&this.type!==Qn;for(let U=0,F=R.length;U<F;U++){let K=R[U],G=K.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let Z=G.getFrameExtents();if(s.multiply(Z),r.copy(G.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Z.x),s.x=r.x*Z.x,G.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Z.y),s.y=r.y*Z.y,G.mapSize.y=r.y)),G.map===null||B===!0||z===!0){let et=this.type!==Qn?{minFilter:fn,magFilter:fn}:{};G.map!==null&&G.map.dispose(),G.map=new Kn(s.x,s.y,et),G.map.texture.name=K.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let N=G.getViewportCount();for(let et=0;et<N;et++){let P=G.getViewport(et);o.set(r.x*P.x,r.y*P.y,r.x*P.z,r.y*P.w),D.viewport(o),G.updateMatrices(K,et),n=G.getFrustum(),_(T,A,G.camera,K,this.type)}G.isPointLightShadow!==!0&&this.type===Qn&&S(G,A),G.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(M,v,b)};function S(R,T){let A=t.update(x);d.defines.VSM_SAMPLES!==R.blurSamples&&(d.defines.VSM_SAMPLES=R.blurSamples,f.defines.VSM_SAMPLES=R.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),R.mapPass===null&&(R.mapPass=new Kn(s.x,s.y)),d.uniforms.shadow_pass.value=R.map.texture,d.uniforms.resolution.value=R.mapSize,d.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(T,null,A,d,x,null),f.uniforms.shadow_pass.value=R.mapPass.texture,f.uniforms.resolution.value=R.mapSize,f.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(T,null,A,f,x,null)}function y(R,T,A,M){let v=null,b=A.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(b!==void 0)v=b;else if(v=A.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let D=v.uuid,B=T.uuid,z=l[D];z===void 0&&(z={},l[D]=z);let U=z[B];U===void 0&&(U=v.clone(),z[B]=U,T.addEventListener("dispose",C)),v=U}if(v.visible=T.visible,v.wireframe=T.wireframe,M===Qn?v.side=T.shadowSide!==null?T.shadowSide:T.side:v.side=T.shadowSide!==null?T.shadowSide:h[T.side],v.alphaMap=T.alphaMap,v.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,v.map=T.map,v.clipShadows=T.clipShadows,v.clippingPlanes=T.clippingPlanes,v.clipIntersection=T.clipIntersection,v.displacementMap=T.displacementMap,v.displacementScale=T.displacementScale,v.displacementBias=T.displacementBias,v.wireframeLinewidth=T.wireframeLinewidth,v.linewidth=T.linewidth,A.isPointLight===!0&&v.isMeshDistanceMaterial===!0){let D=i.properties.get(v);D.light=A}return v}function _(R,T,A,M,v){if(R.visible===!1)return;if(R.layers.test(T.layers)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&v===Qn)&&(!R.frustumCulled||n.intersectsObject(R))){R.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,R.matrixWorld);let B=t.update(R),z=R.material;if(Array.isArray(z)){let U=B.groups;for(let F=0,K=U.length;F<K;F++){let G=U[F],Z=z[G.materialIndex];if(Z&&Z.visible){let N=y(R,Z,M,v);R.onBeforeShadow(i,R,T,A,B,N,G),i.renderBufferDirect(A,null,B,N,R,G),R.onAfterShadow(i,R,T,A,B,N,G)}}}else if(z.visible){let U=y(R,z,M,v);R.onBeforeShadow(i,R,T,A,B,U,null),i.renderBufferDirect(A,null,B,U,R,null),R.onAfterShadow(i,R,T,A,B,U,null)}}let D=R.children;for(let B=0,z=D.length;B<z;B++)_(D[B],T,A,M,v)}function C(R){R.target.removeEventListener("dispose",C);for(let A in l){let M=l[A],v=R.target.uuid;v in M&&(M[v].dispose(),delete M[v])}}}var Ox={[ma]:ga,[xa]:va,[_a]:Ma,[ss]:ya,[ga]:ma,[va]:xa,[Ma]:_a,[ya]:ss};function Bx(i,t){function e(){let O=!1,dt=new xe,gt=null,St=new xe(0,0,0,0);return{setMask:function(ct){gt!==ct&&!O&&(i.colorMask(ct,ct,ct,ct),gt=ct)},setLocked:function(ct){O=ct},setClear:function(ct,rt,Et,Ht,ge){ge===!0&&(ct*=Ht,rt*=Ht,Et*=Ht),dt.set(ct,rt,Et,Ht),St.equals(dt)===!1&&(i.clearColor(ct,rt,Et,Ht),St.copy(dt))},reset:function(){O=!1,gt=null,St.set(-1,0,0,0)}}}function n(){let O=!1,dt=!1,gt=null,St=null,ct=null;return{setReversed:function(rt){if(dt!==rt){let Et=t.get("EXT_clip_control");rt?Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.ZERO_TO_ONE_EXT):Et.clipControlEXT(Et.LOWER_LEFT_EXT,Et.NEGATIVE_ONE_TO_ONE_EXT),dt=rt;let Ht=ct;ct=null,this.setClear(Ht)}},getReversed:function(){return dt},setTest:function(rt){rt?q(i.DEPTH_TEST):Q(i.DEPTH_TEST)},setMask:function(rt){gt!==rt&&!O&&(i.depthMask(rt),gt=rt)},setFunc:function(rt){if(dt&&(rt=Ox[rt]),St!==rt){switch(rt){case ma:i.depthFunc(i.NEVER);break;case ga:i.depthFunc(i.ALWAYS);break;case xa:i.depthFunc(i.LESS);break;case ss:i.depthFunc(i.LEQUAL);break;case _a:i.depthFunc(i.EQUAL);break;case ya:i.depthFunc(i.GEQUAL);break;case va:i.depthFunc(i.GREATER);break;case Ma:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}St=rt}},setLocked:function(rt){O=rt},setClear:function(rt){ct!==rt&&(dt&&(rt=1-rt),i.clearDepth(rt),ct=rt)},reset:function(){O=!1,gt=null,St=null,ct=null,dt=!1}}}function s(){let O=!1,dt=null,gt=null,St=null,ct=null,rt=null,Et=null,Ht=null,ge=null;return{setTest:function(oe){O||(oe?q(i.STENCIL_TEST):Q(i.STENCIL_TEST))},setMask:function(oe){dt!==oe&&!O&&(i.stencilMask(oe),dt=oe)},setFunc:function(oe,ai,Zn){(gt!==oe||St!==ai||ct!==Zn)&&(i.stencilFunc(oe,ai,Zn),gt=oe,St=ai,ct=Zn)},setOp:function(oe,ai,Zn){(rt!==oe||Et!==ai||Ht!==Zn)&&(i.stencilOp(oe,ai,Zn),rt=oe,Et=ai,Ht=Zn)},setLocked:function(oe){O=oe},setClear:function(oe){ge!==oe&&(i.clearStencil(oe),ge=oe)},reset:function(){O=!1,dt=null,gt=null,St=null,ct=null,rt=null,Et=null,Ht=null,ge=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,u={},h={},d=new WeakMap,f=[],m=null,x=!1,g=null,p=null,S=null,y=null,_=null,C=null,R=null,T=new Gt(0,0,0),A=0,M=!1,v=null,b=null,D=null,B=null,z=null,U=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,K=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(G)[1]),F=K>=1):G.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),F=K>=2);let Z=null,N={},et=i.getParameter(i.SCISSOR_BOX),P=i.getParameter(i.VIEWPORT),j=new xe().fromArray(et),ut=new xe().fromArray(P);function lt(O,dt,gt,St){let ct=new Uint8Array(4),rt=i.createTexture();i.bindTexture(O,rt),i.texParameteri(O,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(O,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Et=0;Et<gt;Et++)O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY?i.texImage3D(dt,0,i.RGBA,1,1,St,0,i.RGBA,i.UNSIGNED_BYTE,ct):i.texImage2D(dt+Et,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ct);return rt}let W={};W[i.TEXTURE_2D]=lt(i.TEXTURE_2D,i.TEXTURE_2D,1),W[i.TEXTURE_CUBE_MAP]=lt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),W[i.TEXTURE_2D_ARRAY]=lt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),W[i.TEXTURE_3D]=lt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),q(i.DEPTH_TEST),o.setFunc(ss),wt(!1),mt(vc),q(i.CULL_FACE),Bt(wi);function q(O){u[O]!==!0&&(i.enable(O),u[O]=!0)}function Q(O){u[O]!==!1&&(i.disable(O),u[O]=!1)}function it(O,dt){return h[O]!==dt?(i.bindFramebuffer(O,dt),h[O]=dt,O===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=dt),O===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=dt),!0):!1}function X(O,dt){let gt=f,St=!1;if(O){gt=d.get(dt),gt===void 0&&(gt=[],d.set(dt,gt));let ct=O.textures;if(gt.length!==ct.length||gt[0]!==i.COLOR_ATTACHMENT0){for(let rt=0,Et=ct.length;rt<Et;rt++)gt[rt]=i.COLOR_ATTACHMENT0+rt;gt.length=ct.length,St=!0}}else gt[0]!==i.BACK&&(gt[0]=i.BACK,St=!0);St&&i.drawBuffers(gt)}function ot(O){return m!==O?(i.useProgram(O),m=O,!0):!1}let At={[Oi]:i.FUNC_ADD,[fu]:i.FUNC_SUBTRACT,[du]:i.FUNC_REVERSE_SUBTRACT};At[pu]=i.MIN,At[mu]=i.MAX;let L={[gu]:i.ZERO,[xu]:i.ONE,[_u]:i.SRC_COLOR,[Ho]:i.SRC_ALPHA,[wu]:i.SRC_ALPHA_SATURATE,[bu]:i.DST_COLOR,[vu]:i.DST_ALPHA,[yu]:i.ONE_MINUS_SRC_COLOR,[Go]:i.ONE_MINUS_SRC_ALPHA,[Su]:i.ONE_MINUS_DST_COLOR,[Mu]:i.ONE_MINUS_DST_ALPHA,[Tu]:i.CONSTANT_COLOR,[Eu]:i.ONE_MINUS_CONSTANT_COLOR,[Au]:i.CONSTANT_ALPHA,[Cu]:i.ONE_MINUS_CONSTANT_ALPHA};function Bt(O,dt,gt,St,ct,rt,Et,Ht,ge,oe){if(O===wi){x===!0&&(Q(i.BLEND),x=!1);return}if(x===!1&&(q(i.BLEND),x=!0),O!==uu){if(O!==g||oe!==M){if((p!==Oi||_!==Oi)&&(i.blendEquation(i.FUNC_ADD),p=Oi,_=Oi),oe)switch(O){case is:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bc:i.blendFunc(i.ONE,i.ONE);break;case Sc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case wc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case is:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case bc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Sc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}S=null,y=null,C=null,R=null,T.set(0,0,0),A=0,g=O,M=oe}return}ct=ct||dt,rt=rt||gt,Et=Et||St,(dt!==p||ct!==_)&&(i.blendEquationSeparate(At[dt],At[ct]),p=dt,_=ct),(gt!==S||St!==y||rt!==C||Et!==R)&&(i.blendFuncSeparate(L[gt],L[St],L[rt],L[Et]),S=gt,y=St,C=rt,R=Et),(Ht.equals(T)===!1||ge!==A)&&(i.blendColor(Ht.r,Ht.g,Ht.b,ge),T.copy(Ht),A=ge),g=O,M=!1}function Lt(O,dt){O.side===dn?Q(i.CULL_FACE):q(i.CULL_FACE);let gt=O.side===Ze;dt&&(gt=!gt),wt(gt),O.blending===is&&O.transparent===!1?Bt(wi):Bt(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);let St=O.stencilWrite;a.setTest(St),St&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),bt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?q(i.SAMPLE_ALPHA_TO_COVERAGE):Q(i.SAMPLE_ALPHA_TO_COVERAGE)}function wt(O){v!==O&&(O?i.frontFace(i.CW):i.frontFace(i.CCW),v=O)}function mt(O){O!==cu?(q(i.CULL_FACE),O!==b&&(O===vc?i.cullFace(i.BACK):O===hu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Q(i.CULL_FACE),b=O}function Yt(O){O!==D&&(F&&i.lineWidth(O),D=O)}function bt(O,dt,gt){O?(q(i.POLYGON_OFFSET_FILL),(B!==dt||z!==gt)&&(i.polygonOffset(dt,gt),B=dt,z=gt)):Q(i.POLYGON_OFFSET_FILL)}function Vt(O){O?q(i.SCISSOR_TEST):Q(i.SCISSOR_TEST)}function He(O){O===void 0&&(O=i.TEXTURE0+U-1),Z!==O&&(i.activeTexture(O),Z=O)}function Pe(O,dt,gt){gt===void 0&&(Z===null?gt=i.TEXTURE0+U-1:gt=Z);let St=N[gt];St===void 0&&(St={type:void 0,texture:void 0},N[gt]=St),(St.type!==O||St.texture!==dt)&&(Z!==gt&&(i.activeTexture(gt),Z=gt),i.bindTexture(O,dt||W[O]),St.type=O,St.texture=dt)}function I(){let O=N[Z];O!==void 0&&O.type!==void 0&&(i.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function w(){try{i.compressedTexImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Y(){try{i.compressedTexImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function nt(){try{i.texSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function at(){try{i.texSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function tt(){try{i.compressedTexSubImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Pt(){try{i.compressedTexSubImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function pt(){try{i.texStorage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{i.texStorage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Rt(){try{i.texImage2D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ft(){try{i.texImage3D(...arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function vt(O){j.equals(O)===!1&&(i.scissor(O.x,O.y,O.z,O.w),j.copy(O))}function Ot(O){ut.equals(O)===!1&&(i.viewport(O.x,O.y,O.z,O.w),ut.copy(O))}function It(O,dt){let gt=l.get(dt);gt===void 0&&(gt=new WeakMap,l.set(dt,gt));let St=gt.get(O);St===void 0&&(St=i.getUniformBlockIndex(dt,O.name),gt.set(O,St))}function _t(O,dt){let St=l.get(dt).get(O);c.get(dt)!==St&&(i.uniformBlockBinding(dt,St,O.__bindingPointIndex),c.set(dt,St))}function qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},Z=null,N={},h={},d=new WeakMap,f=[],m=null,x=!1,g=null,p=null,S=null,y=null,_=null,C=null,R=null,T=new Gt(0,0,0),A=0,M=!1,v=null,b=null,D=null,B=null,z=null,j.set(0,0,i.canvas.width,i.canvas.height),ut.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:q,disable:Q,bindFramebuffer:it,drawBuffers:X,useProgram:ot,setBlending:Bt,setMaterial:Lt,setFlipSided:wt,setCullFace:mt,setLineWidth:Yt,setPolygonOffset:bt,setScissorTest:Vt,activeTexture:He,bindTexture:Pe,unbindTexture:I,compressedTexImage2D:w,compressedTexImage3D:Y,texImage2D:Rt,texImage3D:ft,updateUBOMapping:It,uniformBlockBinding:_t,texStorage2D:pt,texStorage3D:Ct,texSubImage2D:nt,texSubImage3D:at,compressedTexSubImage2D:tt,compressedTexSubImage3D:Pt,scissor:vt,viewport:Ot,reset:qt}}function zx(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Kt,u=new WeakMap,h,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,w){return f?new OffscreenCanvas(I,w):Xs("canvas")}function x(I,w,Y){let nt=1,at=Pe(I);if((at.width>Y||at.height>Y)&&(nt=Y/Math.max(at.width,at.height)),nt<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let tt=Math.floor(nt*at.width),Pt=Math.floor(nt*at.height);h===void 0&&(h=m(tt,Pt));let pt=w?m(tt,Pt):h;return pt.width=tt,pt.height=Pt,pt.getContext("2d").drawImage(I,0,0,tt,Pt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+tt+"x"+Pt+")."),pt}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),I;return I}function g(I){return I.generateMipmaps}function p(I){i.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(I,w,Y,nt,at=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let tt=w;if(w===i.RED&&(Y===i.FLOAT&&(tt=i.R32F),Y===i.HALF_FLOAT&&(tt=i.R16F),Y===i.UNSIGNED_BYTE&&(tt=i.R8)),w===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(tt=i.R8UI),Y===i.UNSIGNED_SHORT&&(tt=i.R16UI),Y===i.UNSIGNED_INT&&(tt=i.R32UI),Y===i.BYTE&&(tt=i.R8I),Y===i.SHORT&&(tt=i.R16I),Y===i.INT&&(tt=i.R32I)),w===i.RG&&(Y===i.FLOAT&&(tt=i.RG32F),Y===i.HALF_FLOAT&&(tt=i.RG16F),Y===i.UNSIGNED_BYTE&&(tt=i.RG8)),w===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(tt=i.RG8UI),Y===i.UNSIGNED_SHORT&&(tt=i.RG16UI),Y===i.UNSIGNED_INT&&(tt=i.RG32UI),Y===i.BYTE&&(tt=i.RG8I),Y===i.SHORT&&(tt=i.RG16I),Y===i.INT&&(tt=i.RG32I)),w===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(tt=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(tt=i.RGB16UI),Y===i.UNSIGNED_INT&&(tt=i.RGB32UI),Y===i.BYTE&&(tt=i.RGB8I),Y===i.SHORT&&(tt=i.RGB16I),Y===i.INT&&(tt=i.RGB32I)),w===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(tt=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(tt=i.RGBA16UI),Y===i.UNSIGNED_INT&&(tt=i.RGBA32UI),Y===i.BYTE&&(tt=i.RGBA8I),Y===i.SHORT&&(tt=i.RGBA16I),Y===i.INT&&(tt=i.RGBA32I)),w===i.RGB&&(Y===i.UNSIGNED_INT_5_9_9_9_REV&&(tt=i.RGB9_E5),Y===i.UNSIGNED_INT_10F_11F_11F_REV&&(tt=i.R11F_G11F_B10F)),w===i.RGBA){let Pt=at?Sr:ne.getTransfer(nt);Y===i.FLOAT&&(tt=i.RGBA32F),Y===i.HALF_FLOAT&&(tt=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(tt=Pt===he?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT_4_4_4_4&&(tt=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(tt=i.RGB5_A1)}return(tt===i.R16F||tt===i.R32F||tt===i.RG16F||tt===i.RG32F||tt===i.RGBA16F||tt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function _(I,w){let Y;return I?w===null||w===Gi||w===er?Y=i.DEPTH24_STENCIL8:w===ln?Y=i.DEPTH32F_STENCIL8:w===tr&&(Y=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Gi||w===er?Y=i.DEPTH_COMPONENT24:w===ln?Y=i.DEPTH_COMPONENT32F:w===tr&&(Y=i.DEPTH_COMPONENT16),Y}function C(I,w){return g(I)===!0||I.isFramebufferTexture&&I.minFilter!==fn&&I.minFilter!==Ye?Math.log2(Math.max(w.width,w.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?w.mipmaps.length:1}function R(I){let w=I.target;w.removeEventListener("dispose",R),A(w),w.isVideoTexture&&u.delete(w)}function T(I){let w=I.target;w.removeEventListener("dispose",T),v(w)}function A(I){let w=n.get(I);if(w.__webglInit===void 0)return;let Y=I.source,nt=d.get(Y);if(nt){let at=nt[w.__cacheKey];at.usedTimes--,at.usedTimes===0&&M(I),Object.keys(nt).length===0&&d.delete(Y)}n.remove(I)}function M(I){let w=n.get(I);i.deleteTexture(w.__webglTexture);let Y=I.source,nt=d.get(Y);delete nt[w.__cacheKey],o.memory.textures--}function v(I){let w=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(w.__webglFramebuffer[nt]))for(let at=0;at<w.__webglFramebuffer[nt].length;at++)i.deleteFramebuffer(w.__webglFramebuffer[nt][at]);else i.deleteFramebuffer(w.__webglFramebuffer[nt]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[nt])}else{if(Array.isArray(w.__webglFramebuffer))for(let nt=0;nt<w.__webglFramebuffer.length;nt++)i.deleteFramebuffer(w.__webglFramebuffer[nt]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let nt=0;nt<w.__webglColorRenderbuffer.length;nt++)w.__webglColorRenderbuffer[nt]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[nt]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let Y=I.textures;for(let nt=0,at=Y.length;nt<at;nt++){let tt=n.get(Y[nt]);tt.__webglTexture&&(i.deleteTexture(tt.__webglTexture),o.memory.textures--),n.remove(Y[nt])}n.remove(I)}let b=0;function D(){b=0}function B(){let I=b;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),b+=1,I}function z(I){let w=[];return w.push(I.wrapS),w.push(I.wrapT),w.push(I.wrapR||0),w.push(I.magFilter),w.push(I.minFilter),w.push(I.anisotropy),w.push(I.internalFormat),w.push(I.format),w.push(I.type),w.push(I.generateMipmaps),w.push(I.premultiplyAlpha),w.push(I.flipY),w.push(I.unpackAlignment),w.push(I.colorSpace),w.join()}function U(I,w){let Y=n.get(I);if(I.isVideoTexture&&Vt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&Y.__version!==I.version){let nt=I.image;if(nt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{W(Y,I,w);return}}else I.isExternalTexture&&(Y.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+w)}function F(I,w){let Y=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Y.__version!==I.version){W(Y,I,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+w)}function K(I,w){let Y=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Y.__version!==I.version){W(Y,I,w);return}e.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+w)}function G(I,w){let Y=n.get(I);if(I.version>0&&Y.__version!==I.version){q(Y,I,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+w)}let Z={[Hs]:i.REPEAT,[$n]:i.CLAMP_TO_EDGE,[Wo]:i.MIRRORED_REPEAT},N={[fn]:i.NEAREST,[Bu]:i.NEAREST_MIPMAP_NEAREST,[Jr]:i.NEAREST_MIPMAP_LINEAR,[Ye]:i.LINEAR,[wa]:i.LINEAR_MIPMAP_NEAREST,[Ei]:i.LINEAR_MIPMAP_LINEAR},et={[Hu]:i.NEVER,[Zu]:i.ALWAYS,[Gu]:i.LESS,[Fc]:i.LEQUAL,[Wu]:i.EQUAL,[Yu]:i.GEQUAL,[Xu]:i.GREATER,[qu]:i.NOTEQUAL};function P(I,w){if(w.type===ln&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===Ye||w.magFilter===wa||w.magFilter===Jr||w.magFilter===Ei||w.minFilter===Ye||w.minFilter===wa||w.minFilter===Jr||w.minFilter===Ei)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,Z[w.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,Z[w.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,Z[w.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,N[w.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,N[w.minFilter]),w.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,et[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===fn||w.minFilter!==Jr&&w.minFilter!==Ei||w.type===ln&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let Y=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function j(I,w){let Y=!1;I.__webglInit===void 0&&(I.__webglInit=!0,w.addEventListener("dispose",R));let nt=w.source,at=d.get(nt);at===void 0&&(at={},d.set(nt,at));let tt=z(w);if(tt!==I.__cacheKey){at[tt]===void 0&&(at[tt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Y=!0),at[tt].usedTimes++;let Pt=at[I.__cacheKey];Pt!==void 0&&(at[I.__cacheKey].usedTimes--,Pt.usedTimes===0&&M(w)),I.__cacheKey=tt,I.__webglTexture=at[tt].texture}return Y}function ut(I,w,Y){return Math.floor(Math.floor(I/Y)/w)}function lt(I,w,Y,nt){let tt=I.updateRanges;if(tt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,Y,nt,w.data);else{tt.sort((ft,vt)=>ft.start-vt.start);let Pt=0;for(let ft=1;ft<tt.length;ft++){let vt=tt[Pt],Ot=tt[ft],It=vt.start+vt.count,_t=ut(Ot.start,w.width,4),qt=ut(vt.start,w.width,4);Ot.start<=It+1&&_t===qt&&ut(Ot.start+Ot.count-1,w.width,4)===_t?vt.count=Math.max(vt.count,Ot.start+Ot.count-vt.start):(++Pt,tt[Pt]=Ot)}tt.length=Pt+1;let pt=i.getParameter(i.UNPACK_ROW_LENGTH),Ct=i.getParameter(i.UNPACK_SKIP_PIXELS),Rt=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let ft=0,vt=tt.length;ft<vt;ft++){let Ot=tt[ft],It=Math.floor(Ot.start/4),_t=Math.ceil(Ot.count/4),qt=It%w.width,O=Math.floor(It/w.width),dt=_t,gt=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,qt),i.pixelStorei(i.UNPACK_SKIP_ROWS,O),e.texSubImage2D(i.TEXTURE_2D,0,qt,O,dt,gt,Y,nt,w.data)}I.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,pt),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Ct),i.pixelStorei(i.UNPACK_SKIP_ROWS,Rt)}}function W(I,w,Y){let nt=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(nt=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(nt=i.TEXTURE_3D);let at=j(I,w),tt=w.source;e.bindTexture(nt,I.__webglTexture,i.TEXTURE0+Y);let Pt=n.get(tt);if(tt.version!==Pt.__version||at===!0){e.activeTexture(i.TEXTURE0+Y);let pt=ne.getPrimaries(ne.workingColorSpace),Ct=w.colorSpace===Ai?null:ne.getPrimaries(w.colorSpace),Rt=w.colorSpace===Ai||pt===Ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rt);let ft=x(w.image,!1,s.maxTextureSize);ft=He(w,ft);let vt=r.convert(w.format,w.colorSpace),Ot=r.convert(w.type),It=y(w.internalFormat,vt,Ot,w.colorSpace,w.isVideoTexture);P(nt,w);let _t,qt=w.mipmaps,O=w.isVideoTexture!==!0,dt=Pt.__version===void 0||at===!0,gt=tt.dataReady,St=C(w,ft);if(w.isDepthTexture)It=_(w.format===nr,w.type),dt&&(O?e.texStorage2D(i.TEXTURE_2D,1,It,ft.width,ft.height):e.texImage2D(i.TEXTURE_2D,0,It,ft.width,ft.height,0,vt,Ot,null));else if(w.isDataTexture)if(qt.length>0){O&&dt&&e.texStorage2D(i.TEXTURE_2D,St,It,qt[0].width,qt[0].height);for(let ct=0,rt=qt.length;ct<rt;ct++)_t=qt[ct],O?gt&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,_t.width,_t.height,vt,Ot,_t.data):e.texImage2D(i.TEXTURE_2D,ct,It,_t.width,_t.height,0,vt,Ot,_t.data);w.generateMipmaps=!1}else O?(dt&&e.texStorage2D(i.TEXTURE_2D,St,It,ft.width,ft.height),gt&&lt(w,ft,vt,Ot)):e.texImage2D(i.TEXTURE_2D,0,It,ft.width,ft.height,0,vt,Ot,ft.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){O&&dt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,It,qt[0].width,qt[0].height,ft.depth);for(let ct=0,rt=qt.length;ct<rt;ct++)if(_t=qt[ct],w.format!==wn)if(vt!==null)if(O){if(gt)if(w.layerUpdates.size>0){let Et=Wc(_t.width,_t.height,w.format,w.type);for(let Ht of w.layerUpdates){let ge=_t.data.subarray(Ht*Et/_t.data.BYTES_PER_ELEMENT,(Ht+1)*Et/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,Ht,_t.width,_t.height,1,vt,ge)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,_t.width,_t.height,ft.depth,vt,_t.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ct,It,_t.width,_t.height,ft.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else O?gt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,_t.width,_t.height,ft.depth,vt,Ot,_t.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ct,It,_t.width,_t.height,ft.depth,0,vt,Ot,_t.data)}else{O&&dt&&e.texStorage2D(i.TEXTURE_2D,St,It,qt[0].width,qt[0].height);for(let ct=0,rt=qt.length;ct<rt;ct++)_t=qt[ct],w.format!==wn?vt!==null?O?gt&&e.compressedTexSubImage2D(i.TEXTURE_2D,ct,0,0,_t.width,_t.height,vt,_t.data):e.compressedTexImage2D(i.TEXTURE_2D,ct,It,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?gt&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,_t.width,_t.height,vt,Ot,_t.data):e.texImage2D(i.TEXTURE_2D,ct,It,_t.width,_t.height,0,vt,Ot,_t.data)}else if(w.isDataArrayTexture)if(O){if(dt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,St,It,ft.width,ft.height,ft.depth),gt)if(w.layerUpdates.size>0){let ct=Wc(ft.width,ft.height,w.format,w.type);for(let rt of w.layerUpdates){let Et=ft.data.subarray(rt*ct/ft.data.BYTES_PER_ELEMENT,(rt+1)*ct/ft.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,rt,ft.width,ft.height,1,vt,Ot,Et)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ft.width,ft.height,ft.depth,vt,Ot,ft.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,It,ft.width,ft.height,ft.depth,0,vt,Ot,ft.data);else if(w.isData3DTexture)O?(dt&&e.texStorage3D(i.TEXTURE_3D,St,It,ft.width,ft.height,ft.depth),gt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ft.width,ft.height,ft.depth,vt,Ot,ft.data)):e.texImage3D(i.TEXTURE_3D,0,It,ft.width,ft.height,ft.depth,0,vt,Ot,ft.data);else if(w.isFramebufferTexture){if(dt)if(O)e.texStorage2D(i.TEXTURE_2D,St,It,ft.width,ft.height);else{let ct=ft.width,rt=ft.height;for(let Et=0;Et<St;Et++)e.texImage2D(i.TEXTURE_2D,Et,It,ct,rt,0,vt,Ot,null),ct>>=1,rt>>=1}}else if(qt.length>0){if(O&&dt){let ct=Pe(qt[0]);e.texStorage2D(i.TEXTURE_2D,St,It,ct.width,ct.height)}for(let ct=0,rt=qt.length;ct<rt;ct++)_t=qt[ct],O?gt&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,vt,Ot,_t):e.texImage2D(i.TEXTURE_2D,ct,It,vt,Ot,_t);w.generateMipmaps=!1}else if(O){if(dt){let ct=Pe(ft);e.texStorage2D(i.TEXTURE_2D,St,It,ct.width,ct.height)}gt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,vt,Ot,ft)}else e.texImage2D(i.TEXTURE_2D,0,It,vt,Ot,ft);g(w)&&p(nt),Pt.__version=tt.version,w.onUpdate&&w.onUpdate(w)}I.__version=w.version}function q(I,w,Y){if(w.image.length!==6)return;let nt=j(I,w),at=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+Y);let tt=n.get(at);if(at.version!==tt.__version||nt===!0){e.activeTexture(i.TEXTURE0+Y);let Pt=ne.getPrimaries(ne.workingColorSpace),pt=w.colorSpace===Ai?null:ne.getPrimaries(w.colorSpace),Ct=w.colorSpace===Ai||Pt===pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct);let Rt=w.isCompressedTexture||w.image[0].isCompressedTexture,ft=w.image[0]&&w.image[0].isDataTexture,vt=[];for(let rt=0;rt<6;rt++)!Rt&&!ft?vt[rt]=x(w.image[rt],!0,s.maxCubemapSize):vt[rt]=ft?w.image[rt].image:w.image[rt],vt[rt]=He(w,vt[rt]);let Ot=vt[0],It=r.convert(w.format,w.colorSpace),_t=r.convert(w.type),qt=y(w.internalFormat,It,_t,w.colorSpace),O=w.isVideoTexture!==!0,dt=tt.__version===void 0||nt===!0,gt=at.dataReady,St=C(w,Ot);P(i.TEXTURE_CUBE_MAP,w);let ct;if(Rt){O&&dt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,St,qt,Ot.width,Ot.height);for(let rt=0;rt<6;rt++){ct=vt[rt].mipmaps;for(let Et=0;Et<ct.length;Et++){let Ht=ct[Et];w.format!==wn?It!==null?O?gt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et,0,0,Ht.width,Ht.height,It,Ht.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et,qt,Ht.width,Ht.height,0,Ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):O?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et,0,0,Ht.width,Ht.height,It,_t,Ht.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et,qt,Ht.width,Ht.height,0,It,_t,Ht.data)}}}else{if(ct=w.mipmaps,O&&dt){ct.length>0&&St++;let rt=Pe(vt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,St,qt,rt.width,rt.height)}for(let rt=0;rt<6;rt++)if(ft){O?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,0,0,vt[rt].width,vt[rt].height,It,_t,vt[rt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,qt,vt[rt].width,vt[rt].height,0,It,_t,vt[rt].data);for(let Et=0;Et<ct.length;Et++){let ge=ct[Et].image[rt].image;O?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et+1,0,0,ge.width,ge.height,It,_t,ge.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et+1,qt,ge.width,ge.height,0,It,_t,ge.data)}}else{O?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,0,0,It,_t,vt[rt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,0,qt,It,_t,vt[rt]);for(let Et=0;Et<ct.length;Et++){let Ht=ct[Et];O?gt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et+1,0,0,It,_t,Ht.image[rt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+rt,Et+1,qt,It,_t,Ht.image[rt])}}}g(w)&&p(i.TEXTURE_CUBE_MAP),tt.__version=at.version,w.onUpdate&&w.onUpdate(w)}I.__version=w.version}function Q(I,w,Y,nt,at,tt){let Pt=r.convert(Y.format,Y.colorSpace),pt=r.convert(Y.type),Ct=y(Y.internalFormat,Pt,pt,Y.colorSpace),Rt=n.get(w),ft=n.get(Y);if(ft.__renderTarget=w,!Rt.__hasExternalTextures){let vt=Math.max(1,w.width>>tt),Ot=Math.max(1,w.height>>tt);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,tt,Ct,vt,Ot,w.depth,0,Pt,pt,null):e.texImage2D(at,tt,Ct,vt,Ot,0,Pt,pt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),bt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,nt,at,ft.__webglTexture,0,Yt(w)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,nt,at,ft.__webglTexture,tt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function it(I,w,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,I),w.depthBuffer){let nt=w.depthTexture,at=nt&&nt.isDepthTexture?nt.type:null,tt=_(w.stencilBuffer,at),Pt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=Yt(w);bt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pt,tt,w.width,w.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,pt,tt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,tt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Pt,i.RENDERBUFFER,I)}else{let nt=w.textures;for(let at=0;at<nt.length;at++){let tt=nt[at],Pt=r.convert(tt.format,tt.colorSpace),pt=r.convert(tt.type),Ct=y(tt.internalFormat,Pt,pt,tt.colorSpace),Rt=Yt(w);Y&&bt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,Ct,w.width,w.height):bt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Rt,Ct,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Ct,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function X(I,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let nt=n.get(w.depthTexture);nt.__renderTarget=w,(!nt.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),U(w.depthTexture,0);let at=nt.__webglTexture,tt=Yt(w);if(w.depthTexture.format===Gs)bt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0,tt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0);else if(w.depthTexture.format===nr)bt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0,tt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0);else throw new Error("Unknown depthTexture format")}function ot(I){let w=n.get(I),Y=I.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==I.depthTexture){let nt=I.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),nt){let at=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,nt.removeEventListener("dispose",at)};nt.addEventListener("dispose",at),w.__depthDisposeCallback=at}w.__boundDepthTexture=nt}if(I.depthTexture&&!w.__autoAllocateDepthBuffer){if(Y)throw new Error("target.depthTexture not supported in Cube render targets");let nt=I.texture.mipmaps;nt&&nt.length>0?X(w.__webglFramebuffer[0],I):X(w.__webglFramebuffer,I)}else if(Y){w.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[nt]),w.__webglDepthbuffer[nt]===void 0)w.__webglDepthbuffer[nt]=i.createRenderbuffer(),it(w.__webglDepthbuffer[nt],I,!1);else{let at=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=w.__webglDepthbuffer[nt];i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,tt)}}else{let nt=I.texture.mipmaps;if(nt&&nt.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),it(w.__webglDepthbuffer,I,!1);else{let at=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,tt)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function At(I,w,Y){let nt=n.get(I);w!==void 0&&Q(nt.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&ot(I)}function L(I){let w=I.texture,Y=n.get(I),nt=n.get(w);I.addEventListener("dispose",T);let at=I.textures,tt=I.isWebGLCubeRenderTarget===!0,Pt=at.length>1;if(Pt||(nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture()),nt.__version=w.version,o.memory.textures++),tt){Y.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(w.mipmaps&&w.mipmaps.length>0){Y.__webglFramebuffer[pt]=[];for(let Ct=0;Ct<w.mipmaps.length;Ct++)Y.__webglFramebuffer[pt][Ct]=i.createFramebuffer()}else Y.__webglFramebuffer[pt]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){Y.__webglFramebuffer=[];for(let pt=0;pt<w.mipmaps.length;pt++)Y.__webglFramebuffer[pt]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(Pt)for(let pt=0,Ct=at.length;pt<Ct;pt++){let Rt=n.get(at[pt]);Rt.__webglTexture===void 0&&(Rt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&bt(I)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let pt=0;pt<at.length;pt++){let Ct=at[pt];Y.__webglColorRenderbuffer[pt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[pt]);let Rt=r.convert(Ct.format,Ct.colorSpace),ft=r.convert(Ct.type),vt=y(Ct.internalFormat,Rt,ft,Ct.colorSpace,I.isXRRenderTarget===!0),Ot=Yt(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ot,vt,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,Y.__webglColorRenderbuffer[pt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),it(Y.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(tt){e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),P(i.TEXTURE_CUBE_MAP,w);for(let pt=0;pt<6;pt++)if(w.mipmaps&&w.mipmaps.length>0)for(let Ct=0;Ct<w.mipmaps.length;Ct++)Q(Y.__webglFramebuffer[pt][Ct],I,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Ct);else Q(Y.__webglFramebuffer[pt],I,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);g(w)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Pt){for(let pt=0,Ct=at.length;pt<Ct;pt++){let Rt=at[pt],ft=n.get(Rt),vt=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(vt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(vt,ft.__webglTexture),P(vt,Rt),Q(Y.__webglFramebuffer,I,Rt,i.COLOR_ATTACHMENT0+pt,vt,0),g(Rt)&&p(vt)}e.unbindTexture()}else{let pt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(pt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(pt,nt.__webglTexture),P(pt,w),w.mipmaps&&w.mipmaps.length>0)for(let Ct=0;Ct<w.mipmaps.length;Ct++)Q(Y.__webglFramebuffer[Ct],I,w,i.COLOR_ATTACHMENT0,pt,Ct);else Q(Y.__webglFramebuffer,I,w,i.COLOR_ATTACHMENT0,pt,0);g(w)&&p(pt),e.unbindTexture()}I.depthBuffer&&ot(I)}function Bt(I){let w=I.textures;for(let Y=0,nt=w.length;Y<nt;Y++){let at=w[Y];if(g(at)){let tt=S(I),Pt=n.get(at).__webglTexture;e.bindTexture(tt,Pt),p(tt),e.unbindTexture()}}}let Lt=[],wt=[];function mt(I){if(I.samples>0){if(bt(I)===!1){let w=I.textures,Y=I.width,nt=I.height,at=i.COLOR_BUFFER_BIT,tt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pt=n.get(I),pt=w.length>1;if(pt)for(let Rt=0;Rt<w.length;Rt++)e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer);let Ct=I.texture.mipmaps;Ct&&Ct.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let Rt=0;Rt<w.length;Rt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),pt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Rt]);let ft=n.get(w[Rt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ft,0)}i.blitFramebuffer(0,0,Y,nt,0,0,Y,nt,at,i.NEAREST),c===!0&&(Lt.length=0,wt.length=0,Lt.push(i.COLOR_ATTACHMENT0+Rt),I.depthBuffer&&I.resolveDepthBuffer===!1&&(Lt.push(tt),wt.push(tt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,wt)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pt)for(let Rt=0;Rt<w.length;Rt++){e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Rt]);let ft=n.get(w[Rt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Rt,i.TEXTURE_2D,ft,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let w=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Yt(I){return Math.min(s.maxSamples,I.samples)}function bt(I){let w=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Vt(I){let w=o.render.frame;u.get(I)!==w&&(u.set(I,w),I.update())}function He(I,w){let Y=I.colorSpace,nt=I.format,at=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||Y!==xi&&Y!==Ai&&(ne.getTransfer(Y)===he?(nt!==wn||at!==Gn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",Y)),w}function Pe(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=D,this.setTexture2D=U,this.setTexture2DArray=F,this.setTexture3D=K,this.setTextureCube=G,this.rebindTextures=At,this.setupRenderTarget=L,this.updateRenderTargetMipmap=Bt,this.updateMultisampleRenderTarget=mt,this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=Q,this.useMultisampledRTT=bt}function kx(i,t){function e(n,s=Ai){let r,o=ne.getTransfer(s);if(n===Gn)return i.UNSIGNED_BYTE;if(n===Ea)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Aa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ic)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ac)return i.BYTE;if(n===Cc)return i.SHORT;if(n===tr)return i.UNSIGNED_SHORT;if(n===Ta)return i.INT;if(n===Gi)return i.UNSIGNED_INT;if(n===ln)return i.FLOAT;if(n===Wn)return i.HALF_FLOAT;if(n===Pc)return i.ALPHA;if(n===Lc)return i.RGB;if(n===wn)return i.RGBA;if(n===Gs)return i.DEPTH_COMPONENT;if(n===nr)return i.DEPTH_STENCIL;if(n===Dc)return i.RED;if(n===Ca)return i.RED_INTEGER;if(n===Uc)return i.RG;if(n===Ra)return i.RG_INTEGER;if(n===Ia)return i.RGBA_INTEGER;if(n===$r||n===Kr||n===jr||n===Qr)if(o===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===$r)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Kr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===$r)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Kr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===jr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Qr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Pa||n===La||n===Da||n===Ua)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Pa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===La)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Da)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ua)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Na||n===Fa||n===Oa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Na||n===Fa)return o===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Oa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ba||n===za||n===ka||n===Va||n===Ha||n===Ga||n===Wa||n===Xa||n===qa||n===Ya||n===Za||n===Ja||n===$a||n===Ka)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ba)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===za)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ka)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Va)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ha)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ga)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Wa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Xa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===qa)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ya)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Za)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ja)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$a)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ka)return o===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ja||n===Qa||n===tl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ja)return o===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Qa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===el||n===nl||n===il||n===sl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===el)return r.COMPRESSED_RED_RGTC1_EXT;if(n===nl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===il)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===sl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===er?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Vx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ih=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Or(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Hn({vertexShader:Vx,fragmentShader:Hx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ne(new bi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sh=class extends _i{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,d=null,f=null,m=null,x=typeof XRWebGLBinding<"u",g=new ih,p={},S=e.getContextAttributes(),y=null,_=null,C=[],R=[],T=new Kt,A=null,M=new tn;M.viewport=new xe;let v=new tn;v.viewport=new xe;let b=[M,v],D=new da,B=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let q=C[W];return q===void 0&&(q=new Js,C[W]=q),q.getTargetRaySpace()},this.getControllerGrip=function(W){let q=C[W];return q===void 0&&(q=new Js,C[W]=q),q.getGripSpace()},this.getHand=function(W){let q=C[W];return q===void 0&&(q=new Js,C[W]=q),q.getHandSpace()};function U(W){let q=R.indexOf(W.inputSource);if(q===-1)return;let Q=C[q];Q!==void 0&&(Q.update(W.inputSource,W.frame,l||o),Q.dispatchEvent({type:W.type,data:W.inputSource}))}function F(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",K);for(let W=0;W<C.length;W++){let q=R[W];q!==null&&(R[W]=null,C[W].disconnect(q))}B=null,z=null,g.reset();for(let W in p)delete p[W];t.setRenderTarget(y),f=null,d=null,h=null,s=null,_=null,lt.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){a=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&x&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",F),s.addEventListener("inputsourceschange",K),S.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(T),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Q=null,it=null,X=null;S.depth&&(X=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=S.stencil?nr:Gs,it=S.stencil?er:Gi);let ot={colorFormat:e.RGBA8,depthFormat:X,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(ot),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),_=new Kn(d.textureWidth,d.textureHeight,{format:wn,type:Gn,depthTexture:new Fr(d.textureWidth,d.textureHeight,it,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Q={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new Kn(f.framebufferWidth,f.framebufferHeight,{format:wn,type:Gn,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),lt.setContext(s),lt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function K(W){for(let q=0;q<W.removed.length;q++){let Q=W.removed[q],it=R.indexOf(Q);it>=0&&(R[it]=null,C[it].disconnect(Q))}for(let q=0;q<W.added.length;q++){let Q=W.added[q],it=R.indexOf(Q);if(it===-1){for(let ot=0;ot<C.length;ot++)if(ot>=R.length){R.push(Q),it=ot;break}else if(R[ot]===null){R[ot]=Q,it=ot;break}if(it===-1)break}let X=C[it];X&&X.connect(Q)}}let G=new H,Z=new H;function N(W,q,Q){G.setFromMatrixPosition(q.matrixWorld),Z.setFromMatrixPosition(Q.matrixWorld);let it=G.distanceTo(Z),X=q.projectionMatrix.elements,ot=Q.projectionMatrix.elements,At=X[14]/(X[10]-1),L=X[14]/(X[10]+1),Bt=(X[9]+1)/X[5],Lt=(X[9]-1)/X[5],wt=(X[8]-1)/X[0],mt=(ot[8]+1)/ot[0],Yt=At*wt,bt=At*mt,Vt=it/(-wt+mt),He=Vt*-wt;if(q.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(He),W.translateZ(Vt),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),X[10]===-1)W.projectionMatrix.copy(q.projectionMatrix),W.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{let Pe=At+Vt,I=L+Vt,w=Yt-He,Y=bt+(it-He),nt=Bt*L/I*Pe,at=Lt*L/I*Pe;W.projectionMatrix.makePerspective(w,Y,nt,at,Pe,I),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function et(W,q){q===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(q.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;let q=W.near,Q=W.far;g.texture!==null&&(g.depthNear>0&&(q=g.depthNear),g.depthFar>0&&(Q=g.depthFar)),D.near=v.near=M.near=q,D.far=v.far=M.far=Q,(B!==D.near||z!==D.far)&&(s.updateRenderState({depthNear:D.near,depthFar:D.far}),B=D.near,z=D.far),D.layers.mask=W.layers.mask|6,M.layers.mask=D.layers.mask&3,v.layers.mask=D.layers.mask&5;let it=W.parent,X=D.cameras;et(D,it);for(let ot=0;ot<X.length;ot++)et(X[ot],it);X.length===2?N(D,M,v):D.projectionMatrix.copy(M.projectionMatrix),P(W,D,it)};function P(W,q,Q){Q===null?W.matrix.copy(q.matrixWorld):(W.matrix.copy(Q.matrixWorld),W.matrix.invert(),W.matrix.multiply(q.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(q.projectionMatrix),W.projectionMatrixInverse.copy(q.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=Ws*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(W){c=W,d!==null&&(d.fixedFoveation=W),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=W)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(W){return p[W]};let j=null;function ut(W,q){if(u=q.getViewerPose(l||o),m=q,u!==null){let Q=u.views;f!==null&&(t.setRenderTargetFramebuffer(_,f.framebuffer),t.setRenderTarget(_));let it=!1;Q.length!==D.cameras.length&&(D.cameras.length=0,it=!0);for(let L=0;L<Q.length;L++){let Bt=Q[L],Lt=null;if(f!==null)Lt=f.getViewport(Bt);else{let mt=h.getViewSubImage(d,Bt);Lt=mt.viewport,L===0&&(t.setRenderTargetTextures(_,mt.colorTexture,mt.depthStencilTexture),t.setRenderTarget(_))}let wt=b[L];wt===void 0&&(wt=new tn,wt.layers.enable(L),wt.viewport=new xe,b[L]=wt),wt.matrix.fromArray(Bt.transform.matrix),wt.matrix.decompose(wt.position,wt.quaternion,wt.scale),wt.projectionMatrix.fromArray(Bt.projectionMatrix),wt.projectionMatrixInverse.copy(wt.projectionMatrix).invert(),wt.viewport.set(Lt.x,Lt.y,Lt.width,Lt.height),L===0&&(D.matrix.copy(wt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),it===!0&&D.cameras.push(wt)}let X=s.enabledFeatures;if(X&&X.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){h=n.getBinding();let L=h.getDepthInformation(Q[0]);L&&L.isValid&&L.texture&&g.init(L,s.renderState)}if(X&&X.includes("camera-access")&&x){t.state.unbindTexture(),h=n.getBinding();for(let L=0;L<Q.length;L++){let Bt=Q[L].camera;if(Bt){let Lt=p[Bt];Lt||(Lt=new Or,p[Bt]=Lt);let wt=h.getCameraImage(Bt);Lt.sourceTexture=wt}}}}for(let Q=0;Q<C.length;Q++){let it=R[Q],X=C[Q];it!==null&&X!==void 0&&X.update(it,q,l||o)}j&&j(W,q),q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:q}),m=null}let lt=new wf;lt.setAnimationLoop(ut),this.setAnimationLoop=function(W){j=W},this.dispose=function(){}}},ds=new Mn,Gx=new ee;function Wx(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Vc(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,S,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),h(g,p)):p.isMeshPhongMaterial?(r(g,p),u(g,p)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,_)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),x(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,S,y):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Ze&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Ze&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let S=t.get(p),y=S.envMap,_=S.envMapRotation;y&&(g.envMap.value=y,ds.copy(_),ds.x*=-1,ds.y*=-1,ds.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(ds.y*=-1,ds.z*=-1),g.envMapRotation.value.setFromMatrix4(Gx.makeRotationFromEuler(ds)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,S,y){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*S,g.scale.value=y*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function u(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function h(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,S){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ze&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=S.texture,g.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function x(g,p){let S=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(S.matrixWorld),g.nearDistance.value=S.shadow.camera.near,g.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Xx(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(S,y){let _=y.program;n.uniformBlockBinding(S,_)}function l(S,y){let _=s[S.id];_===void 0&&(m(S),_=u(S),s[S.id]=_,S.addEventListener("dispose",g));let C=y.program;n.updateUBOMapping(S,C);let R=t.render.frame;r[S.id]!==R&&(d(S),r[S.id]=R)}function u(S){let y=h();S.__bindingPointIndex=y;let _=i.createBuffer(),C=S.__size,R=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,C,R),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,_),_}function h(){for(let S=0;S<a;S++)if(o.indexOf(S)===-1)return o.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){let y=s[S.id],_=S.uniforms,C=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let R=0,T=_.length;R<T;R++){let A=Array.isArray(_[R])?_[R]:[_[R]];for(let M=0,v=A.length;M<v;M++){let b=A[M];if(f(b,R,M,C)===!0){let D=b.__offset,B=Array.isArray(b.value)?b.value:[b.value],z=0;for(let U=0;U<B.length;U++){let F=B[U],K=x(F);typeof F=="number"||typeof F=="boolean"?(b.__data[0]=F,i.bufferSubData(i.UNIFORM_BUFFER,D+z,b.__data)):F.isMatrix3?(b.__data[0]=F.elements[0],b.__data[1]=F.elements[1],b.__data[2]=F.elements[2],b.__data[3]=0,b.__data[4]=F.elements[3],b.__data[5]=F.elements[4],b.__data[6]=F.elements[5],b.__data[7]=0,b.__data[8]=F.elements[6],b.__data[9]=F.elements[7],b.__data[10]=F.elements[8],b.__data[11]=0):(F.toArray(b.__data,z),z+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,D,b.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(S,y,_,C){let R=S.value,T=y+"_"+_;if(C[T]===void 0)return typeof R=="number"||typeof R=="boolean"?C[T]=R:C[T]=R.clone(),!0;{let A=C[T];if(typeof R=="number"||typeof R=="boolean"){if(A!==R)return C[T]=R,!0}else if(A.equals(R)===!1)return A.copy(R),!0}return!1}function m(S){let y=S.uniforms,_=0,C=16;for(let T=0,A=y.length;T<A;T++){let M=Array.isArray(y[T])?y[T]:[y[T]];for(let v=0,b=M.length;v<b;v++){let D=M[v],B=Array.isArray(D.value)?D.value:[D.value];for(let z=0,U=B.length;z<U;z++){let F=B[z],K=x(F),G=_%C,Z=G%K.boundary,N=G+Z;_+=Z,N!==0&&C-N<K.storage&&(_+=C-N),D.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=_,_+=K.storage}}}let R=_%C;return R>0&&(_+=C-R),S.__size=_,S.__cache={},this}function x(S){let y={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(y.boundary=4,y.storage=4):S.isVector2?(y.boundary=8,y.storage=8):S.isVector3||S.isColor?(y.boundary=16,y.storage=12):S.isVector4?(y.boundary=16,y.storage=16):S.isMatrix3?(y.boundary=48,y.storage=48):S.isMatrix4?(y.boundary=64,y.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),y}function g(S){let y=S.target;y.removeEventListener("dispose",g);let _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function p(){for(let S in s)i.deleteBuffer(s[S]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var cl=class{constructor(t={}){let{canvas:e=Ju(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,p=null,S=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,C=!1;this._outputColorSpace=Fe;let R=0,T=0,A=null,M=-1,v=null,b=new xe,D=new xe,B=null,z=new Gt(0),U=0,F=e.width,K=e.height,G=1,Z=null,N=null,et=new xe(0,0,F,K),P=new xe(0,0,F,K),j=!1,ut=new Ks,lt=!1,W=!1,q=new ee,Q=new H,it=new xe,X={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ot=!1;function At(){return A===null?G:1}let L=n;function Bt(E,k){return e.getContext(E,k)}try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",gt,!1),e.addEventListener("webglcontextrestored",St,!1),e.addEventListener("webglcontextcreationerror",ct,!1),L===null){let k="webgl2";if(L=Bt(k,E),L===null)throw Bt(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let Lt,wt,mt,Yt,bt,Vt,He,Pe,I,w,Y,nt,at,tt,Pt,pt,Ct,Rt,ft,vt,Ot,It,_t,qt;function O(){Lt=new cg(L),Lt.init(),It=new kx(L,Lt),wt=new ng(L,Lt,t,It),mt=new Bx(L,Lt),wt.reversedDepthBuffer&&d&&mt.buffers.depth.setReversed(!0),Yt=new fg(L),bt=new Tx,Vt=new zx(L,Lt,mt,bt,wt,It,Yt),He=new sg(_),Pe=new lg(_),I=new _p(L),_t=new tg(L,I),w=new hg(L,I,Yt,_t),Y=new pg(L,w,I,Yt),ft=new dg(L,wt,Vt),pt=new ig(bt),nt=new wx(_,He,Pe,Lt,wt,_t,pt),at=new Wx(_,bt),tt=new Ax,Pt=new Dx(Lt),Rt=new Q0(_,He,Pe,mt,Y,f,c),Ct=new Fx(_,Y,wt),qt=new Xx(L,Yt,wt,mt),vt=new eg(L,Lt,Yt),Ot=new ug(L,Lt,Yt),Yt.programs=nt.programs,_.capabilities=wt,_.extensions=Lt,_.properties=bt,_.renderLists=tt,_.shadowMap=Ct,_.state=mt,_.info=Yt}O();let dt=new sh(_,L);this.xr=dt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let E=Lt.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Lt.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(E){E!==void 0&&(G=E,this.setSize(F,K,!1))},this.getSize=function(E){return E.set(F,K)},this.setSize=function(E,k,J=!0){if(dt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=E,K=k,e.width=Math.floor(E*G),e.height=Math.floor(k*G),J===!0&&(e.style.width=E+"px",e.style.height=k+"px"),this.setViewport(0,0,E,k)},this.getDrawingBufferSize=function(E){return E.set(F*G,K*G).floor()},this.setDrawingBufferSize=function(E,k,J){F=E,K=k,G=J,e.width=Math.floor(E*J),e.height=Math.floor(k*J),this.setViewport(0,0,E,k)},this.getCurrentViewport=function(E){return E.copy(b)},this.getViewport=function(E){return E.copy(et)},this.setViewport=function(E,k,J,$){E.isVector4?et.set(E.x,E.y,E.z,E.w):et.set(E,k,J,$),mt.viewport(b.copy(et).multiplyScalar(G).round())},this.getScissor=function(E){return E.copy(P)},this.setScissor=function(E,k,J,$){E.isVector4?P.set(E.x,E.y,E.z,E.w):P.set(E,k,J,$),mt.scissor(D.copy(P).multiplyScalar(G).round())},this.getScissorTest=function(){return j},this.setScissorTest=function(E){mt.setScissorTest(j=E)},this.setOpaqueSort=function(E){Z=E},this.setTransparentSort=function(E){N=E},this.getClearColor=function(E){return E.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor(...arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha(...arguments)},this.clear=function(E=!0,k=!0,J=!0){let $=0;if(E){let V=!1;if(A!==null){let ht=A.texture.format;V=ht===Ia||ht===Ra||ht===Ca}if(V){let ht=A.texture.type,yt=ht===Gn||ht===Gi||ht===tr||ht===er||ht===Ea||ht===Aa,Tt=Rt.getClearColor(),Mt=Rt.getClearAlpha(),Ft=Tt.r,zt=Tt.g,Dt=Tt.b;yt?(m[0]=Ft,m[1]=zt,m[2]=Dt,m[3]=Mt,L.clearBufferuiv(L.COLOR,0,m)):(x[0]=Ft,x[1]=zt,x[2]=Dt,x[3]=Mt,L.clearBufferiv(L.COLOR,0,x))}else $|=L.COLOR_BUFFER_BIT}k&&($|=L.DEPTH_BUFFER_BIT),J&&($|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",gt,!1),e.removeEventListener("webglcontextrestored",St,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),Rt.dispose(),tt.dispose(),Pt.dispose(),bt.dispose(),He.dispose(),Pe.dispose(),Y.dispose(),_t.dispose(),qt.dispose(),nt.dispose(),dt.dispose(),dt.removeEventListener("sessionstart",Zn),dt.removeEventListener("sessionend",Ah),$i.stop()};function gt(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function St(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;let E=Yt.autoReset,k=Ct.enabled,J=Ct.autoUpdate,$=Ct.needsUpdate,V=Ct.type;O(),Yt.autoReset=E,Ct.enabled=k,Ct.autoUpdate=J,Ct.needsUpdate=$,Ct.type=V}function ct(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function rt(E){let k=E.target;k.removeEventListener("dispose",rt),Et(k)}function Et(E){Ht(E),bt.remove(E)}function Ht(E){let k=bt.get(E).programs;k!==void 0&&(k.forEach(function(J){nt.releaseProgram(J)}),E.isShaderMaterial&&nt.releaseShaderCache(E))}this.renderBufferDirect=function(E,k,J,$,V,ht){k===null&&(k=X);let yt=V.isMesh&&V.matrixWorld.determinant()<0,Tt=dd(E,k,J,$,V);mt.setMaterial($,yt);let Mt=J.index,Ft=1;if($.wireframe===!0){if(Mt=w.getWireframeAttribute(J),Mt===void 0)return;Ft=2}let zt=J.drawRange,Dt=J.attributes.position,Qt=zt.start*Ft,ue=(zt.start+zt.count)*Ft;ht!==null&&(Qt=Math.max(Qt,ht.start*Ft),ue=Math.min(ue,(ht.start+ht.count)*Ft)),Mt!==null?(Qt=Math.max(Qt,0),ue=Math.min(ue,Mt.count)):Dt!=null&&(Qt=Math.max(Qt,0),ue=Math.min(ue,Dt.count));let Ce=ue-Qt;if(Ce<0||Ce===1/0)return;_t.setup(V,$,Tt,J,Mt);let ye,pe=vt;if(Mt!==null&&(ye=I.get(Mt),pe=Ot,pe.setIndex(ye)),V.isMesh)$.wireframe===!0?(mt.setLineWidth($.wireframeLinewidth*At()),pe.setMode(L.LINES)):pe.setMode(L.TRIANGLES);else if(V.isLine){let Ut=$.linewidth;Ut===void 0&&(Ut=1),mt.setLineWidth(Ut*At()),V.isLineSegments?pe.setMode(L.LINES):V.isLineLoop?pe.setMode(L.LINE_LOOP):pe.setMode(L.LINE_STRIP)}else V.isPoints?pe.setMode(L.POINTS):V.isSprite&&pe.setMode(L.TRIANGLES);if(V.isBatchedMesh)if(V._multiDrawInstances!==null)qs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),pe.renderMultiDrawInstances(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount,V._multiDrawInstances);else if(Lt.get("WEBGL_multi_draw"))pe.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else{let Ut=V._multiDrawStarts,Se=V._multiDrawCounts,re=V._multiDrawCount,xn=Mt?I.get(Mt).bytesPerElement:1,Ts=bt.get($).currentProgram.getUniforms();for(let _n=0;_n<re;_n++)Ts.setValue(L,"_gl_DrawID",_n),pe.render(Ut[_n]/xn,Se[_n])}else if(V.isInstancedMesh)pe.renderInstances(Qt,Ce,V.count);else if(J.isInstancedBufferGeometry){let Ut=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Se=Math.min(J.instanceCount,Ut);pe.renderInstances(Qt,Ce,Se)}else pe.render(Qt,Ce)};function ge(E,k,J){E.transparent===!0&&E.side===dn&&E.forceSinglePass===!1?(E.side=Ze,E.needsUpdate=!0,yo(E,k,J),E.side=gi,E.needsUpdate=!0,yo(E,k,J),E.side=dn):yo(E,k,J)}this.compile=function(E,k,J=null){J===null&&(J=E),p=Pt.get(J),p.init(k),y.push(p),J.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),E!==J&&E.traverseVisible(function(V){V.isLight&&V.layers.test(k.layers)&&(p.pushLight(V),V.castShadow&&p.pushShadow(V))}),p.setupLights();let $=new Set;return E.traverse(function(V){if(!(V.isMesh||V.isPoints||V.isLine||V.isSprite))return;let ht=V.material;if(ht)if(Array.isArray(ht))for(let yt=0;yt<ht.length;yt++){let Tt=ht[yt];ge(Tt,J,V),$.add(Tt)}else ge(ht,J,V),$.add(ht)}),p=y.pop(),$},this.compileAsync=function(E,k,J=null){let $=this.compile(E,k,J);return new Promise(V=>{function ht(){if($.forEach(function(yt){bt.get(yt).currentProgram.isReady()&&$.delete(yt)}),$.size===0){V(E);return}setTimeout(ht,10)}Lt.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let oe=null;function ai(E){oe&&oe(E)}function Zn(){$i.stop()}function Ah(){$i.start()}let $i=new wf;$i.setAnimationLoop(ai),typeof self<"u"&&$i.setContext(self),this.setAnimationLoop=function(E){oe=E,dt.setAnimationLoop(E),E===null?$i.stop():$i.start()},dt.addEventListener("sessionstart",Zn),dt.addEventListener("sessionend",Ah),this.render=function(E,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),dt.enabled===!0&&dt.isPresenting===!0&&(dt.cameraAutoUpdate===!0&&dt.updateCamera(k),k=dt.getCamera()),E.isScene===!0&&E.onBeforeRender(_,E,k,A),p=Pt.get(E,y.length),p.init(k),y.push(p),q.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),ut.setFromProjectionMatrix(q,Vn,k.reversedDepth),W=this.localClippingEnabled,lt=pt.init(this.clippingPlanes,W),g=tt.get(E,S.length),g.init(),S.push(g),dt.enabled===!0&&dt.isPresenting===!0){let ht=_.xr.getDepthSensingMesh();ht!==null&&Ol(ht,k,-1/0,_.sortObjects)}Ol(E,k,0,_.sortObjects),g.finish(),_.sortObjects===!0&&g.sort(Z,N),ot=dt.enabled===!1||dt.isPresenting===!1||dt.hasDepthSensing()===!1,ot&&Rt.addToRenderList(g,E),this.info.render.frame++,lt===!0&&pt.beginShadows();let J=p.state.shadowsArray;Ct.render(J,E,k),lt===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset();let $=g.opaque,V=g.transmissive;if(p.setupLights(),k.isArrayCamera){let ht=k.cameras;if(V.length>0)for(let yt=0,Tt=ht.length;yt<Tt;yt++){let Mt=ht[yt];Rh($,V,E,Mt)}ot&&Rt.render(E);for(let yt=0,Tt=ht.length;yt<Tt;yt++){let Mt=ht[yt];Ch(g,E,Mt,Mt.viewport)}}else V.length>0&&Rh($,V,E,k),ot&&Rt.render(E),Ch(g,E,k);A!==null&&T===0&&(Vt.updateMultisampleRenderTarget(A),Vt.updateRenderTargetMipmap(A)),E.isScene===!0&&E.onAfterRender(_,E,k),_t.resetDefaultState(),M=-1,v=null,y.pop(),y.length>0?(p=y[y.length-1],lt===!0&&pt.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,S.pop(),S.length>0?g=S[S.length-1]:g=null};function Ol(E,k,J,$){if(E.visible===!1)return;if(E.layers.test(k.layers)){if(E.isGroup)J=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(k);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||ut.intersectsSprite(E)){$&&it.setFromMatrixPosition(E.matrixWorld).applyMatrix4(q);let yt=Y.update(E),Tt=E.material;Tt.visible&&g.push(E,yt,Tt,J,it.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||ut.intersectsObject(E))){let yt=Y.update(E),Tt=E.material;if($&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),it.copy(E.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),it.copy(yt.boundingSphere.center)),it.applyMatrix4(E.matrixWorld).applyMatrix4(q)),Array.isArray(Tt)){let Mt=yt.groups;for(let Ft=0,zt=Mt.length;Ft<zt;Ft++){let Dt=Mt[Ft],Qt=Tt[Dt.materialIndex];Qt&&Qt.visible&&g.push(E,yt,Qt,J,it.z,Dt)}}else Tt.visible&&g.push(E,yt,Tt,J,it.z,null)}}let ht=E.children;for(let yt=0,Tt=ht.length;yt<Tt;yt++)Ol(ht[yt],k,J,$)}function Ch(E,k,J,$){let V=E.opaque,ht=E.transmissive,yt=E.transparent;p.setupLightsView(J),lt===!0&&pt.setGlobalState(_.clippingPlanes,J),$&&mt.viewport(b.copy($)),V.length>0&&_o(V,k,J),ht.length>0&&_o(ht,k,J),yt.length>0&&_o(yt,k,J),mt.buffers.depth.setTest(!0),mt.buffers.depth.setMask(!0),mt.buffers.color.setMask(!0),mt.setPolygonOffset(!1)}function Rh(E,k,J,$){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[$.id]===void 0&&(p.state.transmissionRenderTarget[$.id]=new Kn(1,1,{generateMipmaps:!0,type:Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float")?Wn:Gn,minFilter:Ei,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let ht=p.state.transmissionRenderTarget[$.id],yt=$.viewport||b;ht.setSize(yt.z*_.transmissionResolutionScale,yt.w*_.transmissionResolutionScale);let Tt=_.getRenderTarget(),Mt=_.getActiveCubeFace(),Ft=_.getActiveMipmapLevel();_.setRenderTarget(ht),_.getClearColor(z),U=_.getClearAlpha(),U<1&&_.setClearColor(16777215,.5),_.clear(),ot&&Rt.render(J);let zt=_.toneMapping;_.toneMapping=Ti;let Dt=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),p.setupLightsView($),lt===!0&&pt.setGlobalState(_.clippingPlanes,$),_o(E,J,$),Vt.updateMultisampleRenderTarget(ht),Vt.updateRenderTargetMipmap(ht),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Qt=!1;for(let ue=0,Ce=k.length;ue<Ce;ue++){let ye=k[ue],pe=ye.object,Ut=ye.geometry,Se=ye.material,re=ye.group;if(Se.side===dn&&pe.layers.test($.layers)){let xn=Se.side;Se.side=Ze,Se.needsUpdate=!0,Ih(pe,J,$,Ut,Se,re),Se.side=xn,Se.needsUpdate=!0,Qt=!0}}Qt===!0&&(Vt.updateMultisampleRenderTarget(ht),Vt.updateRenderTargetMipmap(ht))}_.setRenderTarget(Tt,Mt,Ft),_.setClearColor(z,U),Dt!==void 0&&($.viewport=Dt),_.toneMapping=zt}function _o(E,k,J){let $=k.isScene===!0?k.overrideMaterial:null;for(let V=0,ht=E.length;V<ht;V++){let yt=E[V],Tt=yt.object,Mt=yt.geometry,Ft=yt.group,zt=yt.material;zt.allowOverride===!0&&$!==null&&(zt=$),Tt.layers.test(J.layers)&&Ih(Tt,k,J,Mt,zt,Ft)}}function Ih(E,k,J,$,V,ht){E.onBeforeRender(_,k,J,$,V,ht),E.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),V.onBeforeRender(_,k,J,$,E,ht),V.transparent===!0&&V.side===dn&&V.forceSinglePass===!1?(V.side=Ze,V.needsUpdate=!0,_.renderBufferDirect(J,k,$,V,E,ht),V.side=gi,V.needsUpdate=!0,_.renderBufferDirect(J,k,$,V,E,ht),V.side=dn):_.renderBufferDirect(J,k,$,V,E,ht),E.onAfterRender(_,k,J,$,V,ht)}function yo(E,k,J){k.isScene!==!0&&(k=X);let $=bt.get(E),V=p.state.lights,ht=p.state.shadowsArray,yt=V.state.version,Tt=nt.getParameters(E,V.state,ht,k,J),Mt=nt.getProgramCacheKey(Tt),Ft=$.programs;$.environment=E.isMeshStandardMaterial?k.environment:null,$.fog=k.fog,$.envMap=(E.isMeshStandardMaterial?Pe:He).get(E.envMap||$.environment),$.envMapRotation=$.environment!==null&&E.envMap===null?k.environmentRotation:E.envMapRotation,Ft===void 0&&(E.addEventListener("dispose",rt),Ft=new Map,$.programs=Ft);let zt=Ft.get(Mt);if(zt!==void 0){if($.currentProgram===zt&&$.lightsStateVersion===yt)return Lh(E,Tt),zt}else Tt.uniforms=nt.getUniforms(E),E.onBeforeCompile(Tt,_),zt=nt.acquireProgram(Tt,Mt),Ft.set(Mt,zt),$.uniforms=Tt.uniforms;let Dt=$.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Dt.clippingPlanes=pt.uniform),Lh(E,Tt),$.needsLights=md(E),$.lightsStateVersion=yt,$.needsLights&&(Dt.ambientLightColor.value=V.state.ambient,Dt.lightProbe.value=V.state.probe,Dt.directionalLights.value=V.state.directional,Dt.directionalLightShadows.value=V.state.directionalShadow,Dt.spotLights.value=V.state.spot,Dt.spotLightShadows.value=V.state.spotShadow,Dt.rectAreaLights.value=V.state.rectArea,Dt.ltc_1.value=V.state.rectAreaLTC1,Dt.ltc_2.value=V.state.rectAreaLTC2,Dt.pointLights.value=V.state.point,Dt.pointLightShadows.value=V.state.pointShadow,Dt.hemisphereLights.value=V.state.hemi,Dt.directionalShadowMap.value=V.state.directionalShadowMap,Dt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Dt.spotShadowMap.value=V.state.spotShadowMap,Dt.spotLightMatrix.value=V.state.spotLightMatrix,Dt.spotLightMap.value=V.state.spotLightMap,Dt.pointShadowMap.value=V.state.pointShadowMap,Dt.pointShadowMatrix.value=V.state.pointShadowMatrix),$.currentProgram=zt,$.uniformsList=null,zt}function Ph(E){if(E.uniformsList===null){let k=E.currentProgram.getUniforms();E.uniformsList=rr.seqWithValue(k.seq,E.uniforms)}return E.uniformsList}function Lh(E,k){let J=bt.get(E);J.outputColorSpace=k.outputColorSpace,J.batching=k.batching,J.batchingColor=k.batchingColor,J.instancing=k.instancing,J.instancingColor=k.instancingColor,J.instancingMorph=k.instancingMorph,J.skinning=k.skinning,J.morphTargets=k.morphTargets,J.morphNormals=k.morphNormals,J.morphColors=k.morphColors,J.morphTargetsCount=k.morphTargetsCount,J.numClippingPlanes=k.numClippingPlanes,J.numIntersection=k.numClipIntersection,J.vertexAlphas=k.vertexAlphas,J.vertexTangents=k.vertexTangents,J.toneMapping=k.toneMapping}function dd(E,k,J,$,V){k.isScene!==!0&&(k=X),Vt.resetTextureUnits();let ht=k.fog,yt=$.isMeshStandardMaterial?k.environment:null,Tt=A===null?_.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:xi,Mt=($.isMeshStandardMaterial?Pe:He).get($.envMap||yt),Ft=$.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,zt=!!J.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Dt=!!J.morphAttributes.position,Qt=!!J.morphAttributes.normal,ue=!!J.morphAttributes.color,Ce=Ti;$.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ce=_.toneMapping);let ye=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,pe=ye!==void 0?ye.length:0,Ut=bt.get($),Se=p.state.lights;if(lt===!0&&(W===!0||E!==v)){let rn=E===v&&$.id===M;pt.setState($,E,rn)}let re=!1;$.version===Ut.__version?(Ut.needsLights&&Ut.lightsStateVersion!==Se.state.version||Ut.outputColorSpace!==Tt||V.isBatchedMesh&&Ut.batching===!1||!V.isBatchedMesh&&Ut.batching===!0||V.isBatchedMesh&&Ut.batchingColor===!0&&V.colorTexture===null||V.isBatchedMesh&&Ut.batchingColor===!1&&V.colorTexture!==null||V.isInstancedMesh&&Ut.instancing===!1||!V.isInstancedMesh&&Ut.instancing===!0||V.isSkinnedMesh&&Ut.skinning===!1||!V.isSkinnedMesh&&Ut.skinning===!0||V.isInstancedMesh&&Ut.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ut.instancingColor===!1&&V.instanceColor!==null||V.isInstancedMesh&&Ut.instancingMorph===!0&&V.morphTexture===null||V.isInstancedMesh&&Ut.instancingMorph===!1&&V.morphTexture!==null||Ut.envMap!==Mt||$.fog===!0&&Ut.fog!==ht||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==pt.numPlanes||Ut.numIntersection!==pt.numIntersection)||Ut.vertexAlphas!==Ft||Ut.vertexTangents!==zt||Ut.morphTargets!==Dt||Ut.morphNormals!==Qt||Ut.morphColors!==ue||Ut.toneMapping!==Ce||Ut.morphTargetsCount!==pe)&&(re=!0):(re=!0,Ut.__version=$.version);let xn=Ut.currentProgram;re===!0&&(xn=yo($,k,V));let Ts=!1,_n=!1,pr=!1,we=xn.getUniforms(),Cn=Ut.uniforms;if(mt.useProgram(xn.program)&&(Ts=!0,_n=!0,pr=!0),$.id!==M&&(M=$.id,_n=!0),Ts||v!==E){mt.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),we.setValue(L,"projectionMatrix",E.projectionMatrix),we.setValue(L,"viewMatrix",E.matrixWorldInverse);let un=we.map.cameraPosition;un!==void 0&&un.setValue(L,Q.setFromMatrixPosition(E.matrixWorld)),wt.logarithmicDepthBuffer&&we.setValue(L,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&we.setValue(L,"isOrthographic",E.isOrthographicCamera===!0),v!==E&&(v=E,_n=!0,pr=!0)}if(V.isSkinnedMesh){we.setOptional(L,V,"bindMatrix"),we.setOptional(L,V,"bindMatrixInverse");let rn=V.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),we.setValue(L,"boneTexture",rn.boneTexture,Vt))}V.isBatchedMesh&&(we.setOptional(L,V,"batchingTexture"),we.setValue(L,"batchingTexture",V._matricesTexture,Vt),we.setOptional(L,V,"batchingIdTexture"),we.setValue(L,"batchingIdTexture",V._indirectTexture,Vt),we.setOptional(L,V,"batchingColorTexture"),V._colorsTexture!==null&&we.setValue(L,"batchingColorTexture",V._colorsTexture,Vt));let Rn=J.morphAttributes;if((Rn.position!==void 0||Rn.normal!==void 0||Rn.color!==void 0)&&ft.update(V,J,xn),(_n||Ut.receiveShadow!==V.receiveShadow)&&(Ut.receiveShadow=V.receiveShadow,we.setValue(L,"receiveShadow",V.receiveShadow)),$.isMeshGouraudMaterial&&$.envMap!==null&&(Cn.envMap.value=Mt,Cn.flipEnvMap.value=Mt.isCubeTexture&&Mt.isRenderTargetTexture===!1?-1:1),$.isMeshStandardMaterial&&$.envMap===null&&k.environment!==null&&(Cn.envMapIntensity.value=k.environmentIntensity),_n&&(we.setValue(L,"toneMappingExposure",_.toneMappingExposure),Ut.needsLights&&pd(Cn,pr),ht&&$.fog===!0&&at.refreshFogUniforms(Cn,ht),at.refreshMaterialUniforms(Cn,$,G,K,p.state.transmissionRenderTarget[E.id]),rr.upload(L,Ph(Ut),Cn,Vt)),$.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(rr.upload(L,Ph(Ut),Cn,Vt),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&we.setValue(L,"center",V.center),we.setValue(L,"modelViewMatrix",V.modelViewMatrix),we.setValue(L,"normalMatrix",V.normalMatrix),we.setValue(L,"modelMatrix",V.matrixWorld),$.isShaderMaterial||$.isRawShaderMaterial){let rn=$.uniformsGroups;for(let un=0,Bl=rn.length;un<Bl;un++){let Ki=rn[un];qt.update(Ki,xn),qt.bind(Ki,xn)}}return xn}function pd(E,k){E.ambientLightColor.needsUpdate=k,E.lightProbe.needsUpdate=k,E.directionalLights.needsUpdate=k,E.directionalLightShadows.needsUpdate=k,E.pointLights.needsUpdate=k,E.pointLightShadows.needsUpdate=k,E.spotLights.needsUpdate=k,E.spotLightShadows.needsUpdate=k,E.rectAreaLights.needsUpdate=k,E.hemisphereLights.needsUpdate=k}function md(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(E,k,J){let $=bt.get(E);$.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),bt.get(E.texture).__webglTexture=k,bt.get(E.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:J,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,k){let J=bt.get(E);J.__webglFramebuffer=k,J.__useDefaultFramebuffer=k===void 0};let gd=L.createFramebuffer();this.setRenderTarget=function(E,k=0,J=0){A=E,R=k,T=J;let $=!0,V=null,ht=!1,yt=!1;if(E){let Mt=bt.get(E);if(Mt.__useDefaultFramebuffer!==void 0)mt.bindFramebuffer(L.FRAMEBUFFER,null),$=!1;else if(Mt.__webglFramebuffer===void 0)Vt.setupRenderTarget(E);else if(Mt.__hasExternalTextures)Vt.rebindTextures(E,bt.get(E.texture).__webglTexture,bt.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let Dt=E.depthTexture;if(Mt.__boundDepthTexture!==Dt){if(Dt!==null&&bt.has(Dt)&&(E.width!==Dt.image.width||E.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Vt.setupDepthRenderbuffer(E)}}let Ft=E.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(yt=!0);let zt=bt.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(zt[k])?V=zt[k][J]:V=zt[k],ht=!0):E.samples>0&&Vt.useMultisampledRTT(E)===!1?V=bt.get(E).__webglMultisampledFramebuffer:Array.isArray(zt)?V=zt[J]:V=zt,b.copy(E.viewport),D.copy(E.scissor),B=E.scissorTest}else b.copy(et).multiplyScalar(G).floor(),D.copy(P).multiplyScalar(G).floor(),B=j;if(J!==0&&(V=gd),mt.bindFramebuffer(L.FRAMEBUFFER,V)&&$&&mt.drawBuffers(E,V),mt.viewport(b),mt.scissor(D),mt.setScissorTest(B),ht){let Mt=bt.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+k,Mt.__webglTexture,J)}else if(yt){let Mt=k;for(let Ft=0;Ft<E.textures.length;Ft++){let zt=bt.get(E.textures[Ft]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+Ft,zt.__webglTexture,J,Mt)}}else if(E!==null&&J!==0){let Mt=bt.get(E.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Mt.__webglTexture,J)}M=-1},this.readRenderTargetPixels=function(E,k,J,$,V,ht,yt,Tt=0){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(Mt=Mt[yt]),Mt){mt.bindFramebuffer(L.FRAMEBUFFER,Mt);try{let Ft=E.textures[Tt],zt=Ft.format,Dt=Ft.type;if(!wt.textureFormatReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!wt.textureTypeReadable(Dt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=E.width-$&&J>=0&&J<=E.height-V&&(E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Tt),L.readPixels(k,J,$,V,It.convert(zt),It.convert(Dt),ht))}finally{let Ft=A!==null?bt.get(A).__webglFramebuffer:null;mt.bindFramebuffer(L.FRAMEBUFFER,Ft)}}},this.readRenderTargetPixelsAsync=async function(E,k,J,$,V,ht,yt,Tt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=bt.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&yt!==void 0&&(Mt=Mt[yt]),Mt)if(k>=0&&k<=E.width-$&&J>=0&&J<=E.height-V){mt.bindFramebuffer(L.FRAMEBUFFER,Mt);let Ft=E.textures[Tt],zt=Ft.format,Dt=Ft.type;if(!wt.textureFormatReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!wt.textureTypeReadable(Dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Qt=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Qt),L.bufferData(L.PIXEL_PACK_BUFFER,ht.byteLength,L.STREAM_READ),E.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+Tt),L.readPixels(k,J,$,V,It.convert(zt),It.convert(Dt),0);let ue=A!==null?bt.get(A).__webglFramebuffer:null;mt.bindFramebuffer(L.FRAMEBUFFER,ue);let Ce=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await $u(L,Ce,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Qt),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,ht),L.deleteBuffer(Qt),L.deleteSync(Ce),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,k=null,J=0){let $=Math.pow(2,-J),V=Math.floor(E.image.width*$),ht=Math.floor(E.image.height*$),yt=k!==null?k.x:0,Tt=k!==null?k.y:0;Vt.setTexture2D(E,0),L.copyTexSubImage2D(L.TEXTURE_2D,J,0,0,yt,Tt,V,ht),mt.unbindTexture()};let xd=L.createFramebuffer(),_d=L.createFramebuffer();this.copyTextureToTexture=function(E,k,J=null,$=null,V=0,ht=null){ht===null&&(V!==0?(qs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ht=V,V=0):ht=0);let yt,Tt,Mt,Ft,zt,Dt,Qt,ue,Ce,ye=E.isCompressedTexture?E.mipmaps[ht]:E.image;if(J!==null)yt=J.max.x-J.min.x,Tt=J.max.y-J.min.y,Mt=J.isBox3?J.max.z-J.min.z:1,Ft=J.min.x,zt=J.min.y,Dt=J.isBox3?J.min.z:0;else{let Rn=Math.pow(2,-V);yt=Math.floor(ye.width*Rn),Tt=Math.floor(ye.height*Rn),E.isDataArrayTexture?Mt=ye.depth:E.isData3DTexture?Mt=Math.floor(ye.depth*Rn):Mt=1,Ft=0,zt=0,Dt=0}$!==null?(Qt=$.x,ue=$.y,Ce=$.z):(Qt=0,ue=0,Ce=0);let pe=It.convert(k.format),Ut=It.convert(k.type),Se;k.isData3DTexture?(Vt.setTexture3D(k,0),Se=L.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(Vt.setTexture2DArray(k,0),Se=L.TEXTURE_2D_ARRAY):(Vt.setTexture2D(k,0),Se=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,k.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,k.unpackAlignment);let re=L.getParameter(L.UNPACK_ROW_LENGTH),xn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Ts=L.getParameter(L.UNPACK_SKIP_PIXELS),_n=L.getParameter(L.UNPACK_SKIP_ROWS),pr=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,ye.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,ye.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ft),L.pixelStorei(L.UNPACK_SKIP_ROWS,zt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Dt);let we=E.isDataArrayTexture||E.isData3DTexture,Cn=k.isDataArrayTexture||k.isData3DTexture;if(E.isDepthTexture){let Rn=bt.get(E),rn=bt.get(k),un=bt.get(Rn.__renderTarget),Bl=bt.get(rn.__renderTarget);mt.bindFramebuffer(L.READ_FRAMEBUFFER,un.__webglFramebuffer),mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Bl.__webglFramebuffer);for(let Ki=0;Ki<Mt;Ki++)we&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,bt.get(E).__webglTexture,V,Dt+Ki),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,bt.get(k).__webglTexture,ht,Ce+Ki)),L.blitFramebuffer(Ft,zt,yt,Tt,Qt,ue,yt,Tt,L.DEPTH_BUFFER_BIT,L.NEAREST);mt.bindFramebuffer(L.READ_FRAMEBUFFER,null),mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(V!==0||E.isRenderTargetTexture||bt.has(E)){let Rn=bt.get(E),rn=bt.get(k);mt.bindFramebuffer(L.READ_FRAMEBUFFER,xd),mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,_d);for(let un=0;un<Mt;un++)we?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Rn.__webglTexture,V,Dt+un):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Rn.__webglTexture,V),Cn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,rn.__webglTexture,ht,Ce+un):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,rn.__webglTexture,ht),V!==0?L.blitFramebuffer(Ft,zt,yt,Tt,Qt,ue,yt,Tt,L.COLOR_BUFFER_BIT,L.NEAREST):Cn?L.copyTexSubImage3D(Se,ht,Qt,ue,Ce+un,Ft,zt,yt,Tt):L.copyTexSubImage2D(Se,ht,Qt,ue,Ft,zt,yt,Tt);mt.bindFramebuffer(L.READ_FRAMEBUFFER,null),mt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Cn?E.isDataTexture||E.isData3DTexture?L.texSubImage3D(Se,ht,Qt,ue,Ce,yt,Tt,Mt,pe,Ut,ye.data):k.isCompressedArrayTexture?L.compressedTexSubImage3D(Se,ht,Qt,ue,Ce,yt,Tt,Mt,pe,ye.data):L.texSubImage3D(Se,ht,Qt,ue,Ce,yt,Tt,Mt,pe,Ut,ye):E.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,ht,Qt,ue,yt,Tt,pe,Ut,ye.data):E.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,ht,Qt,ue,ye.width,ye.height,pe,ye.data):L.texSubImage2D(L.TEXTURE_2D,ht,Qt,ue,yt,Tt,pe,Ut,ye);L.pixelStorei(L.UNPACK_ROW_LENGTH,re),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,xn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ts),L.pixelStorei(L.UNPACK_SKIP_ROWS,_n),L.pixelStorei(L.UNPACK_SKIP_IMAGES,pr),ht===0&&k.generateMipmaps&&L.generateMipmap(Se),mt.unbindTexture()},this.initRenderTarget=function(E){bt.get(E).__webglFramebuffer===void 0&&Vt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?Vt.setTextureCube(E,0):E.isData3DTexture?Vt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?Vt.setTexture2DArray(E,0):Vt.setTexture2D(E,0),mt.unbindTexture()},this.resetState=function(){R=0,T=0,A=null,mt.reset(),_t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var ul=class extends Hr{constructor(t){super(t),this.type=Wn}parse(t){let o=function(A,M){switch(A){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(M||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(M||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(M||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(M||""))}},h=function(A,M,v){M=M||1024;let D=A.pos,B=-1,z=0,U="",F=String.fromCharCode.apply(null,new Uint16Array(A.subarray(D,D+128)));for(;0>(B=F.indexOf(`
`))&&z<M&&D<A.byteLength;)U+=F,z+=F.length,D+=128,F+=String.fromCharCode.apply(null,new Uint16Array(A.subarray(D,D+128)));return-1<B?(v!==!1&&(A.pos+=z+B+1),U+F.slice(0,B)):!1},d=function(A){let M=/^#\?(\S+)/,v=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,b=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,D=/^\s*FORMAT=(\S+)\s*$/,B=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,z={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},U,F;for((A.pos>=A.byteLength||!(U=h(A)))&&o(1,"no header found"),(F=U.match(M))||o(3,"bad initial token"),z.valid|=1,z.programtype=F[1],z.string+=U+`
`;U=h(A),U!==!1;){if(z.string+=U+`
`,U.charAt(0)==="#"){z.comments+=U+`
`;continue}if((F=U.match(v))&&(z.gamma=parseFloat(F[1])),(F=U.match(b))&&(z.exposure=parseFloat(F[1])),(F=U.match(D))&&(z.valid|=2,z.format=F[1]),(F=U.match(B))&&(z.valid|=4,z.height=parseInt(F[1],10),z.width=parseInt(F[2],10)),z.valid&2&&z.valid&4)break}return z.valid&2||o(3,"missing format specifier"),z.valid&4||o(3,"missing image size specifier"),z},f=function(A,M,v){let b=M;if(b<8||b>32767||A[0]!==2||A[1]!==2||A[2]&128)return new Uint8Array(A);b!==(A[2]<<8|A[3])&&o(3,"wrong scanline width");let D=new Uint8Array(4*M*v);D.length||o(4,"unable to allocate buffer space");let B=0,z=0,U=4*b,F=new Uint8Array(4),K=new Uint8Array(U),G=v;for(;G>0&&z<A.byteLength;){z+4>A.byteLength&&o(1),F[0]=A[z++],F[1]=A[z++],F[2]=A[z++],F[3]=A[z++],(F[0]!=2||F[1]!=2||(F[2]<<8|F[3])!=b)&&o(3,"bad rgbe scanline format");let Z=0,N;for(;Z<U&&z<A.byteLength;){N=A[z++];let P=N>128;if(P&&(N-=128),(N===0||Z+N>U)&&o(3,"bad scanline data"),P){let j=A[z++];for(let ut=0;ut<N;ut++)K[Z++]=j}else K.set(A.subarray(z,z+N),Z),Z+=N,z+=N}let et=b;for(let P=0;P<et;P++){let j=0;D[B]=K[P+j],j+=b,D[B+1]=K[P+j],j+=b,D[B+2]=K[P+j],j+=b,D[B+3]=K[P+j],B+=4}G--}return D},m=function(A,M,v,b){let D=A[M+3],B=Math.pow(2,D-128)/255;v[b+0]=A[M+0]*B,v[b+1]=A[M+1]*B,v[b+2]=A[M+2]*B,v[b+3]=1},x=function(A,M,v,b){let D=A[M+3],B=Math.pow(2,D-128)/255;v[b+0]=Bi.toHalfFloat(Math.min(A[M+0]*B,65504)),v[b+1]=Bi.toHalfFloat(Math.min(A[M+1]*B,65504)),v[b+2]=Bi.toHalfFloat(Math.min(A[M+2]*B,65504)),v[b+3]=Bi.toHalfFloat(1)},g=new Uint8Array(t);g.pos=0;let p=d(g),S=p.width,y=p.height,_=f(g.subarray(g.pos),S,y),C,R,T;switch(this.type){case ln:T=_.length/4;let A=new Float32Array(T*4);for(let v=0;v<T;v++)m(_,v*4,A,v*4);C=A,R=ln;break;case Wn:T=_.length/4;let M=new Uint16Array(T*4);for(let v=0;v<T;v++)x(_,v*4,M,v*4);C=M,R=Wn;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:S,height:y,data:C,header:p.string,gamma:p.gamma,exposure:p.exposure,type:R}}setDataType(t){return this.type=t,this}load(t,e,n,s){function r(o,a){switch(o.type){case ln:case Wn:o.colorSpace=xi,o.minFilter=Ye,o.magFilter=Ye,o.generateMipmaps=!1,o.flipY=!0;break}e&&e(o,a)}return super.load(t,r,n,s)}};var no=new H;function Dn(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;no.copy(t),no[n]=0,no.normalize();let l=.5*o/(o+a),u=1-no.angleTo(i)/c;return Math.sign(no[e])===1?u*l:a/(o+a)+l+l*(1-u)}var fl=class i extends Ln{constructor(t=1,e=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let c=new H,l=new H,u=new H(t,e,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,m=h.length/6,x=new H,g=.5/o;for(let p=0,S=0;p<h.length;p+=3,S+=2)switch(c.fromArray(h,p),l.copy(c),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),h[p+0]=u.x*Math.sign(c.x)+l.x*r,h[p+1]=u.y*Math.sign(c.y)+l.y*r,h[p+2]=u.z*Math.sign(c.z)+l.z*r,d[p+0]=l.x,d[p+1]=l.y,d[p+2]=l.z,Math.floor(p/m)){case 0:x.set(1,0,0),f[S+0]=Dn(x,l,"z","y",r,n),f[S+1]=1-Dn(x,l,"y","z",r,e);break;case 1:x.set(-1,0,0),f[S+0]=1-Dn(x,l,"z","y",r,n),f[S+1]=1-Dn(x,l,"y","z",r,e);break;case 2:x.set(0,1,0),f[S+0]=1-Dn(x,l,"x","z",r,t),f[S+1]=Dn(x,l,"z","x",r,n);break;case 3:x.set(0,-1,0),f[S+0]=1-Dn(x,l,"x","z",r,t),f[S+1]=1-Dn(x,l,"z","x",r,n);break;case 4:x.set(0,0,1),f[S+0]=1-Dn(x,l,"x","y",r,t),f[S+1]=1-Dn(x,l,"y","x",r,e);break;case 5:x.set(0,0,-1),f[S+0]=Dn(x,l,"x","y",r,t),f[S+1]=1-Dn(x,l,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};var{PI:Nt,sin:Jt,cos:De}=Math,cn=(...i)=>new H(...i);function ah(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296}function gl(i,t,e){let n=document.createElement("canvas");n.width=i,n.height=t,e(n.getContext("2d"),i,t);let s=new Nr(n);return s.anisotropy=4,s.colorSpace=Fe,s}var ml=new Map,dl=new Gt,Xn=cn(),ei=cn(),pl=new Pn,qx=new Mn;function gs(i,t){return ml.has(i)||ml.set(i,t()),ml.get(i)}function If(){ml.clear()}function Yx(i,t=20,e=0,n=2*Nt,s=0){let r=[],o=[],a=[],c=i.length-1;for(let u=0;u<=c;u++){let[h,d,f,m=0,x=0,g=1]=i[u];for(let p=0;p<=t;p++){let S=s+(p/t-.5)*n,y=e*Jt(Nt*u/c)*(Jt(4*S+17*h)+.57*Jt(7*S-41*h+u*.76)+.43*Jt(3*S+u*2.05)),_=T=>Math.sign(T)*Math.pow(Math.abs(T),g);r.push(m+_(Jt(S))*(d+y),h+y*.68,x+_(De(S))*(f+y*.8)),o.push(p/t,(h-i[0][0])/(i[c][0]-i[0][0]||1));let C=u*(t+1)+p,R=C+t+1;p<t&&u<c&&a.push(C,C+1,R,R,C+1,R+1)}}let l=new Xe;if(l.setAttribute("position",new ie(r,3)),l.setAttribute("uv",new ie(o,2)),l.setIndex(a),l.computeVertexNormals(),n>=2*Nt)for(let u=0;u<=c;u++){let h=u*(t+1),d=h+t,f=l.attributes.normal;Xn.fromBufferAttribute(f,h).add(ei.fromBufferAttribute(f,d)).normalize(),f.setXYZ(h,Xn.x,Xn.y,Xn.z),f.setXYZ(d,Xn.x,Xn.y,Xn.z)}return l}var Zx=cn(0,1,0),oh=cn(),Rf=new Pn,Jx=cn(1,1,1);function Un(i,t=!1){let e=new Map,n=0;function s(f,m,x,g,p,S,y=0,_=0,C=0,R=Jx,T=null){e.has(f)||e.set(f,{pos:[],normal:[],uv:[],color:[],index:[],bones:[]});let A=e.get(f),M=A.pos.length/3,{position:v,normal:b,uv:D}=x.attributes,B=x.index;T?pl.copy(T):pl.setFromEuler(qx.set(y,_,C,"YXZ")),dl.set(m);let z=i[f]?.userData.meters||0;for(let U=0;U<v.count;U++){Xn.fromBufferAttribute(v,U).multiply(R).applyQuaternion(pl),ei.fromBufferAttribute(b,U).divide(R).applyQuaternion(pl).normalize();let F=g+Xn.x,K=p+Xn.y,G=S+Xn.z;A.pos.push(F,K,G),A.normal.push(ei.x,ei.y,ei.z);let Z=t?Math.min(1,.92+ei.y*.13):Math.min(1,.88+ei.y*.15);if(A.color.push(dl.r*Z,dl.g*Z,dl.b*Z),z){let N=Math.abs(ei.x),et=Math.abs(ei.y),P=Math.abs(ei.z);A.uv.push((N>P&&N>et?G:F)/z,(et>N&&et>P?G:K)/z)}else A.uv.push(D.getX(U),D.getY(U));t&&A.bones.push(n,0,0,0)}if(B)for(let U=0;U<B.count;U++)A.index.push(M+B.getX(U));else for(let U=0;U<v.count;U++)A.index.push(M+U)}function r(f,m,x,g,p,S,y,_,C=0,R=0,T=0,A=0){if(!C)return s(f,m,gs("unit",()=>new Ln),x,g,p,R,T,A,cn(S,y,_));let M=gs([S,y,_,C].join("/"),()=>new fl(S,y,_,1,Math.min(C,S*.48,y*.48,_*.48)));s(f,m,M,x,g,p,R,T,A)}function o(f,m,x,g,p,S,y,_=0,C=0,R=0,T=20,A=1){s(f,m,gs("c"+T+":"+A,()=>new jn(A,1,1,T)),x,g,p,_,C,R,cn(S,y,S))}function a(f,m,x,g,p,S=10,y=1){let[_,C,R]=x,[T,A,M]=g;oh.set(T-_,A-C,M-R);let v=oh.length();Rf.setFromUnitVectors(Zx,oh.normalize()),s(f,m,gs("c"+S+":"+y,()=>new jn(y,1,1,S)),(_+T)/2,(C+A)/2,(R+M)/2,0,0,0,cn(p,v,p),Rf)}function c(f,m,x,g,p,S,y,_=0,C=0,R=0,T=36,A=2*Nt){s(f,m,gs("t"+[S,y,T,A].join("/"),()=>new kr(S,y,7,T,A)),x,g,p,_,C,R)}function l(f,m,x,g,p,S,y,_,C=0,R=0,T=0,A=16){s(f,m,gs("s"+A,()=>new Si(1,A,Math.max(6,A/2))),x,g,p,C,R,T,cn(S,y,_))}function u(f,m,x,g,p,S,y){s(f,m,Yx(x,g,p,S,y),0,0,0)}function h(f,m,x,g,p,S,y,_=0,C=0,R=0){s(f,m,gs("plane",()=>new bi),x,g,p,_,C,R,cn(S,y,1))}function d(f,m,x=!0){for(let[g,p]of e){let S=new Xe;for(let[C,R,T]of[["position",p.pos,3],["normal",p.normal,3],["uv",p.uv,2],["color",p.color,3]])S.setAttribute(C,new ie(R,T));if(S.setIndex(p.index),t){S.setAttribute("skinIndex",new rs(p.bones,4));let C=new Float32Array(p.bones.length);for(let R=0;R<C.length;R+=4)C[R]=1;S.setAttribute("skinWeight",new an(C,4))}let y=i[g];if(!y)throw Error("Missing finish "+g);let _=t?new os(S,y):new Ne(S,y);_.name=m+"/"+g,_.castShadow=x&&!y.isMeshBasicMaterial&&!y.transparent,_.receiveShadow=x&&!y.isMeshBasicMaterial,t&&(_.frustumCulled=!1),f.add(_)}return e.clear(),f}return{box:r,cyl:o,rod:a,oval:l,ring:c,loft:u,sheet:h,add:s,finish:d,joint:f=>{n=f}}}async function Pf(i,t=()=>{}){let e=new cl({canvas:i,antialias:!0,powerPreference:"high-performance",alpha:!1});e.outputColorSpace=Fe,e.toneMapping=ba,e.toneMappingExposure=1.045,e.shadowMap.enabled=!0,e.shadowMap.type=pa;let n=new Pr,s=new tn(53,1,.052,270),r=new Gr,o={},a=U=>(t(),U);await Promise.all(["metal_plate_02","smooth_concrete_floor","cloth"].map(async(U,F)=>{let K={};await Promise.all(["diff","rough","nor_gl"].map(async(G,Z)=>{let N=a(await r.loadAsync("./assets/"+U+"_"+G+".webp"));Z===0&&(N.colorSpace=Fe),N.wrapS=N.wrapT=Hs,N.anisotropy=F===1?4:2,K[["map","roughnessMap","normalMap"][Z]]=N})),o[["paint","stone","fabric"][F]]=K}).concat([new ul().loadAsync("./assets/sky.hdr").then(U=>{U.mapping=Qs,n.environment=a(U),n.environmentIntensity=.57,n.environmentRotation.y=2.32}),r.loadAsync("./assets/sky.webp").then(U=>{U.colorSpace=Fe,o.sky=a(U)})]));let c=new Ne(new Si(224,48,32),new bn({toneMapped:!1,fog:!1,map:o.sky,side:Ze}));c.scale.x=-1,c.rotation.y=2.32,c.position.y=-10,n.add(c);let l={};function u(U,F,K,G,Z,N=0,et={}){let P=new zi({...o[F],vertexColors:!0,roughness:G,metalness:N,normalScale:new Kt(Z,Z),...et});return P.userData.meters=K,P.name=U,l[U]=P,P}u("cloth","fabric",.079,1,.21),u("shell","paint",.53,.86,.17),u("alloy","paint",1.1,.61,.19,1),u("glass","paint",.55,.18,.025,1,{envMapIntensity:2.15}),u("concrete","stone",4,1,.73),u("paint","paint",2.3,.85,.47),u("floor","stone",3.63,.41,.73),u("wet","stone",3.14,.362,.54),u("glazing","paint",4,.31,.072,1,{envMapIntensity:1.5});let h=u("water","paint",4.657,.108,1.15,0,{color:3911623,envMapIntensity:1.89});h.map=null,h.normalMap=o.stone.normalMap.clone(),h.normalMap.needsUpdate=!0,h.roughnessMap=null,l.glow=new bn({color:new Gt(1.36,1.36,1.36),vertexColors:!0,toneMapped:!1}),l.ink=new bn({vertexColors:!0,side:dn});let d=gl(128,128,(U,F)=>{let K=U.createRadialGradient(F/2,F/2,0,F/2,F/2,F/2);for(let[G,Z]of[[0,.85],[.3,.67],[.62,.29],[1,0]])K.addColorStop(G,"rgba(0,0,0,"+Z+")");U.fillStyle=K,U.fillRect(0,0,F,F)});l.occlusion=new bn({color:528151,map:d,depthWrite:!1,transparent:!0,opacity:.84});let f=new js(16764300,3.43),m=new Xr(11852287,8231588,.628),x=new js(8968959,.774);x.position.set(1,1.4,-2.87),f.position.set(-17,24,14),f.castShadow=!0,f.shadow.mapSize.set(1536,1536),Object.assign(f.shadow.camera,{left:-23,right:23,bottom:-23,top:23,near:.5,far:85}),f.shadow.bias=-27e-5,f.shadow.normalBias=.025,f.shadow.camera.updateProjectionMatrix(),n.add(m,f,f.target,x),n.fog=new Ir(10794175,.0122);let g=new Yr(64,32,5767153,8115441);g.visible=!1,g.material.transparent=!0,g.material.opacity=.65,g.renderOrder=3,n.add(g);let p=new WeakMap,S=new zi({color:12436681,roughness:.841}),y=new Map,_=0;function C(U,F){g.visible=U,!(F===_&&!_)&&(n.traverse(K=>{if(!K.isMesh||K===c||K.material?.transparent)return;let G=p.get(K);G||(G=K.material,p.set(K,G)),F===2&&!y.has(G)&&y.set(G,new bn({color:G.color,map:G.map,vertexColors:G.vertexColors,side:G.side})),K.material=F===1?S:F===2?y.get(G):G}),_=F)}let R=1.75,T=1,A=0,M=0,v=/AppleWebKit/i.test(navigator.userAgent)&&!/Chrom(e|ium)/i.test(navigator.userAgent),b=Math.min(1740,Math.ceil(Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio,1.62)));v&&e.setSize(b,b,!1);function D(){let U=innerWidth,F=innerHeight,K=Math.min(devicePixelRatio||1,R,Math.sqrt(111e4/(U*F)),v?b/Math.max(U,F):1/0),G=Math.round(U*K),Z=Math.round(F*K);(A!==G||M!==Z)&&(v?(i.style.width=i.style.height=b/K+"px",e.setViewport(0,b-Z,G,Z),e.setScissor(0,b-Z,G,Z),e.setScissorTest(!0)):e.setSize(G,Z,!1),A=G,M=Z,s.aspect=U/F,s.fov=s.aspect<1?67:53,s.updateProjectionMatrix())}D(),addEventListener("resize",D);function B(U){T=U,R=[.84,1.27,1.75][U];let F=[512,1024,1536][U];f.shadow.mapSize.x!==F&&(f.shadow.map?.dispose(),f.shadow.map=null,f.shadow.mapSize.set(F,F)),D()}function z(U){g.visible&&g.position.set(Math.round(s.position.x/2)*2,.058,Math.round(s.position.z/2)*2),_&&C(g.visible,_),c.position.copy(s.position),c.position.y-=10,h.normalMap.offset.set(U*.019,U*.008);let F=Math.round(s.position.x/4)*4,K=Math.round(s.position.z/4)*4;f.target.position.set(F,0,K),f.position.set(F-23,17,K+12),e.render(n,s)}return{gl:e,scene:n,cam:s,mats:l,draw:z,inspect:C,size:D,qualityLevel:B,sky:c,sun:f,ambient:m,rim:x}}var me=2569021,pn=4478045,_e=1186854,Wi=8951449,ar=15525075,lr=7766915,$x=[16738351,1881549],xs=[16750933,7729151],lh=new Map;function Kx(i,t,e){let n=t*10+e;if(lh.has(n))return lh.get(n);let s=new Le,r=Un(i,!0),{box:o,loft:a,ring:c,oval:l,cyl:u,rod:h,joint:d}=r,f=e===2,m=e>0,x=f?24:m?14:8,g=$x[t],p=xs[t],S=t?3691359:4673624,y=[];function _(b,D,B,z){let U=y.length;return y.push([b,D,B,z]),d(U),U}let C=_(-1,0,.926,0);a("cloth",S,[[-.105,.087,.067],[-.084,.174,.098,0,-.005,.69],[-.051,.187,.12,0,.007,.77],[.003,.185,.124,0,.012,.73],[.05,.153,.101,0,.001,.74],[.11,.117,.085]],x,.005),a("cloth",me,[[-.042,.179,.13,0,.002,.75],[-.03,.195,.137,0,.001,.76],[.016,.193,.13,0,0,.75],[.031,.176,.123,0,0,.8]],x,.003);for(let b of[-1,1])o("cloth",pn,b*.109,-.006,.112,.107,.069,.067,.011,0,b*.29),o("cloth",_e,b*.109,.012,.137,.109,.041,.026,.008,0,b*.29),o("shell",Wi,b*.109,.003,.151,.015,.026,.004),o("cloth",me,b*.153,.07,.096,.091,.123,.07,.014,0,b*.56);let R=_(C,0,.048,0);a("cloth",S,[[-.045,.125,.087],[.005,.141,.09],[.04,.148,.103],[.061,.145,.101],[.082,.145,.105],[.124,.142,.101],[.16,.166,.114],[.226,.168,.113],[.29,.19,.123,0,-.007],[.358,.205,.129,0,-.009],[.402,.201,.117],[.465,.219,.096],[.489,.192,.085],[.517,.105,.075],[.546,.074,.072]],x,.006),a("cloth",me,[[-.039,.176,.133,0,0,.75],[-.003,.182,.126,0,0,.77],[.032,.17,.129,0,0,.75],[.05,.164,.129,0,0,.73],[.066,.169,.119,0,0,.72],[.105,.165,.126,0,0,.72]],x),a("cloth",_e,[[.104,.159,.119],[.132,.172,.125],[.235,.177,.131,0,-.007,.8],[.32,.193,.141,0,0,.82],[.377,.182,.137,0,0,.8],[.422,.128,.124,0,-.007,.7]],x,.002);for(let b of[-1,1]){if(o("cloth",pn,0,.278,b*.122,.262,.313,.073,.026,-b*.014),o("shell",me,0,.323,b*.165,.205,.184,.022,.01),m)for(let D=0;D<4;D++)o("cloth",D===3?pn:3491408,0,.19+.043*D,b*.177,.238,.021,.017,.003);for(let D of[-1,1])if(o("cloth",me,D*.123,.402,b*.111,.059,.18,.039,.013,-b*.27,0,D*-.151),o("shell",_e,D*.125,.397,b*.137,.068,.043,.021,.009,-b*.21),f){o("alloy",Wi,D*.125,.397,b*.15,.048,.016,.008,.002);for(let B of[-1,1])h("cloth",lr,[D*.115+B*.021,.316,b*.154],[D*.136+B*.021,.475,b*.114],.0016,5)}}o("cloth",_e,0,.293,.183,.205,.323,.093,.03,-.077),o("shell",pn,0,.315,.225,.165,.245,.056,.02,-.077),o("shell",me,0,.321,.249,.146,.153,.03,.013,-.077),u("shell",_e,0,.328,.27,.064,.02,Nt/2,0,0,x),c("alloy",Wi,0,.328,.281,.055,.005,0,0,0,x),c("glow",p,0,.328,.286,.044,.0036,0,0,.1,x,5.39),o("glow",p,0,.328,.284,.012,.028,.004);for(let b=0;b<3;b++)o("shell",_e,0,.202+.016*b,.258,.093,.007,.008);for(let b of[-1,1])if(o("shell",b===1?g:Wi,b*.084,.299,.244,.019,.228,.025,.007,-.081),o("cloth",me,b*.115,.21,.201,.049,.136,.069,.012,-.11),o("cloth",S,b*.125,.476,0,.061,.042,.22,.012),m){o("cloth",me,b*.172,.056,.016,.077,.123,.109,.018,0,0,-b*.066),o("cloth",pn,b*.175,.093,.016,.081,.058,.112,.012),o("shell",Wi,b*.214,.082,.01,.009,.014,.037);for(let D=0;D<2;D++){let B=b*(.048+D*.089);o("cloth",me,B,.057,-.122+D*.035,.079,.104,.067,.016,0,b*-.32),o("cloth",pn,B,.085,-.151+D*.035,.08,.049,.023,.008,0,b*-.32),o("shell",_e,B,.069,-.169+D*.035,.015,.026,.009,.002)}h("cloth",_e,[b*.095,.38,.235],[b*.139,.495,.057],.014),h("cloth",pn,[b*.139,.494,.057],[b*.125,.477,-.107],.014)}if(o("shell",g,.047,.346,-.193,.084,.038,.008,.003),f){for(let b of[-1,1]){for(let D=0;D<7;D++)o("cloth",lr,b*.142,.362+D*.013,-.126,.006,.007,.006);o("alloy",Wi,b*.073,.446,-.119,.016,.021,.012,.003);for(let D=0;D<5;D++)o("shell",_e,b*.113,.193+D*.025,-.173,.021,.009,.009,.002);for(let D=0;D<3;D++)o("cloth",lr,b*.079,.028+D*.026,.146,.015,.002,.007)}for(let b=0;b<6;b++)o("alloy",ar,.017+b*.0095,.347,-.198,.0025,.01+b%3*.006,.002);o("shell",me,0,.387,-.177,.052,.02,.008,.002),o("glow",p,0,.389,-.182,.031,.004,.002)}if(o("glow",p,-.077,.347,-.194,.048,.011,.006),f){h("alloy",_e,[-.109,.373,.199],[-.119,.565,.19],.004);for(let b=0;b<10;b++)o("cloth",lr,-.102+b*.022,.161,-.163,.012,.003,.008);for(let b of[-1,1])for(let D=0;D<4;D++)u("alloy",Wi,b*.061,.283+.032*D,.268,.0028,.003,Nt/2,0,0,6)}a("cloth",_e,[[.448,.121,.094],[.467,.132,.09],[.488,.127,.108],[.503,.123,.09],[.518,.107,.103],[.539,.119,.102],[.556,.109,.093],[.582,.072,.078],[.601,.068,.062]],x,.006);let T=_(R,0,.559,-.021);a("cloth",me,[[-.039,.065,.074],[.005,.069,.081],[.046,.086,.098,0,-.021],[.108,.096,.109,0,-.016],[.147,.079,.091]],x,.003),a("shell",_e,[[.01,.045,.065,0,-.041],[.02,.074,.105,0,-.036,.73],[.048,.09,.118,0,-.027,.77],[.076,.103,.126,0,-.022],[.128,.108,.136,0,-.012],[.16,.105,.131],[.209,.084,.093],[.226,.043,.055],[.23,.002,.002]],x),a("glass",14785097,[[.065,.084,.116,0,-.024,.83],[.077,.103,.129,0,-.027,.81],[.118,.111,.137,0,-.023,.85],[.142,.108,.14,0,-.015,.9],[.159,.099,.126,0,-.014]],f?36:16,0,3.75,Nt),a("shell",ar,[[.103,.106,.125,0,.008],[.129,.116,.133,0,.005],[.155,.119,.151,0,-.01],[.169,.117,.154,0,-.011],[.192,.109,.134,0,-.004],[.216,.092,.107],[.237,.055,.07],[.244,.026,.032],[.245,.001,.002]],x),a("shell",g,[[.151,.118,.152,0,-.012],[.158,.12,.155,0,-.012],[.167,.118,.155,0,-.011]],x),o("shell",me,0,.118,.129,.154,.069,.033,.014),o("glow",p,0,.118,.15,.094,.012,.007),o("shell",_e,0,.181,-.151,.091,.034,.025,.009,.16),o("glow",16771788,0,.184,-.165,.056,.008,.004),o("shell",me,0,.04,-.14,.097,.055,.035,.015,-.224);for(let b=-2;b<=2;b++)o("shell",_e,b*.014,.037,-.158,.006,.026,.005,0,-.224);for(let b of[-1,1])if(u("shell",me,b*.106,.091,.009,.057,.029,0,0,Nt/2,x),u("shell",g,b*.124,.091,.009,.043,.014,0,0,Nt/2,x),u("alloy",pn,b*.134,.091,.009,.029,.012,0,0,Nt/2,x),o("glow",p,b*.141,.09,.01,.004,.01,.029),m){h("shell",_e,[b*.098,.102,.009],[b*.066,.041,-.132],.011),h("shell",me,[b*.083,.184,.074],[b*.065,.204,-.081],.006);for(let D=0;D<3;D++)o("shell",_e,b*.075,.177,.067-D*.037,.047,.011,.017,.003,0,.13,b*-.68)}let A=[],M=[];for(let b of[-1,1]){let D=b*.099,B=_(C,D,-.022,0);if(a("cloth",S,[[-.479,.056,.063],[-.447,.071,.078],[-.405,.066,.075],[-.36,.079,.082],[-.339,.071,.078],[-.318,.081,.094],[-.299,.075,.083],[-.242,.09,.099],[-.201,.092,.1],[-.146,.103,.112],[-.128,.094,.096],[-.111,.102,.111],[-.064,.1,.107],[.001,.083,.082],[.03,.059,.05]],x,.008),o("cloth",me,b*.08,-.229,.009,.067,.172,.152,.021,.09),o("cloth",pn,b*.091,-.193,.012,.048,.064,.134,.014,.09),f){for(let Z=0;Z<2;Z++)a("cloth",me,[[-.294+Z*.119,.084,.099],[-.27+Z*.119,.094,.105]],x);o("cloth",_e,b*.119,-.214,.012,.008,.053,.023,.003)}let z=_(B,0,-.427,0);a("cloth",S,[[-.405,.056,.057],[-.35,.061,.062],[-.312,.068,.065],[-.275,.063,.064],[-.25,.071,.067,0,.008],[-.222,.069,.071,0,.011],[-.187,.076,.08,0,.017],[-.128,.078,.077,0,.014],[-.108,.069,.073],[-.083,.075,.071],[-.054,.064,.066],[-.022,.073,.068],[.031,.064,.067],[.05,.041,.052]],x,.005),a("cloth",_e,[[-.096,.076,.074],[-.068,.075,.075]],x),o("shell",me,0,-.012,-.069,.114,.156,.055,.025,.18),o("shell",pn,0,-.01,-.1,.086,.105,.021,.01,.17),o("shell",g,0,-.016,-.111,.073,.013,.004,0,.17);let U=_(z,0,-.415,0);if(a("cloth",me,[[-.062,.068,.137,0,-.06,.7],[-.038,.067,.138,0,-.061,.65],[-.014,.064,.134,0,-.062,.72],[.009,.062,.103,0,-.029],[.045,.061,.078],[.115,.063,.069],[.132,.058,.066]],x,.003),a("shell",_e,[[-.086,.064,.13,0,-.06,.63],[-.081,.068,.139,0,-.061,.65],[-.062,.07,.145,0,-.061,.66],[-.052,.069,.139,0,-.06,.68]],x),o("shell",_e,0,-.037,-.158,.124,.051,.087,.021),o("cloth",_e,0,.049,.061,.075,.108,.016,.005),m)for(let Z=0;Z<5;Z++)o("cloth",pn,0,.005+Z*.02,Math.min(-.072,-.106+Z*.013),.08,.009,.011,0,0,.078*(Z%2?1:-1)),o("shell",pn,0,-.083,.039-Z*.049,.134,.016,.024);A.push({thigh:B,shin:z,foot:U,s:b});let F=_(R,b*.219,.43,0);if(a("cloth",S,[[-.342,.056,.054],[-.309,.059,.059],[-.26,.061,.061],[-.232,.073,.065],[-.207,.068,.064],[-.163,.073,.077],[-.098,.077,.082],[-.055,.082,.083],[-.014,.08,.088],[.027,.068,.077],[.053,.041,.064],[.062,.018,.027]],x,.004),a("shell",g,[[-.109,.084,.084,0,0,.88],[-.096,.085,.092],[-.041,.092,.098],[.005,.089,.094],[.042,.071,.075],[.064,.042,.052],[.068,.008,.024]],x,0,3.51,b*Nt/2),o("cloth",me,b*.068,-.148,-.004,.034,.089,.106,.012),m){o("shell",_e,b*.079,-.045,.051,.015,.049,.038,.006,0,-b*.41);for(let Z=0;Z<3;Z++)o("shell",ar,b*.082,-.032-Z*.012,.069,.024,.004,.009,.001,0,-b*.41);h("cloth",lr,[b*.062,-.087,.05],[b*.043,-.257,.045],.0023,6),o("cloth",me,b*.052,-.226,.018,.036,.031,.095,.008,0,0,b*-.052),h("cloth",lr,[b*.038,-.104,-.059],[b*.024,-.268,-.055],.0019,5)}if(t)for(let Z=0;Z<2;Z++)o("shell",ar,b*.087,-.138-Z*.02,0,.004,.012,.054);else c("shell",ar,b*.089,-.15,0,.025,.005,0,Nt/2,0,18,4.8);let K=_(F,0,-.302,0);a("cloth",S,[[-.283,.041,.041],[-.249,.048,.046],[-.219,.052,.051],[-.198,.049,.05],[-.158,.06,.059],[-.129,.064,.061],[-.091,.063,.06],[-.078,.066,.069],[-.039,.058,.056],[.002,.063,.063],[.035,.052,.043]],x,.004),o("shell",me,0,-.01,.047,.09,.124,.05,.019,.12),a("cloth",_e,[[-.268,.054,.054],[-.224,.055,.055]],x),o("shell",pn,b*.045,-.229,-.015,.031,.053,.077,.01),o("glow",p,b*.063,-.23,-.015,.002,.019,.044);let G=_(K,0,-.262,0);if(a("cloth",me,[[-.112,.024,.038],[-.075,.031,.052],[-.046,.03,.051],[-.013,.029,.042],[.021,.036,.041]],12,.001),m){for(let Z=0;Z<4;Z++){let N=-.036+.022*Z,et=-.081+.006*Math.abs(Z-1),P=[.086,.095,.086,.068][Z];h("cloth",me,[0,et,N],[0,et-P*.53,N],.011,8),h("cloth",_e,[0,et-P*.53,N],[-b*.017,et-P*.81,N],.0107,8),h("cloth",me,[-b*.017,et-P*.81,N],[-b*.037,et-P*.93,N],.0095,8,.68),o("shell",pn,b*.025,et+.007,N,.012,.022,.017,.004)}h("cloth",me,[-b*.009,-.021,-.027],[-b*.049,-.049,-.048],.016),h("cloth",_e,[-b*.049,-.049,-.048],[-b*.062,-.084,-.036],.013)}else o("cloth",me,0,-.114,0,.048,.082,.083,.012);if(M.push({shoulder:F,elbow:K,wrist:G,s:b}),b===1){d(K),o("shell",ar,.065,-.237,-.041,.101,.313,.103,.039,.079),o("shell",g,.109,-.246,-.04,.021,.238,.085,.01,.079),o("shell",_e,.064,-.221,-.098,.083,.266,.033,.016);for(let Z=0;Z<3;Z++)o("glass",9362671,.068,-.213-Z*.061,-.129,.061,.029,.068,.011,-.32),o("glow",9567231,.069,-.219-Z*.061,-.154,.063,.009,.021,.003,-.32);c("alloy",Wi,.067,-.38,-.063,.066,.008,Nt/2),c("glow",9959167,.067,-.389,-.063,.047,.004,Nt/2)}}r.finish(s,"crew");let v={root:s,bones:y,pelvis:C,chest:R,head:T,legs:A,arms:M};return lh.set(n,v),v}function Lf(i,t=0,e=2){let n=Kx(i,t,e),{pelvis:s,chest:r,head:o,legs:a,arms:c}=n,l=new Le,u=n.bones.map(()=>new $s);n.bones.forEach(([p,S,y,_],C)=>{u[C].position.set(S,y,_),(p===-1?l:u[p]).add(u[C])});let h=new Dr(u,u.map(()=>new ee)),d=[];for(let p of n.root.children){let S=new os(p.geometry,p.material);S.name=p.name,S.frustumCulled=!1,S.castShadow=p.castShadow&&e>0,S.receiveShadow=p.receiveShadow,S.bind(h,new ee),l.add(S),d.push(S)}let f=0,m=0,x=0;function g(p,S,y,_,C,R,T=0,A=0,M=0){let v=Math.hypot(y,_),b=De(C),D=Jt(C),B=(D*y-b*_)/(v||1),z=(b*y+D*_)/(v||1);m+=(Math.min(1,v/4.2)-m)*Math.min(1,p*15),x+=(T-x)*Math.min(1,p*16),f+=p*v*Nt/(1.03+.49*m),l.rotation.y=-C;let U=Jt(f),F=Jt(S*2.46)*.007,K=A*.193,G=.918+F-(.035+.024*De(2*f))*m-K-M*.047;u[s].position.set(-.024*U*m,G,.02*A),u[s].rotation.set(0,.113*U*m*B,.04*U*m),u[r].rotation.set(-.085-.158*m*B+.225*A+F,-.219*U*m*B+.065*x,.052*U*m-.095*m*z),u[o].rotation.set(.069+.106*m*B+R*.78,.09*U*m,-.087*U*m);for(let{thigh:Z,shin:N,foot:et,s:P}of a){let j=f+(P<0?Nt:0),ut=De(j)*m,lt=Math.max(0,Jt(j))*m,W=.363*ut*B+P*A*.39,q=-.328*ut*z+P*.025,Q=G-.022-.086-lt*(.083+.108*m)-.04*A,it=Math.min(.841,Math.sqrt(W*W+Q*Q+q*q)),X=Math.acos(zc.clamp((it*it-.427**2-.415**2)/(2*.427*.415),-1,1)),ot=Math.atan2(W,Q)+X*.489;u[Z].rotation.set(ot,-P*.055,Math.atan2(q,Q),"ZXY"),u[N].rotation.x=-X,u[et].rotation.set(X-ot-.38*lt,0,-Math.atan2(q,Q))}for(let{shoulder:Z,elbow:N,wrist:et,s:P}of c){let j=P===1,ut=(1-x*.83)*m*U*P*B;u[Z].rotation.set(.037+(j?.19:.01)-.51*ut+x*(j?.84:.38)+M*.16,0,P*(.103+.063*m)),u[N].rotation.set(.305+(j?.48:.14)+m*.58+x*(j?.02:.44)+R*x*.72,P*(j?.22:.46)*x,-P*.17),u[et].rotation.set(.076,0,P*.152)}}return{body:l,step:g,meshes:d,bones:u,skeleton:h,dispose(){h.dispose()}}}var _l=Math.PI,sM=_l*2,Nn=1/30,fe=Math.sin,qe=Math.cos,ae=(i,t,e)=>Math.max(t,Math.min(e,i)),mn=i=>Math.atan2(fe(i),qe(i)),Je=(i,t,e)=>i+(t-i)*e,uh=i=>i*i*(3-2*i),le=(i,t)=>Math.hypot(i.x-t.x,i.z-t.z),ni=(i,t)=>Math.atan2(t.x-i.x,i.z-t.z),$e=[{name:"Close Quarters",place:"Pump Hall",n:6,x:19,z:27,max:300,goal:3,intro:"Hold the lit relay for 8 seconds. First to 3."},{name:"Team Deathmatch",place:"Ferry Market",n:10,x:68,z:48,max:420,goal:35,intro:"Break rival suit links. First crew to 35."},{name:"Conquest",place:"Three Piers",n:16,x:160,z:120,max:600,goal:180,intro:"Hold the three flags. First crew to 180."},{name:"Battle Royale",place:"Sable Reach",n:12,x:300,z:300,max:540,goal:1,intro:"One life. Follow the tide to the last platform."}],ch=[{x:-191,z:119,name:"Quay"},{x:0,z:-216,name:"Basin"},{x:191,z:119,name:"Harbour"}];function Nf(i,t){let e=ch[i],n=e.x+[-29,-9,10,30][t%4],s=e.z+Math.floor(t/4)*4.9;return{x:n,z:s}}var Df=[300,225,160,105,64,35,16];function _s(i){let t=Math.min(6,Math.floor(i/72)),e=i%72,n=Df[Math.min(t+1,6)],s=Je(Df[t],n,ae((e-48)/24,0,1));return{i:t,r:s,next:n,closing:e>=48&&t!==6,final:t===6}}var Ff=[[-92,18,"Ferry"],[4,0,"Works"],[92,-18,"Dish"]],ii=[-4,4];var io=(i,t)=>.12+1.64*(i===1?1-Uf(t):Uf(t));function Uf(i){let t=Math.floor(i/72),e=t===0?1:uh(ae((i-t*72)/3.1,0,1));return t%2?e:1-e}var jx=(i,t)=>Math.abs(t)<=11&&Math.abs(Math.abs(i)-4)<3.307?i<0?0:1:-1;function Re(i,t,e){let n=jx(i,t);return n<0?0:io(n,e)*ae((11-Math.abs(t))/4.6,0,1)}function Of(i){let t=$e[i],e=[],n=[],s=[],r=[],o=[],a=[],c=0;function l(h,d,f,m,x,g,p=!0,S=h){let y={id:S+"-"+ ++c,kind:h,x:d,z:f,w:m,d:x,h:g,l:d-m/2,r:d+m/2,t:f-x/2,b:f+x/2};return n.push(y),p&&e.push(y),y}for(let h of[-1,1]){for(let d of[-1,1])l("column",h*8.17,d*6.98,1.56,1.56,8.5),l("locker",h*10.03,d*14.21,4.17,1.94,2.15),l("stack",h*15.45,d*20.93,3.2,4.5,3.85),l("bollard",h*17.72,d*7.82,.93,.93,1.16),l("pillar",h*17.88,d*15.88,1.46,1.48,6.9),r.push({x:h*4,z:d*11.55});l("pump",h*10.32,0,3.3,5.72,4.25),l("supply",h*5.62,h*20.7,3.3,1.88,1.33),l("cabinet",-h*5.74,h*18.61,1.76,1.48,1.64),o.push({x:0,z:12.55*h}),a.push({x:h*13.83,z:14.2*h},{x:h*4,z:-14.1*h});for(let[d,f]of[[10.04,5.48],[18.1,1.8]]){let m=l("gap",h*d,0,f,12.8,.02);s.push(m)}}if(s.push(l("gap",0,0,1.39,12.8,.02)),i>=1)for(let h of[-1,1])l("market",h*32,h*5.7,7.02,3.76,3.86),l("market",h*20,h*21.3,4.91,5.34,3.86),l("market",h*39,-h*11.62,6.92,4.16,3.86),l("market",h*47,h*21.62,9.36,4.16,3.86),l("market",h*8.5,h*32.08,8.16,4.51,3.86),l("cold",h*29,-h*21.8,3.3,2,1.78),l("cold",h*18.5,-h*4.3,3.72,2.86,1.78),l("tower",h*58,h*17.49,11.5,18.8,11.57),l("tower",h*50,-h*28,17.24,15.33,16.36),l("tower",h*26,-h*39,12.33,9.44,10.81),l("locker",h*26,h*2.4,2.88,2.95,2.05),l("locker",h*12,-h*31,2.11,5.28,2.05),l("tower",h*63.97,-h*19.14,1.23,17.51,4.87),l("supply",h*24.4,-h*11.9,2.11,1.77,1.36),a.push({x:h*32,z:h*10},{x:h*18,z:h*27},{x:h*43,z:-h*1.2});let u=n.length;if(i>=2)for(let h of[-1,1]){let d=h*92,f=-h*18;for(let m of[-1,1])l("tower",d+h*31,f+m*23,13.46,17.51,11.19),l("tower",d-h*19,f+m*34,11.14,15.06,15.31),l("supply",d+m*13,f+m*11,5.26,2.61,2.08),l("cold",d+m*19,f-m*9.61,2.75,3.6,1.51),l("stack",d+m*14,f+m*23,4.73,6.22,3.98),l("locker",d-8*m,f+m*18,6.36,2.83,2.3),l("market",d-m*43,f-m*27,6.25,4.28,3.86),l("tower",h*46,m*66,13.65,12.82,14.24),l("tower",h*16,m*79,8,12.3,9.8),l("stack",h*31,m*54.8,7.2,4.21,2.61),l("stack",h*127,m*75,5.9,3.1,3.82),l("cold",h*59,m*37,5.8,2.36,1.72),l("market",h*96,m*67,7.8,4.26,3.86);l(h<0?"liner":"dish",d+h*22,f,13.68,8.11,8.57),l("cold",d-h*10.33,f,3.381,2.231,1.61),a.push({x:d-4,z:f+4},{x:d+4,z:f-4},{x:d-3,z:f+21})}if(i===3){for(let f=0;f<3;f++){let{x:m,z:x}=ch[f],g=Math.sign(x);l("ferry"+f,m,x+g*35.61,35.9,8.9,8.57);for(let p of[-1,1]){l("tower",m+p*42,x-g*4.5,12.31,19.21,13.9),l("market",m+p*19.03,x-g*16.77,7.64,4.51,3.86),l("stack",m+p*10.6,x-g*37,6.12,4.56,4.02),l("tower",m+p*48,x-g*54,17.42,28.03,24.1),l("cold",m+p*35,x-g*34,6.2,3.16,1.78);for(let S of[-1,1])a.push({x:m+p*(S>0?28:10),z:x-g*6});a.push({x:m+p*26.2,z:x-g*51.21})}}let h=(f,m,x,g,p,S)=>{e.some(y=>Math.abs(m-y.x)<(g+y.w)/2+4&&Math.abs(x-y.z)<(p+y.d)/2+4)||a.some(y=>Math.abs(m-y.x)<g*.5+1&&Math.abs(x-y.z)<p*.5+1)||ch.some(y=>Math.abs(m-y.x)<42&&Math.abs(x-y.z)<39)||l(f,m,x,g,p,S)};for(let f=0;f<46;f++){let m=f*2.399963,x=115+f*53%137,g=Math.round(fe(m)*x),p=Math.round(qe(m)*x);h(f%3?"tower":"market",g,p,11+f%7,7+f%6,f%3?8+f%17:3.86),h("locker",g+12,p+8,5.34,3.65,2.2),h("stack",g-15,p-13,4.49,3.36,3.78)}let d=a.filter(f=>!e.some(m=>f.x>m.l-.6&&f.x<m.r+.6&&f.z>m.t-.6&&f.z<m.b+.6));a.splice(0,a.length,...d)}if(!i)for(let h of[-1,1])l("gate",0,27.5*h,40,1,8.6,!1),l("arcade",19.52*h,0,1,55,5.2,!1);return{mode:i,spec:t,coreLength:u,blocks:e,pieces:n,water:s,pads:r,switches:o,drops:a}}function Ci(i,t,e,n=.35,s=!1){if(Math.abs(t)>i.spec.x-n||Math.abs(e)>i.spec.z-n)return!1;for(let r of i.blocks){if(s&&r.kind==="gap"&&!r.x)continue;let o=r.kind==="gap"?.01:n;if(t>r.l-o&&t<r.r+o&&e>r.t-o&&e<r.b+o)return!1}return!0}function so(i,t,e,n,s,r,o,a,c=0){let l=1/(Math.abs(s)<1e-7?1e-7:s),u=1/(Math.abs(o)<1e-7?1e-7:o),h=a;for(let d of i.blocks){if(d.kind==="gap"||d.h<Math.min(e,e+r*h)-c)continue;let f=(d.l-c-t)*l,m=(d.r+c-t)*l,x=(d.t-c-n)*u,g=(d.b+c-n)*u,p=Math.max(0,Math.min(f,m),Math.min(x,g)),S=Math.min(h,Math.max(f,m),Math.max(x,g));p<S&&Math.min(e+p*r,e+S*r)<=d.h+c&&(h=p)}return h}function cr(i,t,e){let n=le(t,e)||.001;return so(i,t.x,(t.y||0)+1.21,t.z,(e.x-t.x)/n,((e.y||0)-(t.y||0))/n,(e.z-t.z)/n,n)>=n-.008}var hh=new Map;function fh(i){i.mode>0&&!hh.has(i.mode)&&hh.set(i.mode,Qx(i))}function Qx(i){let t=[1.24,1.32,2.36,3.2][i.mode],e=Math.floor(i.spec.x*2/t),n=Math.floor(i.spec.z*2/t),s=e*n,r=(e-1)*-.5*t,o=(n-1)*-.5*t,a=new Uint8Array(s),c=m=>({x:m%e*t+r,z:Math.floor(m/e)*t+o});for(let m=0;m<s;m++){let x=c(m);Ci(i,x.x,x.z,.54)||(a[m]=1)}function l(m){let x=ae(Math.round((m.x-r)/t),0,e-1),g=ae(Math.round((m.z-o)/t),0,n-1),p=1e9,S=-1;for(let y=Math.max(0,g-2);y<=Math.min(n-1,g+2);y++)for(let _=Math.max(0,x-2);_<=Math.min(e-1,x+2);_++){let C=y*e+_;if(a[C])continue;let R=c(C),T=le(m,R);T<p&&(!xl(i,m,R)||!Ci(i,m.x,m.z,.33))&&(S=C,p=T)}return S}let u=new Float32Array(s),h=new Int32Array(s),d=new Uint8Array(s);function f(m,x){let g=l(m),p=l(x);if(g<0||p<0)return[x];u.fill(1/0),u[g]=0,d.fill(0),h.fill(-1);let S=[{k:g,w:0}];for(;S.length;){let{k:y}=S[0],_=S.pop();if(S.length){let T=0;for(;T*2+1<S.length;){let A=T*2+1;if(A+1<S.length&&S[A+1].w<S[A].w&&A++,S[A].w>=_.w)break;S[T]=S[A],T=A}S[T]=_}if(d[y])continue;if(d[y]=1,y===p){let T=[x];for(let A=y;A!==g&&A>=0;A=h[A])T.push(c(A));return T.reverse()}let C=y%e,R=Math.floor(y/e);for(let T=-1;T<=1;T++)for(let A=-1;A<=1;A++){if(C+A<0||C+A>=e||R+T<0||R+T>=n)continue;let M=y+A+T*e;if(a[M]||d[M]||A&&T&&(a[y+A]||a[y+T*e]))continue;let v=u[y]+(A&&T?1.4142:1);if(v>=u[M]||xl(i,c(y),c(M)))continue;u[M]=v,h[M]=y;let b=v+Math.hypot(M%e-p%e,Math.floor(M/e)-Math.floor(p/e)),D=S.length;for(;D>0&&S[D-1>>1].w>b;)S[D]=S[D-1>>1],D=D-1>>1;S[D]={k:M,w:b}}}return[x]}return{path:f}}function xl(i,t,e){let n=e.x-t.x,s=e.z-t.z,r=1/(Math.abs(n)<1e-6?1e-6:n),o=1/(Math.abs(s)<1e-6?1e-6:s);for(let a of i.blocks){let c=a.kind==="gap"?.123:.343;if(t.x<a.l-c&&e.x<a.l-c||t.x>a.r+c&&e.x>a.r+c||t.z<a.t-c&&e.z<a.t-c||t.z>a.b+c&&e.z>a.b+c)continue;let l=(a.l-c-t.x)*r,u=(a.r+c-t.x)*r,h=(a.t-c-t.z)*o,d=(a.b+c-t.z)*o;if(Math.max(0,Math.min(l,u),Math.min(h,d))<Math.min(1,Math.max(l,u),Math.max(h,d)))return!0}if(Math.min(Math.abs(t.x),Math.abs(e.x))<9||t.x*e.x<0){for(let a of[-1,1])for(let c of[-1,1])if(!(Math.abs(n)<.01))for(let l of[.744,7.27]){let u=(a*l-t.x)/n;if(u>0&&u<1&&Math.abs((t.z+u*s)*c-8.12)<1.86)return!0}}return!1}function yl(i,t,e,n,s){if(!xl(i,t,e))return n.road=null,e;fh(i),(!n.road||!n.road.length||le(e,n.goal)>3||n.due<s)&&(n.due=s+1.66+t.id*.123,n.goal={x:e.x,z:e.z},n.road=hh.get(i.mode).path(t,e));let r=n.road;for(;r.length>1&&(le(t,r[0])<.46||!xl(i,t,r[1]));)r.shift();return r[0]||e}var ur=["Cinder","Current"],t_=["Vale","Rook","Ida","Brio","Fenn","Kite","Slate","Ari","Noon","Bay","Moss","Lark","August","Loop","Otto","Fia","Ibis","Quartz","Echo","Tess","Aster","Mars","Skip","West"],oo=()=>({x:0,z:0,yaw:0,pitch:0,fire:0,dash:0,skill:0,use:0,tone:0}),hr=(i,t,e)=>Number.isFinite(i)?ae(i,t,e):0;function zf(i={}){return{x:hr(i.x,-1,1),z:hr(i.z,-1,1),yaw:mn(hr(i.yaw,-1e4,1e4)),pitch:hr(i.pitch,-.7,.64),fire:i.fire?1:0,dash:i.dash?1:0,skill:i.skill?1:0,use:i.use?1:0,tone:hr(i.tone,0,3)|0}}function fr(i={}){return{move:i.move===1?1:0,skill:i.skill===1?1:0,perk:i.perk===1?1:0,stop:hr(i.stop,0,2)|0,base:Number.isInteger(i.base)?ae(i.base,0,2):1}}var Ms=i=>({x:ii[i.relay],z:0,y:Re(ii[i.relay],0,i.time)});function Xi(i=0,t={},e=[0]){let n=Of(i),s={mode:i,time:0,k:0,cycle:0,relay:1,owner:-1,hold:0,contested:!1,score:[0,0],end:null,calls:[],flashes:[],seq:0,players:[],flags:Ff.map(([r,o,a])=>({x:r,z:o,n:a,team:-1,who:-1,hold:0,contested:!1})),drones:[],items:[],spools:[],console:[0,0],openUntil:0,loot:[],overtime:!1};Object.defineProperty(s,"map",{value:n}),e.length<n.spec.n&&fh(n);for(let r=0;r<n.spec.n;r++){let o={id:r,name:t_[r],team:i===3?r:r%2,bot:!e.includes(r),tags:0,downs:0,banks:0,gifts:0,kit:fr(t[r]||{move:(r>>1)%2,skill:(r>>2)%2,perk:r%2,stop:r%3,base:Math.floor(r/2)%3}),used:-1,cd:0,pocket:0,repair:0,until:0,out:!1,last:0,shots:0,tide:100};s.players.push(o),kf(s,o)}return s}function kf(i,t){let e=t.team===0?1:-1,n=Math.floor(t.id/2),s=[0,-4.5,4.5,-10,10,-14,14,-1.5][n]||0,r=(t.downs>0?[-.96,1.6,-2.4,10,-10,14,-14,2.8][n]:s)*e,o=t.downs>0?24.86*e:(n===0?16.72:14.64+Math.abs(s)*.073)*e;if(i.mode===1){let a=(n+t.downs)%5;r=[-26,-21,-30,3,24][a]*e,o=[24.1,29.4,28.82,24.93,30.08][a]*e}if(i.mode===3){let a=Nf(t.kit.stop,t.id);r=a.x,o=a.z}if(i.mode===2){let a=i.flags[t.kit.base];r=a.x+[-3,0,3,-7,6,9,-10,13][n],o=a.z+(37+n%3)*e;for(let c=0;c<18&&!Ci(i.map,r,o,.81);c++)o+=e*1.1}Object.assign(t,{x:r,y:0,z:o,vx:0,vz:0,yaw:e===1?0:_l,pitch:0,hp:100,hit:-10,lastFire:-10,aimAt:-1,confirm:-1,until:0,guard:i.time+1.65,shot:0,dash:0,busy:0,last:0,phase:0,riding:null,hitBy:-1}),t.y=Re(t.x,t.z,i.time),i.mode===3&&(t.yaw=ni(t,{x:0,z:0}),t.guard=9),i.mode===2&&(t.yaw=ni(t,i.flags[t.kit.base])),i.mode===1&&(t.yaw=ni(t,{x:t.x*.48,z:0}))}function hn(i,t,e={}){i.calls.push({seq:++i.seq,t:i.time,type:t,...e}),i.calls.length>16&&i.calls.shift()}function ro(i,t,e){i.end||(i.end={team:t,why:e},hn(i,"end",{team:t}))}function Vf(i,t,e){t.hp=0,t.downs++,t.until=i.time+4,t.vx=t.vz=0,t.riding=null,t.dash=0,i.mode===3&&(t.out=!0,t.until=0),e&&(e.tags++,i.mode===1&&i.score[e.team]++),hn(i,"tag",{id:t.id,by:e?.id??-1})}function dh(i,t,e=t.yaw,n=t.pitch){let s=t.x,r=t.z,o=t.y+1.36,a=fe(e),c=-qe(e),l=Math.tan(n),u=so(i.map,s,o,r,a,l,c,38),h=null,d=1/0;for(let f of i.players){if(f===t||f.hp<=0||f.team===t.team||f.guard>i.time)continue;let m=f.x-s,x=f.z-r,g=m*a+x*c;if(g<=0||g>u+.05)continue;let p=Math.abs(m*c-x*a),S=Math.abs(o+g*l-(f.y+(f.dash>0?.83:1.05))),y=Math.hypot(p,Math.max(0,S-.57));if(y>.45+g*.035)continue;let _=y/(1+.036*g)+.004*g;_<d&&cr(i.map,t,f)&&(d=_,h=f)}return h&&(u=le(t,h)),{who:h,length:u,x:h?h.x:s+u*a,y:h?h.y+1.15:o+u*l,z:h?h.z:r+u*c}}function e_(i,t){let{who:e,x:n,y:s,z:r}=dh(i,t);t.lastFire=i.time,t.shots++,t.guard=0,t.shot=i.time+(t.bot?.357:.242),e&&(e.hp=Math.max(0,e.hp-22),e.hit=i.time,e.hitBy=t.id,t.confirm=i.time,t.aimAt=e.id,e.hp||Vf(i,e,t)),i.flashes.push({i:t.id,j:e?.id??-1,t:i.time,x:n,y:s,z:r,a:t.x+.27*qe(t.yaw)+.53*fe(t.yaw),b:t.y+1.23,c:t.z+.27*fe(t.yaw)-.53*qe(t.yaw)})}var ys=(i,t)=>t.hp>0&&!t.out;function Fn(i,t,e){let n=null;for(let s of i){let r=le(t,s);r<e&&(e=r,n=s)}return n}function Hf(i,t){return i.mode?i.mode===2?Fn(i.flags.filter(e=>e.team!==t.team),t,1e5)||i.flags[1]:i.mode===3?{x:0,z:0}:Fn(i.players.filter(e=>e.team!==t.team&&e.hp>0),t,1e4)||{x:0,z:0}:Ms(i)}function n_(i,t){if(i.cycle===t.used)return;if(t.used=i.cycle,t.kit.skill){t.print=i.time+3,hn(i,"print",{id:t.id});return}let e=Hf(i,t),n=i.mode===0?Ms(i):i.mode===2?e:Fn(i.map.drops,t,1e4)||{x:0,z:0};i.drones.push({id:t.id,x:t.x,y:t.y,z:t.z,a:n.x,b:n.z,t:i.time}),hn(i,"send",{id:t.id})}function vs(i,t,e){let n=null;for(let s=0;s<i.map.drops.length;s++)if(!i.loot[s]){let r=i.map.drops[s],o=le(r,t);o<e&&(n={x:r.x,z:r.z,i:s},e=o)}return n}var ph=(i,t)=>["Repair",t%2?"Refill":i.kit.move?"Spool":"Skim"];function Gf(i,t,e){let n=vs(i,t,2.47);if(!n)return;let s=ph(t,n.i)[e-1];if(s==="Repair"||s==="Refill"){if(t.repair+t.pocket>=(t.kit.perk?1:2))return;s==="Repair"?t.repair++:t.pocket++}else if(s)t.kit.move=1-t.kit.move;else return;i.loot[n.i]=e,hn(i,"loot",{id:t.id})}function mh(i,t){if(i.mode===3){if(t.repair&&t.hp<100)return{kind:"repair",text:"Repair"};if(!t.riding&&vs(i,t,2.47))return{kind:"case",text:"Supplies"}}let e=Fn(i.items,t,2.42);if(e)return{kind:"pickup",text:"Refill",value:e};let n=Fn(i.spools,t,2.4);if(n)return{kind:"follow",text:"Follow",value:n};let s=Fn(i.map.switches,t,2.6);return s?{kind:"switch",text:"Tune",value:s}:t.cd>i.time&&t.pocket?{kind:"use",text:"Recharge"}:null}function vl(i,t){let e=Fn(i.map.pads,t,3.55);return t.cd>i.time?"":t.kit.move?"Skim":e?"Ride":""}function Wf(i,t,e){let n=e.z>=0?1:-1;t.riding={x:t.x,z:t.z,y:t.y,a:e.x,b:-n*2.11,t:i.time},t.dash=0}function i_(i,t){let e=vl(i,t);if(e){if(e==="Ride"){let n=Fn(i.map.pads,t,3.55);Wf(i,t,n),i.spools.push({...n,id:t.id,until:i.time+4})}else t.dash=.55,t.slideYaw=t.yaw;t.cd=i.time+18,hn(i,"move",{id:t.id})}}var gh=i=>[1+i.cycle%3,1+(i.cycle+2)%3,1+(i.cycle+1)%3];function s_(i,t,e){if(i.mode===3&&e&&vs(i,t,2.47)){Gf(i,t,e);return}let n=mh(i,t);if(n){if(n.kind==="repair"){t.repair--,t.hp=Math.min(100,t.hp+39),hn(i,"collect",{id:t.id});return}if(n.kind==="pickup"){if(t.cd>i.time)t.cd=i.time;else if(t.pocket+t.repair<(t.kit.perk?1:2))t.pocket++;else return;i.items.splice(i.items.indexOf(n.value),1),hn(i,"collect",{id:t.id})}else if(n.kind==="use")t.pocket--,t.cd=i.time;else if(n.kind==="follow")Wf(i,t,n.value);else if(n.kind==="switch"&&e){let s=i.map.switches.indexOf(n.value),r=i.console[s];i.console[s]=e===gh(i)[r]?r+1:0,i.console[s]===3&&(i.console[s]=0,i.openUntil=i.time+(i.openUntil>i.time?24:12),hn(i,"platform",{id:t.id}))}}}function r_(i,t,e,n){let s=t.dash>0,r=s?t.slideYaw:e.yaw,o=s?14.75:5.8,a=Math.max(1,Math.hypot(e.x,e.z)),c=s?0:e.x/a,l=s?1:e.z/a;t.vx=Je(t.vx,(c*qe(r)+l*fe(r))*o,ae(n*(s?30:17),0,1)),t.vz=Je(t.vz,(c*fe(r)-l*qe(r))*o,ae(n*(s?30:17),0,1));let u=i.openUntil>i.time,h=t.x+t.vx*n,d=t.z+t.vz*n;Ci(i.map,h,t.z,.326,u)&&Math.abs(Re(h,t.z,i.time)-Re(t.x,t.z,i.time))<.42?t.x=h:t.vx=0,Ci(i.map,t.x,d,.326,u)?t.z=d:t.vz=0,t.dash=Math.max(0,t.dash-n),t.y=Re(t.x,t.z,i.time)}function o_(i,t,e,n=Nn,s=!1){if(!ys(i,t))return;t.yaw=e.yaw,t.pitch=e.pitch;let r=e.dash+2*e.skill+4*e.use+8*e.tone;if(!s&&!t.riding&&(e.dash&&!(t.last&1)&&i_(i,t),e.skill&&!(t.last&2)&&n_(i,t),(e.use&&!(t.last&4)||e.tone&&e.tone!==t.last>>3)&&s_(i,t,e.tone),t.last=r),t.riding){let o=t.riding,a=ae((i.time-o.t)/1.08,0,1),c=uh(a);t.x=Je(o.x,o.a,c),t.z=Je(o.z,o.b,c),t.y=Je(o.y,Re(o.a,o.b,i.time),c)+1.16*fe(_l*a),t.vx=0,t.vz=0,a>=1&&(t.riding=null)}else r_(i,t,e,n),!s&&e.fire&&t.shot<=i.time&&e_(i,t)}function a_(i,t){let e=t.id,n=i.time,s=e*43.87,r=t.ai||(t.ai={next:0,c:oo(),spot:0,j:-1});if(n>=r.next){r.next=n+.155+.075*(1+fe(n+s));let y=null,_=28;for(let C of i.players){if(!ys(i,C)||t.team===C.team||C.guard>n)continue;let R=le(t,C);i.mode===0&&Math.abs(t.z)>10.9&&R>12||i.mode===3&&R>19.8||R<_&&cr(i.map,t,C)&&(y=C,_=R)}r.j!==(y?.id??-1)&&(r.j=y?.id??-1,r.spot=n+.28+.28*(.5+.5*fe(s+n))),r.wander=.9*fe(n*.87+s)}let o=i.players[r.j],a=Hf(i,t),c=a.x+1.57*fe(s+1.1)+r.wander*.29,l=a.z+(t.team?-.93:.93)+qe(s+n*.8)*.69;if(i.mode===0)if(e>1&&i.owner!==t.team&&fe(n*.165+Math.floor(e/2)*2.317+t.team*1.7)>-.115&&Math.abs(t.x-a.x)<=3.09&&(l=(t.team?-1:1)*(5.4+1.4*qe(n*.85+s))),Math.abs(t.x-a.x)>3.09){let _=Math.abs(t.z)>.18?Math.sign(t.z):t.team?-1:1;Math.abs(t.z)<11.51?(c=t.x,l=_*12.46):(c=a.x,l=_*12.31)}else Math.abs(t.z)>6.4&&(c=a.x+.7*fe(s),l=a.z);if(i.mode===1){let y=[[4,0],[-24,1],[23,3],[10,-14],[-21,11],[3,8],[-4,-3],[34,-4]];if(!r.patrol||le(t,r.patrol)<3||r.nextPatrol<n){let C=y[(e*3+Math.floor(n/10)+t.downs*3)%y.length];r.patrol={x:C[0],z:C[1]},r.nextPatrol=n+14}let _=o?.hp>0?o:r.patrol;if(o?.hp>0&&le(t,o)<12){let C=ni(t,o);c=t.x+qe(C)*r.wander*2.2,l=t.z+fe(C)*r.wander*2.2}else{let C=yl(i.map,t,_,r,n);c=C.x,l=C.z}}if(i.mode===2){let y=i.flags[t.kit.base];y.team===t.team&&!y.contested&&e%4>=2&&(y=Fn(i.flags.filter(T=>T.team!==t.team||T.contested),t,1e4)||y);let _=y===i.flags[1]?1.4:3.34,C={x:y.x+_*fe(s+.25*fe(n*.62)),z:y.z+_*qe(s+.22*qe(n*.62))};Ci(i.map,C.x,C.z,.4)||(C=y);let R=yl(i.map,t,C,r,n);c=R.x,l=R.z}if(i.mode===3){let y=_s(n),_=Math.hypot(t.x,t.z),C=_>y.next*.83;if(!r.mark||le(r.mark,t)<3.71||n>r.think){let A=Math.max(6,y.next*(.51+.38*(.5+.5*fe(s*.21+n*.12)))),M=Math.atan2(t.z,t.x)+.273*fe(s+.138*n),v={x:A*qe(M),z:A*fe(M)};y.next<35&&(v={x:e%2?4:-4,z:5*fe(s+n)});let b=vs(i,t,33);b&&!C&&!t.repair&&_<y.r-20&&(v=b),Ci(i.map,v.x,v.z,.58)||(v={x:4,z:0}),r.mark={x:v.x,z:v.z},r.think=n+5.1+.23*(e%7)}let R=r.mark;o?.hp>0&&_<y.r-7&&(le(t,o)>8.1?R=o:R={x:t.x+1.78*fe(n+s),z:t.z+1.82*qe(n+s)});let T=yl(i.map,t,R,r,n);c=T.x,l=T.z,t.hp<57&&t.repair&&(t.repair--,t.hp=Math.min(100,t.hp+39)),i.k%14===e%14&&vs(i,t,2.24)&&Gf(i,t,1)}let u=o?.hp>0?o:null,h=Math.hypot(c-t.x,l-t.z),d=h>.29?Math.atan2(c-t.x,t.z-l):t.yaw,f=0,m=0;if(u){let y=le(t,u);d=ni(t,u)+.089*fe(n*3.4+s)+.066*qe(n*1.8+s),f=Math.atan2(u.y-t.y-.22,y)+.043*fe(n*3.9+s),m=n>r.spot&&Math.abs(mn(d-t.yaw))<.235&&fe(n*3.37+s)>.39?1:0}d=t.yaw+ae(mn(d-t.yaw),-.197,.197);let x=h<.24?0:Math.min(t.downs&&Math.abs(t.z)>11?.8:1,h*.94)/h,g=(c-t.x)*x,p=(l-t.z)*x,S=!t.kit.move&&vl(i,t)&&Math.abs(t.x-a.x)<2.21&&Math.abs(t.z)>10.7&&e%3===1?1:0;return{x:g*qe(d)+p*fe(d),z:g*fe(d)-p*qe(d),yaw:mn(d),pitch:f,fire:m,dash:S,skill:i.cycle!==t.used&&n%72>6+s%13&&e%3===0?1:0,use:i.items.length&&Fn(i.items,t,2.1)?1:0,tone:0}}function Bf(i,t,e){let n=[0,0];for(let o of i.players)ys(i,o)&&!o.riding&&le(o,t)<=e&&n[o.team]++;let s=!!(n[0]&&n[1]);return{owner:s?-1:n[0]?0:n[1]?1:-1,contested:s,counts:n}}function l_(i,t=Nn){let e=i.map.spec;if(i.mode===3){let n=_s(i.time);for(let r of i.players){if(r.out||!r.hp)continue;let o=Math.hypot(r.x,r.z);r.tide=ae(r.tide+(o>n.r?-9:15)*t,0,100),n.final&&o<8.1&&Math.abs(Math.abs(r.x)-4)<3.28&&(r.banks+=t),r.tide<=0&&Vf(i,r,null)}let s=i.players.filter(r=>r.hp>0&&!r.out);s.length===1&&ro(i,s[0].id,"last"),s.length||ro(i,-1,"tie"),i.time>=540&&s.length>1&&(s.sort((r,o)=>o.banks-r.banks),ro(i,s[0].banks===s[1].banks?-1:s[0].id,"platform"));return}if(i.mode===0){let n=Ms(i),{owner:s,contested:r}=Bf(i,n,2.89);if((s!==i.owner||s<0)&&(i.hold=0),i.owner=s,i.contested=r,s>=0&&(i.hold+=t),i.hold>=8-1e-5){for(let o of i.players)ys(i,o)&&o.team===s&&le(o,n)<=2.89&&o.banks++;i.score[s]++,hn(i,"bank",{team:s}),i.relay=1-i.relay,i.hold=0,i.owner=-1}}if(i.mode===2){let n=[0,0];for(let s=0;s<3;s++){let r=i.flags[s],{owner:o,contested:a}=Bf(i,r,s===1?2.92:6.04);if(r.contested=a,(o!==r.who||o===r.team||o<0)&&(r.hold=0),r.who=o,o!==r.team&&o>=0&&(r.hold+=t),r.hold>=5-1e-6){r.team=o,r.hold=0;for(let c of i.players)ys(i,c)&&c.team===o&&le(c,r)<=(s===1?2.92:6.04)&&c.banks++;hn(i,"flag",{team:o,id:s})}r.team>=0&&!r.contested&&(n[r.team]++,i.k%180===0&&!i.overtime&&i.score[r.team]++)}i.overtime&&Math.max(...n)>=2&&ro(i,n[0]>n[1]?0:1,"flags")}if(i.mode<3){let[n,s]=i.score;(Math.max(n,s)>=e.goal||i.time>=e.max)&&(n!==s?ro(i,n>s?0:1,Math.max(n,s)>=e.goal?"target":"clock"):i.overtime=!0)}}function c_(i){for(let t=0;t<i.players.length-1;t++){let e=i.players[t];if(!(!ys(i,e)||e.riding))for(let n=t+1;n<i.players.length;n++){let s=i.players[n];if(!ys(i,s)||s.riding)continue;let r=le(e,s);if(r>.655||Math.abs(e.y-s.y)>.43)continue;let o=(.662-r)*.425/(r||1),a=r?(e.x-s.x)*o:.08,c=r?(e.z-s.z)*o:.05;for(let l of[e,s]){let u=l===e?1:-1,h=l.x+a*u,d=l.z+c*u;Ci(i.map,h,d,.326,i.openUntil>i.time)&&Math.abs(l.y-Re(h,d,i.time))<.25&&(l.x=h,l.z=d,l.y=Re(h,d,i.time))}}}}function Xf(i,t={}){if(i.end)return;i.k++,i.time=i.k*Nn;let e=i.time;if(e>=72*(i.cycle+1)){i.cycle++,i.console=[0,0],hn(i,"change",{});for(let n of i.players)n.pocket=n.kit.perk?Math.min(1,n.pocket):0}else i.k%2160===1800&&hn(i,"warn",{});i.flashes=i.flashes.filter(n=>e-n.t<.168),i.items=i.items.filter(n=>e<n.until),i.spools=i.spools.filter(n=>e<n.until),i.drones=i.drones.filter(n=>e-n.t<5?!0:(i.items.push({x:n.a,z:n.b,until:e+19}),i.players[n.id].gifts++,hn(i,"drop",{id:n.id}),!1));for(let n=0;n<i.players.length;n++){let s=i.players[(n+i.k)%i.players.length];if(s.out)continue;if(s.hp<=0)if(s.until<=e)kf(i,s),hn(i,"back",{id:s.id});else continue;i.mode!==3&&e-s.hit>4&&(s.hp=Math.min(100,s.hp+Nn*13)),!s.riding&&i.openUntil<=e&&Math.abs(s.x)<.71&&Math.abs(s.z)<6.4&&(s.x=s.x<0?-1.21:1.21);let r=s.bot?a_(i,s):t[s.id]||{...oo(),yaw:s.yaw,pitch:s.pitch};o_(i,s,r)}c_(i),l_(i)}var bs=12171176,de=6911612,kt=3492692,ce=2504256,Me=12043976,Te=13919026,Ke=16756033,se=15395291,si=10877183,Tn=16760168,En=-Nt/2;function qn(i,t,e,n,s,r,o=!1){if(i[t])return t;let a=gl(o?1024:512,o?184:512,(c,l,u)=>{let h=ah(97);c.fillStyle=e,c.fillRect(0,0,l,u),c.fillStyle=n,c.strokeStyle=n,c.lineWidth=o?6:4,c.strokeRect(12,12,l-24,u-24),c.textAlign="center",c.textBaseline="middle",c.font=(o?"bold 82px":"bold 350px")+' "DIN",Impact,Arial,sans-serif',c.fillText(s,l/2,u*(o?.425:.457),l*.9),c.font="bold "+(o?30:38)+"px Arial,sans-serif",c.fillText(r,l/2,u*(o?.803:.846),l*.92),c.globalAlpha=.16,c.fillStyle="#182028";for(let d=0;d<14650;d++)c.fillRect(h()*l,h()*u,h()*3,h()*5)});return i[t]=new zi({map:a,emissiveMap:a,emissive:8553090,roughness:.84}),t}function h_(i){qn(i,"seventy","#c14e23","#fff4d7","72","T I D E M A R K"),qn(i,"east","#034d62","#f2eee3","02","C U R R E N T"),qn(i,"west","#aa4120","#faead3","01","C I N D E R"),qn(i,"lift","#bb4920","#fff2cf","09    /    L I F T   E X C H A N G E","S A B L E   R E A C H       \u2022       P U M P   H A L L",!0),qn(i,"return","#153d4b","#ffebc7","F E R R Y    /    7 2","D I V I S I O N    0 9     +     B A Y   S E R V I C E S",!0),qn(i,"cargo","#173a47","#ffe297","C   /   91","F R E I G H T",!0);for(let t=0;t<2;t++)qn(i,"lane"+t,"#23434d","#ffe9b1","L I F T    0"+(t+1)+"      \u2191","S T A N D   C L E A R",!0)}function u_(i,t,e,n,s,r){let{ring:o,cyl:a,box:c}=i;a("paint",ce,t,e,n,s,.23,Nt/2,0,0,32),o("alloy",Me,t,e,n+r*.144,s*.968,s*.044,0,0,0,36),o("paint",de,t,e,n+r*.15,s*.79,s*.018);for(let l=0;l<13;l++){let u=l*2*Nt/13;c("alloy",Me,t+De(u)*s*.51,e+Jt(u)*s*.51,n+r*.14,s*.614,s*.192,.085,0,.36,u/9,u+.291)}a("paint",Te,t,e,n+r*.18,.218*s,.13,Nt/2,0,0,20);for(let l=-4;l<=4;l++){let u=Math.sqrt(1-(l/5)**2)*s;c("alloy",de,t,e+l*.197*s,n+r*.24,u*2,.024,.021)}}function qi(i,t,e,n,s,r=0){let{rod:o,cyl:a}=i,c=Math.ceil(Math.hypot(n-t,s-e)/2.31);for(let l=0;l<=c;l++){let u=Je(t,n,l/c),h=Je(e,s,l/c);a("paint",de,u,r+.537,h,.04,1.052,0,0,0,8),a("alloy",Me,u,r+.08,h,.086,.15,0,0,0,8)}for(let l of[.16,.63,1.05])o("paint",l>1?Ke:de,[t,r+l,e],[n,r+l,s],l>1?.049:.033,8)}function xh(i,t,e,n,s,r,o){let{box:a,rod:c,sheet:l}=i;a("paint",o,t,r*.5,e,n,r,s,.058);for(let u of[-1,1]){for(let h=0;h<=Math.floor(n/.233);h++){let d=t-n*.465+h*n*.93/Math.floor(n/.233);a("paint",o,d,r*.51,e+u*s*.5,.104,r*.89,.065)}for(let h of[.067,r-.07])a("paint",ce,t,h,e+u*s*.5,n+.07,.119,.094),a("paint",o,t+u*n*.5,h,e,.092,.107,s);for(let h of[-1,1])a("paint",kt,t+u*n*.475,r*.5,e+h*s*.48,.131,r,.121),c("alloy",Me,[t+u*(n/2+.024),.15,e+h*s*.21],[t+u*(n/2+.024),r-.17,e+h*s*.21],.033,8),a("paint",se,t+u*n*.37,r*.93,e+h*(s*.5+.052),.361,.056,.028);l("cargo",se,t+u*.173*n,r*.6,e+u*(s/2+.05),n*.397,n*.085,0,u===1?0:Nt)}l("occlusion",ce,t,.013,e,n*1.81,s*1.76,En)}function Yf(i,t){let{box:e,cyl:n,ring:s,rod:r,sheet:o}=i,{kind:a,x:c,z:l,w:u,d:h,h:d}=t;if(a==="gap")return;if(a.startsWith("ferry")){qf(i,t);return}if(a==="dish"||a==="liner"){qf(i,t);return}if(a==="market"){g_(i,t);return}if(a==="tower"){x_(i,t);return}if(a==="cold"){xh(i,c,l,u,h,d,9946322);return}if(a==="locker"||a==="supply"||a==="stack"){a==="stack"?xh(i,c,l,u,h,d,c*l<0?kt:Te):xh(i,c,l,u,h,d,c*l>0?1995648:13853753);return}let f=Math.sign(c)||1,m=Math.sign(l)||1,x=m<0?0:Nt;if(a==="gate"){e("concrete",de,c,d*.5,l,u,d,h),e("paint",Te,c,6.13,l-m*.513,u,.46,.117);for(let g=-4;g<=4;g++)if(e("concrete",bs,g*4,3.45,l-m*.524,.342,6.89,.232,.042),g!==0){e("paint",ce,4*g,2.37,l-m*.544,3.33,4.72,.15);for(let p=0;p<14;p++)e("paint",g%2?de:kt,4*g,.23+p*.32,l-m*.665,2.96,.281,.132,.01,.045);for(let p=0;p<3;p++)e("glazing",8500938,4*g+(p-1)*1.11,7.31,l-m*.54,1.02,1.39,.086);e("glow",m===1?Tn:si,4*g,4.94,l-m*.768,1.427,.103,.11)}o("seventy",se,0,3.09,l-m*.748,5.24,5.24,0,x),qi(i,-18,l-m*.62,18,l-m*.62,8.6);return}if(a==="arcade"){e("concrete",de,c,1.39,l,1,2.78,h);for(let g=-5;g<=5;g++){e("concrete",bs,c-f*.428,2.86,g*5,.436,5.72,.53,.054),e("glazing",6588567,c-f*.128,4.22,g*5+2.5,.528,2.85,4.48),e("paint",kt,c-f*.467,3.05,g*5,.101,.208,5);for(let p=0;p<3;p++)e("paint",ce,c-f*.442,4.37,g*5+p*1.27,.122,2.45,.095);e("glow",Tn,c-f*.675,2.41,g*5,.12,.111,.32)}e("paint",Te,c-f*.35,5.75,0,.92,.368,h);for(let g of[-1,1])o(g<0?"west":"east",se,c-f*.534,1.41,g*10.45,2.13,2.13,0,-f*Nt/2);return}if(o("occlusion",ce,c,.017,l,u*2.41,h*2.29,En),a==="column"||a==="pillar"){e("concrete",bs,c,d/2,l,u,d,h,.082),e("paint",kt,c,d*.456,l+m*(h*.5+.035),u*.897,d*.892,.102,.036),e("paint",ce,c,d*.461,l+m*(h*.5+.095),u*.67,d*.84,.08,.028);for(let g=0;g<17;g++){let p=.7+g*.271;p>d-.88||e(g%4===0?"glow":"paint",g%4===0?se:Me,c,p,l+m*(h*.5+.156),g%4===0?.64:.326,.053,.032)}for(let g of[-1,1])e("paint",Te,c+g*u*.439,d*.51,l-m*.151,.106,d*.919,h*1.04),n("alloy",Me,c+g*(u/2+.031),d/2,l,.077,d,0,0,0,10);a==="column"&&(s("paint",Ke,c,5.99,l+m*.96,.362,.071),e("glow",si,c,6.74,l+m*1.01,1.13,.102,.131)),e("paint",ce,c,.367,l,u+.067,.73,h+.097,.04),e("paint",Ke,c,.716,l,u+.083,.116,h+.109);return}if(a==="pump"){e("concrete",de,c,d/2,l,u,d,h,.062);for(let g of[-1,1]){u_(i,c,2.16,l+g*h/2,1.318,g),e("paint",Te,c,3.91,l+g*h*.48,u+.026,.36,.41);for(let p=-2;p<=2;p++){n("alloy",p%2?Me:Te,c+g*u*.5,2.184,p*.625,.174,4.36,0,0,0,12);for(let S of[.493,3.62])n("paint",kt,c+g*u*.5,S,p*.625,.193,.145,0,0,0,12)}}e("paint",ce,c,d,l,u+.26,.167,h+.31),qi(i,c-f*1.39,-2.68,c-f*1.39,2.68,d);return}if(a==="bollard")n("paint",ce,c,.59,l,.315,d),n("paint",Ke,c,.86,l,.353,.36),n("glow",se,c,1.05,l,.344,.078),n("alloy",Me,c,1.135,l,.308,.054);else{e("paint",kt,c,d/2,l,u,d,h,.041);for(let g of[-1,1]){e("paint",Te,c,d-.21,l+g*h/2,u,.137,.07);for(let p=0;p<8;p++)e("paint",de,c,.236+p*.126,l+g*h/2,u*.654,.042,.073)}}}function f_(i,t=72,e=0){let{box:n,rod:s,cyl:r,ring:o,loft:a}=i,c=ah(t);for(let l=0;l<42;l++){let u=l*2*Nt/42,h=59+e+c()*32,d=Math.round(De(u)*h),f=Math.round(Jt(u)*h),m=7+c()*8,x=9+c()*8,g=6+Math.floor(c()*6)*3.12;n("concrete",l%3===0?11245439:de,d,g/2-1,f,m,g+2,x),n("paint",kt,d,g,f,m+.412,.48,x+.48),n("concrete",bs,d+m*.213,g+1.04,f,m*.34,2.18,x*.28);let p=Math.abs(f)>Math.abs(d),S=-Math.sign(p?f:d),y=p?m:x;for(let _=3;_<g-1;_+=3.12)n("glazing",6722726,d+(p?0:(m/2+.08)*S),_,f+(p?(x/2+.08)*S:0),p?m*.91:.11,1.64,p?.11:x*.91),c()>.76&&n("glow",15906177,d+(p?-m*.25:(m/2+.17)*S),_,f+(p?(x/2+.17)*S:x*.18),p?1.37:.083,1.32,p?.083:1.37);for(let _=-y*.427;_<y*.472;_+=1.81)n("concrete",de,d+(p?_:(m/2+.131)*S),g*.5,f+(p?(x/2+.131)*S:_),.22,g,.25);l%3===0&&(r("alloy",Me,d,g+2.35,f,.099,6.1,0,0,0,8),r("glow",16737094,d,g+5.39,f,.19,.31,0,0,0,8))}for(let l of[-1,1]){let u=l*17,h=-l*(39+e);for(let d of[-1,1])for(let f of[-1,1])s("paint",Te,[u+d*3.1,0,h+f*3.1],[u+d*.86,14,h+f*.86],.26),s("paint",Ke,[u+d*.84,15,h+f*.84],[u,24,h],.108),s("alloy",Me,[u,24,h],[u+d*14.4,15.69,h+f*.92],.039);for(let d of[-1,1])n("paint",Te,u,15+d*.63,h,31,.372,1.97);for(let d=-14;d<=14;d++)n("paint",Ke,u+d,15,h,.187,1.63,1.7,0,0,0,d%2?.52:-.52);n("paint",kt,u+9*l,15,h,2.66,3.03,3.21),s("alloy",Me,[u-12*l,15,h],[u-12*l,9.7,h],.042),n("paint",Te,u-12*l,9.62,h,.71,.747,.84),n("glow",16732199,u,24,h,.34,.29,.31),u=-l*6,h=-l*(36+e),r("concrete",de,u,6,h,2.58,12,0,0,0,18,.58);for(let d=0;d<24;d++){let f=d*Nt/12;s("alloy",Me,[u,13.91,h],[u+De(f)*4.33,14.21+Jt(f)*4.07,h+l*(1.8-Jt(f)*1.46)],.041)}o("alloy",Me,u,14.21,h+l*1.8,4.34,.143,-l*.341);for(let d=0;d<5;d++)o("paint",de,u,14.18,h+l*(.16+.327*d),.79*(d+1),.42,-l*.341,32);for(let d of[1.12,3.36,5.6])s("alloy",ce,[u+De(d)*4.26,14.21+Jt(d)*4.07,h+l*(1.8-Jt(d)*1.46)],[u,15.19,h+l*4.2],.069);r("paint",Te,u,15.22,h+l*4.2,.41,.91,Nt/2)}}function d_(i){let{box:t,cyl:e,rod:n,sheet:s}=i;for(let r of[-1,1]){t("concrete",bs,0,7.945,r*7.12,37.9,1.433,1.81,.056),t("paint",kt,0,7.24,r*7.12,37.73,.389,2.14,.052),t("paint",Te,0,7.968,r*7.89,18.19,1.532,.58,.043),s("lift",se,0,7.92,r*8.201,8.34,1.47,0,r>0?0:Nt),s("return",se,0,7.96,r*6.19,8.08,1.35,0,r<0?0:Nt),qi(i,-18.6,r*7.72,18.6,r*7.72,8.687);for(let o=-7;o<=7;o++)t("alloy",ce,o*1.048,7.11,r*8.033,.75,.248,.443),t("glow",o%3?se:Tn,o*1.048,7.093,r*8.261,.613,.096,.04);for(let o of[-1,1]){let a=o*10.42;t("paint",ce,a,6.52,r*7,2.55,1.173,1.68);for(let c=0;c<4;c++){let l=o*(9.38+c*.62);e("paint",c%2?Te:Me,l,5.079,r*6.361,.182,5.48,0,0,0,14);for(let u=0;u<3;u++)e("paint",kt,l,3.28+u*1.174,r*6.361,.231,.15,0,0,0,12)}t("paint",kt,o*10.02,8.21,r*7.12,1.27,.539,2.14),t("glow",Tn,o*10.02,8.64,r*7.12,.32,.22,.32)}for(let o of[-1,1]){let a=o*14.89;r===1&&qi(i,o*12.94,-6.38,o*12.94,6.38),r===1&&qi(i,o*17.04,-6.38,o*17.04,6.38),t("paint",kt,a,.004,r*8.01,1.46,.008,2.64);for(let c=0;c<7;c++)t("paint",se,o*(8.99+c*.516),.008,r*8.213,.171,.017,1.048,0,0,o*r*.42);t("paint",Ke,o*12.682,.009,r*15.572,.089,.017,17.856);for(let c=0;c<5;c++)t("paint",se,o*2.46,.011,r*(12.91+c*.961),.271,.016,.617)}for(let o=-18;o<=18;o+=3.97)t("paint",ce,o,.003,r*16.69,.023,.006,20.3);for(let o=0;o<5;o++)t("paint",ce,0,.003,r*(7.74+4.12*o),37.81,.006,.025);for(let o of ii){s("lane"+(o>0?1:0),se,o,.026,r*11.647,3.247,.711,En,0,r>0?0:Nt);for(let a of[-1,1])e("paint",ce,o+a*2.89,.33,r*11.47,.063,.66),e("glow",si,o+a*2.89,.642,r*11.47,.083,.135)}t("paint",kt,0,.012,r*12.59,1.32,.011,.866,.005);for(let o=-1;o<=1;o++)t("glow",o===0?Tn:si,.323*o,.03,r*12.59,.232,.013,.398);for(let o=0;o<2;o++)n("alloy",Me,[r*(8.28+o*.37),7.2,-7],[r*(8.28+o*.37),7.2,7],.092)}}function p_(i,t){let{box:e,sheet:n}=i;for(let s of[-1,1])e("floor",de,0,-.438,s*16.7,38,.876,20.6,.071),e("floor",de,s*15.06,-.424,0,4.28,.848,13.02,.032),e("concrete",kt,s*10.34,-.436,0,4.331,.832,12.91),e("wet",6517370,s*5.24,.003,s*15.45,5.784,.006,3.634),e("wet",6451578,-s*3.114,.003,s*9.773,6.061,.006,5.72);n("water",8506862,0,.197,0,39.8,12.77,En);for(let s of[-6,-2,2,6])e("paint",3557199,s,-.619,0,.35,1.02,13.08)}function m_(i,t){let e=new Le,n=Un(i),{box:s,sheet:r,cyl:o}=n;s("paint",kt,0,-.249,0,6.589,.456,12.81,.042),s("wet",de,0,-.034,0,6.52,.068,12.803,.027);for(let c of[-1,1]){qi(n,c*3.203,-6.34,c*3.203,6.34),s("paint",Ke,c*2.99,.004,0,.154,.009,12.74);for(let l=0;l<12;l++)s("paint",l%2?ce:se,c*2.992,.011,-5.78+l*.992,.156,.008,.415,0,0,c*.124),s("alloy",kt,c*1.379,.005,-5.996+l*1.041,2.802,.007,.022);s("glow",si,0,-.121,c*6.415,5.944,.083,.04)}n.finish(e,"lift-"+t);let a=[];for(let c of[-1,1]){let l=new Le,u=Un(i);u.box("floor",8096142,0,-.101,c*2.3,6.52,.2,4.617,.023);for(let h=0;h<13;h++){u.box("alloy",de,0,.005,c*(.21+h*.35),6.347,.014,.064);for(let d of[-1,1])u.box("paint",Ke,d*3.03,.018,c*(.21+h*.35),.193,.014,.244);h%4||u.box("glow",h%8?Tn:si,0,.019,c*(.21+h*.35),2.377,.022,.054)}u.finish(l,"ramp-"+t+"-"+c),a.push({g:l,s:c})}return{group:e,ramps:a,update(c){let l=io(t,c),u=ii[t];e.position.set(u,l,0);for(let{g:h,s:d}of a)h.position.set(u,l,d*6.4),h.rotation.x=d*Math.atan2(l,4.6),h.scale.z=Math.hypot(4.6,l)/4.6}}}function Zf(i,t){let{mats:e,scene:n}=i;h_(e),qn(e,"market","#8b3423","#fff1b9","F E R R Y    M A R K E T","1 2   /   A R R I V A L S",!0);let s=new Le,r=new Le,o=new Le;n.add(s),s.add(r,o);let a=Un(e);if(d_(a),p_(a,t),t.mode&&__(a,t),qn(e,"dish","#1c6374","#f3ebd9","C   /   T R A C K I N G","S A B L E   R E A C H",!0),qn(e,"ferry","#ac421b","#fff3bd","A    /    F E R R Y","T E R M I N A L    7 2",!0),t.mode>=2&&v_(a,t),t.mode===3){let m=[[-191,119,"Q U A Y"],[0,-216,"B A S I N"],[191,119,"H A R B O U R"]];for(let x=0;x<3;x++){let[g,p,S]=m[x],y=Math.sign(p);qn(e,"ferry"+x,x===1?"#cb633a":"#155463","#fff3cb",S,"S A B L E   R E A C H    /    0"+(x+1),!0),M_(a,g,p,x,y),a.sheet("ferry"+x,se,g,.031,p-y*3.555,12.2,2.31,En,0,y===1?0:Nt),a.box("wet",5662840,g,.004,p,87,.009,65);for(let _=-8;_<=8;_++)a.box("paint",kt,g+_*5.113,.012,p,.031,.008,65),a.box("paint",se,g+_*5.113,.018,p-y*10.17,2.3,.012,.15),a.box("paint",kt,g,.012,p+_*3.811,87,.007,.044);for(let _ of[-1,1]){a.box("paint",Ke,g+_*32.54,.015,p,.13,.013,65),a.box("paint",Ke,g+_*32.22,.015,p,.086,.013,65);for(let C=0;C<5;C++){let R=g+_*(8+C*6.782),T=8.91-1.1*Jt(C*.782);a.cyl("paint",kt,R,3.56,p-y*24,.154,7.16),a.box("glow",si,R,7.16,p-y*24,.381,.272,.36)}}}}for(let m of t.pieces.slice(0,Jf(t)))Yf(a,m);let c=y_(t,e,s,i);a.finish(r,"hall");let l=Un(e);t.mode<2&&f_(l,72,t.mode?36:0),l.finish(o,"harbour",!1);let u=[0,1].map(m=>m_(e,m));for(let m of u)s.add(m.group,...m.ramps.map(x=>x.g));let h=new Le,d=Un(e);d.box("paint",Te,0,-.091,0,1.457,.18,13.12,.061);for(let m of[-1,1])d.box("glow",si,m*.611,.003,0,.056,.018,12.968);d.finish(h,"express"),s.add(h);function f(m){c();for(let x of u)x.update(m.time);h.visible=m.openUntil>m.time}return{root:s,update:f,dispose(){n.remove(s),s.traverse(m=>m.geometry?.dispose())}}}function g_(i,t){let{x:e,z:n,w:s,d:r,h:o}=t,{box:a,cyl:c,sheet:l,rod:u}=i,h=Math.sign(n),d=e*n<0?1672088:12538148;a("concrete",kt,e,.201,n,s,.402,r,.042),a("paint",d,e,1.048,n,s-.082,1.346,r-.078,.04),a("alloy",Me,e,1.697,n,s+.14,.092,r+.151,.027);for(let f of[-1,1]){for(let x of[-1,1])c("alloy",Me,e+x*(s/2-.14),2.1,n+f*(r/2-.13),.058,3.96,0,0,0,10),c("paint",Ke,e+x*(s/2-.14),1.81,n+f*(r/2-.13),.089,.19,0,0,0,10);a("paint",ce,e,3.454,n+f*(r/2+.164),s+.6,.158,.202);for(let x=0;x<4;x++)a("glow",16764801,e+(x-1.5)*s*.22,3.339,n+f*(r/2+.197),s*.143,.039,.064),a("paint",kt,e+(x-1.5)*s*.225,1.116,n+f*(r/2-.012),s*.204,.836,.129);let m=Math.floor(s/.56);for(let x=0;x<m;x++){let g=e-s*.55+(x+.5)*s*1.1/m,p=x%4===0||x%4===1?d:15260077;a("paint",p,g,3.89,n+f*(r*.25+.125),s*1.1/m+.01,.067,r*.51+.333,0,f*.219),a("paint",p,g,3.434,n+f*(r*.5+.327),s*1.1/m+.01,.381,.041,0,f*.116)}a("paint",ce,e,2.443,n+f*(r*.5-.217),s*.951,1.353,.132);for(let x=0;x<9;x++)a("paint",de,e,1.87+x*.146,n+f*(r*.5-.111),s*.918,.068,.078);l("market",se,e,2.463,n+f*(r*.5+.001),s*.717,s*.136,0,f>0?0:Nt),a("paint",kt,e+f*(s*.5-.08),2.38,n,.09,1.472,r-.128)}c("alloy",Me,e-s*.251,4.79,n,.054,2.361),a("paint",Ke,e-s*.251+.58,5.52,n,1.168,.754,.033,0,.118),l("occlusion",ce,e,.027,n,s*1.921,r*2.145,En)}function x_(i,t,e=!1){let{x:n,z:s,w:r,d:o,h:a}=t,{box:c,sheet:l}=i;c("concrete",t.x*t.z>0?bs:de,n,a*.5,s,r,a,o,e?0:.092),c("paint",kt,n,a,s,r+.238,.475,o+.28),c("concrete",de,n+r*.22,a+.831,s,r*.238,1.603,o*.624);for(let u of[-1,1]){c("paint",Te,n,3.881,s+u*o*.5,r,.513,.344),c("paint",kt,n+u*r*.5,3.911,s,.32,.511,o);for(let h=2;h<a-1;h+=3.032)c("glazing",7704216,n,h,s+u*o*.501,r*.924,1.792,.169),c("glazing",5796487,n+u*r*.501,h,s,.189,1.794,o*.929);for(let h=-r*.38;h<r*.47;h+=2.109)c("paint",de,n+h,(a-.36)*.5,s+u*(o*.5+.095),.164,a-.37,.17);for(let h=-o*.38;h<o*.47;h+=2.431)c("paint",de,n+u*(r*.5+.099),(a-.36)*.5,s+h,.17,a-.41,.164);c("paint",kt,n,2.21,s+u*(o*.5+.108),Math.min(r*.611,3.776),3.54,.318),e||l("return",se,n,2.649,s+u*(o*.5+.283),Math.min(r*.581,3.533),.733,0,u===1?0:Nt)}if(!e&&r>5.12&&o>4.81){let u=[10052425,13211750,4424594,5400185][Math.abs(Math.round(n+s))%4];for(let h of[-1,1]){c("paint",u,n-h*r*.36,a*.505,s+h*o*.52,r*.173,a*.98,.58),c("paint",u,n+h*r*.52,a*.48,s+h*o*.364,.685,a*.96,o*.163),c("paint",ce,n+h*r*.52,3.765,s,.738,.434,o*.815);for(let d of[-1,1])c("concrete",de,n+h*r*.522,1.84,s+d*o*.256,.384,3.66,.366),c("glow",Tn,n+h*r*.528,2.913,s+d*o*.148,.694,.119,.721);c("paint",ce,n,1.52,s+h*(o*.5+.373),2.438,3.111,.196);for(let d=-3;d<=3;d++)c("paint",de,n,1.52+d*.36,s+h*(o*.5+.496),2.134,.315,.069);c("glow",Tn,n,3.27,s+h*(o*.5+.437),1.23,.14,.246)}}e||l("occlusion",kt,n,.026,s,r*1.761,o*1.681,En)}function __(i,t){let{box:e,rod:n,sheet:s,cyl:r}=i,{x:o,z:a}=t.spec;for(let c of[-1,1]){e("floor",6516856,0,-.311,c*(a+27)/2,o*2,.621,a-27),e("floor",6451062,c*(o+19)*.5,-.311,0,o-19,.621,54);for(let l of[o,a]){let u=l===o,h=(u?a:o)+.217;e("concrete",de,u?0:h*c,.481,u?h*c:0,u?l*2:.442,.963,u?.442:l*2),e("paint",Ke,u?0:h*c,1.012,u?h*c:0,u?l*2:.436,.106,u?.436:l*2)}for(let l of[-1,1]){e("paint",se,c*29,.005,0,.127,.01,84),e("paint",se,c*29.45,.005,0,.046,.01,84),e("paint",de,l*35,.004,c*16.78,30.76,.009,.102);for(let d=0;d<7;d++)e("paint",Ke,c*(20.2+d*.61),.007,l*16.3,.34,.014,3.241);for(let d=-4;d<=4;d++)e("paint",se,c*31.033,.009,d*6+.23,.125,.018,2.176);let u=c*49,h=l*5;n("alloy",Me,[u,0,h],[u,7,h],.107),n("alloy",Me,[u,7,h],[u-c*.684,7.39,h],.081),e("paint",kt,u-c*1.103,7.42,h,1.085,.222,.449),e("glow",Tn,u-c*1.103,7.296,h,.892,.034,.315)}for(let l=0;l<9;l++){let u=c*(22+l*3.15),h=5.957-.97*Jt(l*Nt/8);l<8&&n("alloy",kt,[u,h,2.48*c],[u+3.15*c,5.957-.97*Jt((l+1)*Nt/8),2.48*c],.023,6),e("paint",l%3===0?Te:l%3===1?Ke:kt,u,h-.455,2.48*c,.657,.921,.042,0,.16,.1*Jt(l)),e("glow",Tn,u+.622,h-.277,2.48*c,.156,.222,.156)}for(let l of[22,47.2])r("paint",kt,l*c,3.05,c*2.48,.093,6.1);if(t.mode===1){e("paint",ce,c*23.64,.021,c*18.638,5.854,.041,1.694),s("market",se,c*23.64,.048,c*18.638,5.73,1.45,En,0,c>0?0:Nt);let l=c*33,u=c*55;e("paint",kt,l,.524,u,31.06,3.15,8.2,.461),e("paint",se,l,3.271,u,26.12,2.518,7.652,.266),e("paint",Te,l,4.427,u,26.7,.516,7.788,.154);for(let h=-7;h<=7;h++)e("glazing",8103345,l+h*1.538,3.39,u-c*3.85,1.366,.935,.152,.063);r("paint",Te,l+5.62,6.1,u,1.17,3.38,0,0,0,16),r("paint",ce,l+5.62,7.749,u,1.2,.37,0,0,0,16),s("water",8240612,0,-.53,59*c,210,26,En),s("water",8240612,83*c,-.53,0,30,116,En)}}}function qf(i,t){let{x:e,z:n,w:s,d:r,h:o,kind:a}=t,{box:c,cyl:l,sheet:u,rod:h,ring:d}=i;if(a==="dish"){c("concrete",de,e,2.12,n,s,4.24,r,.12),c("paint",kt,e,4.17,n,s+.37,.324,r+.2);for(let f of[-1,1])u("dish",se,e,2.67,n+f*(r*.5+.16),6.114,1.37,0,f>0?0:Nt),l("alloy",Me,e+f*1.37,6.76,n,.43,5.27,0,0,0,16),qi(i,e-s/2,n+f*r*.466,e+s/2,n+f*r*.466,4.3);h("alloy",kt,[e-3.31,8.71,n],[e+3.31,8.71,n],.58);for(let f=0;f<9;f++)d("paint",f%2===0?bs:de,e-.05*f*f,11.5,n,.738*(f+1),.469,.121,-1.031,0,42);for(let f=0;f<28;f++){let m=f*Nt/14;h("alloy",Me,[e,11.47,n],[e-2.91+3.639*De(m),11.44+6.659*Jt(m),n+5.494*De(m)],.061)}h("alloy",ce,[e-2,11.47,n],[e-6.85,13.44,n+2.719],.24),l("paint",Te,e-6.85,13.44,n+2.719,.711,1.68,0,0,1.16)}else{c("concrete",kt,e,.71,n,s,1.42,r,.05),c("paint",Te,e,3.15,n,s,3.63,r,.183),c("paint",se,e,5.622,n,s+.41,1.899,r+.365,.11);for(let f of[-1,1]){c("glazing",8566724,e,5.646,n+f*(r/2+.191),s-.51,1.223,.11);for(let m=-4;m<=4;m++)c("paint",kt,e+m*1.47,5.69,n+f*(r/2+.273),.117,1.67,.084);c("glazing",8499384,e+f*(s/2+.196),5.646,n,.138,1.223,r-.386),u(a.startsWith("ferry")?a:"ferry",se,e+f*(s/2+.058),3.41,n,6.62,1.617,0,f*Nt/2),u(a.startsWith("ferry")?a:"ferry",se,e,3.41,n+f*(r/2+.061),7.81,1.581,0,f>0?0:Nt),qi(i,e-s*.488,n+f*r*.477,e+s*.488,n+f*r*.477,6.62),l("paint",kt,e-f*3.719,7.659,n,1.175,2.215),l("paint",Te,e-f*3.719,8.539,n,1.185,.189),l("glow",Tn,e+f*5.48,6.821,n,.19,.31)}c("paint",kt,e,6.622,n,s+.462,.229,r+.542)}}function y_(i,t,e,n){let s=[],r=new Map;for(let a of i.pieces.slice(Jf(i))){let c=Math.floor(a.x/58),l=Math.floor(a.z/58),u=c+","+l;r.has(u)||r.set(u,{x:c*58+29,z:l*58+29,pieces:[]}),r.get(u).pieces.push(a)}for(let a of r.values())s.push(a);function o(a){let c=new Le,l=Un(t);for(let u of a.pieces)Yf(l,u);l.finish(c,"ward-"+a.x+"-"+a.z),e.add(c),a.mesh=c}return()=>{let a=n.cam.position;for(let c of s){let l=Math.hypot(c.x-a.x,c.z-a.z);l<148&&!c.mesh&&o(c),c.mesh&&(c.mesh.visible=l<133)}}}function Jf(i){return i.mode>=2?i.coreLength:i.pieces.length}function v_(i,t){let{box:e,sheet:n,cyl:s}=i;for(let r of[-1,1]){let o=r*92,a=-r*18;e("wet",5597548,o,.003,a,46.44,.007,84.717);for(let c=-6;c<=6;c++){e("paint",kt,o,.01,a+c*6.261,46.471,.009,.038);for(let l=-3;l<4;l++)e("paint",kt,o+l*6.467,.01,a+c*6.261,.023,.01,6.3)}for(let c of[-1,1]){for(let l=-12;l<13;l++)e("paint",se,o+c*4.55,.02,a+l*3.189,.172,.011,1.654);e("paint",Ke,o+c*5.41,.017,a,.087,.013,81.701),e("paint",se,o+r*19,.016,a+c*5.11,89.68,.011,.097);for(let l=-2;l<=2;l++){let u=o+c*7.222,h=a+l*17.742;e("paint",kt,u,2.707,h,.174,5.43,.168),e("paint",r<0?Te:2522004,u+c*.497,4.08,h,.945,2.49,.097),e("glow",Tn,u,5.426,h,.27,.131,.276)}n(r<0?"ferry":"dish",se,o,.03,a+c*8.397,6.67,1.63,En,0,c>0?0:Nt)}}}function M_(i,t,e,n,s){let{box:r,sheet:o,cyl:a,rod:c}=i,l=[14182712,15644240,1279393][n];r("paint",kt,t,6.267,e-s*16.81,38.72,1.06,.826,.053),r("paint",l,t,6.785,e-s*16.81,39.23,.183,.963,.039);for(let u of[-1,1]){let h=t+u*19.17;r("paint",kt,h,5.083,e-s*16.81,.486,3.044,.603,.026),r("paint",l,h,5.119,e-s*16.81,.193,3.18,.733),c("alloy",Me,[h,4.031,e-s*16.81],[h-u*2.81,5.929,e-s*16.81],.122,8),r("paint",kt,t,6.377,e-s*16.81+u*.461,9.26,2.02,.25,.04),o("ferry"+n,se,t,6.389,e-s*16.81+u*.601,8.99,1.894,0,u>0?0:Nt);for(let d=0;d<6;d++){let f=t+u*(5.9+d*2.07);r("paint",ce,f,5.735,e-s*16.8,1.715,.266,.632),r("glow",d%2===0?Tn:si,f,5.69,e-s*16.8,1.508,.093,.729)}for(let d of[8.18,27.36]){let f=t+u*d;r("paint",ce,f,.018,e,.584,.018,19.999);for(let m=-32;m<=32;m++)r("alloy",Me,f,.031,e+m*.305,.504,.019,.133);r("paint",l,f+u*.616,.024,e,.137,.016,19.99),o("lane"+(u===1?0:1),se,f-u*2.961,.036,e-s*4.413,4.362,.854,En,0,s>0?0:Nt);for(let m=-4;m<=4;m++)r("paint",se,f+u*2.012,.027,e+m*1.849,.122,.019,1.019)}for(let d=0;d<17;d++)r("paint",d%4?se:l,t+u*(1.91+d*2.031),.023,e-s*11.443,.74,.02,1.415,0,u*.27),r("paint",ce,t+u*(1.845+d*2.031),.032,e-s*11.501,.034,.006,1.196,0,u*.25);for(let d=0;d<4;d++){let f=t+u*(6.88+d*6.722),m=e-s*23.954;r("paint",ce,f,7.076,m,1.89,.272,.427),r("glow",si,f,6.941,m,1.557,.061,.382),r("paint",l,f+u*1.619,4.98,m,1.021,2.126,.066,0,u*.074)}}for(let u=-2;u<=2;u++)o("occlusion",ce,t+u*7.42,.039,e-s*16.726,10.43,6.531,En)}function b_(i){let t=new Le,e=Un(i),{oval:n,box:s,cyl:r,rod:o,ring:a}=e;n("shell",14932151,0,0,0,.209,.112,.17),n("shell",2637898,0,-.066,0,.161,.079,.14),r("glass",5625319,0,-.025,-.14,.08,.081,Nt/2),a("glow",9043199,0,-.025,-.18,.062,.011);for(let c of[-1,1]){s("shell",16086079,c*.106,.077,0,.04,.061,.163,.017),o("alloy",11846087,[c*.085,-.079,0],[c*.14,-.162,0],.016);for(let l of[-1,1])o("shell",3362137,[c*.126,.012,l*.062],[c*.257,.012,l*.153],.026),a("shell",15260874,c*.258,.036,l*.173,.134,.021,Nt/2,0,0,20),r("paint",4350326,c*.258,.036,l*.173,.11,.008,0,0,0,16),r("glow",6672864,c*.258,.039,l*.173,.028,.017,0,0,0,8)}return e.finish(t,"Railbird",!1),t}var S_=cn(0,1,0),Ml=cn(),An=cn(),Ss=cn();async function $f(i,t){let e=await Pf(i,t),{cam:n,mats:s,scene:r}=e,o=[],a={},c={},l=new Map,u=b_(s),h,d=-1,f=0,m=0,x="",g=!1,p=new bi(1.38,.959),S=new zr(.975,1,96);S.rotateX(-Nt/2);let y=new Br(1,48);y.rotateX(-Nt/2);let _=new jn(.012,.03,1,6),C=new Si(.097,10,7),R=new jn(1,1,1,48,1,!0),T=new jn(1,1,1,196,1,!0),A=new Ln,M=(P,j=1)=>new bn({color:P,opacity:j,transparent:j<1,depthWrite:j>=1,side:dn,toneMapped:!1});function v(P,j){let ut=c[P]=(c[P]||0)+1,lt=a[P]||(a[P]=[]),W=lt[ut-1];return W||(W=j(),W.name="effect/"+P+"/"+ut,r.add(W),lt.push(W)),W.visible=!0,W}function b(P,j,ut,lt,W,q,Q,it=1,X=it,ot=it){let At=v(P,()=>new Ne(j,M(ut,lt)));return At.material.color.set(ut),At.material.opacity=lt,At.position.set(W,q,Q),At.scale.set(it,X,ot),At}function D(P,j,ut,lt,W){return b("dot",C,lt,1,P,j,ut,W)}function B(P,j,ut,lt=1){Ml.set(j.x-P.x,j.y-P.y,j.z-P.z);let W=b("line",_,ut,.91,(P.x+j.x)*.5,(P.y+j.y)*.5,(P.z+j.z)*.5,lt,Ml.length(),lt);Ml.lengthSq()>1e-4&&W.quaternion.setFromUnitVectors(S_,Ml.normalize())}function z(P,j,ut,lt,W,q,Q=!0){if(b("edge",S,W,.96,P,j+.039,ut,lt),b("edge",S,W,.44,P,j+.041,ut,lt*(.895+.031*Jt(3*q))),b("disc",y,W,.12,P,j+.024,ut,lt),b("column",R,W,.183,P,j+.129,ut,lt,.198,lt),Q)for(let it=0;it<8;it++){let X=q*.69+it*.7854;b("stroke",A,W,.87,P+Jt(X)*lt,j+.17,ut+De(X)*lt,.058,.288,.058)}}function U(P,j){let ut=P*3+j;l.has(ut)||l.set(ut,[]);let lt=l.get(ut);return lt.length?lt.pop():Lf(s,P,j)}function F(P){P&&(P.rig.body.visible=!1,l.get(P.team*3+P.detail).push(P.rig))}function K(P){for(let j of o)F(j);o.length=0,d!==P.mode&&(h?.dispose(),d=P.mode,h=Zf(e,P.map),If())}function G(P,j,ut,lt,W=!1){let q=P.id,Q=P.team%2,it=le(P,j),X=o[q],ot=q===j.id?2:it<(X?.detail===1?15:12)?1:0;if(!X||X.team!==Q||X.detail!==ot){F(X);let Yt=U(Q,ot);Yt.body.parent||r.add(Yt.body),X=o[q]={rig:Yt,team:Q,detail:ot},Yt.body.name="crew-"+P.id}let{body:At,step:L}=X.rig,Bt=P.hp>0;if(At.visible=Bt&&it<95,!At.visible)return;At.position.set(P.x,P.y,P.z);let Lt=P.dash>0?1:0,wt=ae(1-(lt-P.hit)*4,0,1);L(ut,lt+q,P.vx,P.vz,P.yaw,P.pitch,lt-P.lastFire<.92?1:0,Lt,wt);let mt=v("shadow",()=>{let Yt=new Ne(p,s.occlusion);return Yt.rotation.x=-Nt/2,Yt});mt.position.set(P.x,Math.max(Re(P.x,P.z,lt),Math.abs(P.z)<6.39?.204:0)+.027,P.z),mt.scale.setScalar(P.riding?.61:1),wt>.05&&b("hit",R,10025983,.19*wt,P.x,P.y+1,P.z,.384+(.23-wt*.23),1.64,.39),P.guard>lt&&!W&&b("edge",S,xs[Q],.41,P.x,P.y+.032,P.z,.502)}function Z(P,j,ut,lt){if(ut){let bt=n.aspect<1,Vt=-.32+.086*Jt(.29*lt);n.position.set(j.x+1.25*Jt(Vt),j.y+1.379,j.z-(bt?1.42:1.28)*De(Vt)),n.lookAt(j.x+(bt?-.027:.499),j.y+(bt?1.21:1.32),j.z);return}let{yaw:W,pitch:q}=j,Q=j.x,it=j.y+1.36,X=j.z,ot=Math.min(.706,.866*n.aspect),At=n.aspect<1?2.67:2.26,L=.297,Bt=-Jt(W)*At*De(q)+De(W)*ot,Lt=L-Jt(q)*At,wt=De(W)*At*De(q)+Jt(W)*ot;An.set(Bt,Lt,wt).normalize();let mt=so(P.map,Q,it,X,An.x,An.y,An.z,Math.hypot(Bt,Lt,wt),.212),Yt=P.map.spec;An.x>0&&(mt=Math.min(mt,(Yt.x-.195-Q)/An.x)),An.x<0&&(mt=Math.min(mt,(-Yt.x+.195-Q)/An.x)),An.z>0&&(mt=Math.min(mt,(Yt.z-.195-X)/An.z)),An.z<0&&(mt=Math.min(mt,(-Yt.z+.195-X)/An.z)),mt=Math.max(0,mt),n.position.set(Q,it,X).addScaledVector(An,mt),n.position.y=Math.max(n.position.y,Re(n.position.x,n.position.z,P.time)+.337),n.lookAt(Q+Jt(W)*16,it+Math.tan(q)*16+.21,X-De(W)*16),mt<1.04&&o[j.id]&&(o[j.id].rig.body.visible=!1)}function N(P,j,ut){return Ss.set(P,j,ut).project(n),{x:(Ss.x+1)/2,y:(1-Ss.y)/2,inside:Ss.z<1&&Ss.z>0&&Math.abs(Ss.x)<.97&&Math.abs(Ss.y)<.9}}function et(P,j,ut,lt=!1,W=null){P.mode!==d&&K(P),m+=ut;let q=P.time,Q=W||P.players[j],it=lt?m:q;e.size();for(let X in c)c[X]=0;h.update(P);for(let X of P.players)!lt||X===Q?G(X,Q,ut,q,lt):o[X.id]&&(o[X.id].rig.body.visible=!1);if(Z(P,Q,lt,it),P.mode===0){let X=Ms(P);z(X.x,Math.max(.198,X.y),X.z,2.891,P.contested?16756306:P.owner<0?9043940:xs[P.owner],it)}if(P.mode===3){let X=_s(q),ot=Math.hypot(Q.x,Q.z)>X.r-9;b("tide",T,ot?16744528:6737372,.37,0,5.26,0,X.r,11.15,X.r);for(let At of[.35,1.75,4.125,10.54])b("tide",T,9828863,.86,0,At,0,X.r,.109,X.r);b("tide",T,16764037,.89,0,.33,0,X.next,.286,X.next);for(let At=0;At<P.map.drops.length;At++){if(P.loot[At])continue;let L=P.map.drops[At];if(le(L,Q)>65)continue;let Bt=Math.max(.021,Re(L.x,L.z,q));v("case",()=>{let wt=new Le,mt=Un(s);mt.box("paint",1256759,0,.241,0,.88,.467,.573,.049),mt.box("shell",15315045,0,.459,0,.91,.147,.596,.039);for(let Yt of[-1,1])mt.box("shell",2240314,Yt*.306,.282,0,.076,.536,.623,.024),mt.box("glow",10288127,0,.309,Yt*.289,.321,.052,.013);return mt.finish(wt,"pack",!1),wt}).position.set(L.x,Bt,L.z),b("edge",S,16762999,.86,L.x,Bt+.031,L.z,.71),D(L.x,Bt+.97+.19*Jt(it*3),L.z,16763768,.923)}}if(P.mode===2)for(let X=0;X<3;X++){let ot=P.flags[X],At=Math.max(X===1?.198:0,Re(ot.x,ot.z,q)),L=ot.contested?16766318:ot.team<0?15656394:xs[ot.team];z(ot.x,At,ot.z,X===1?2.931:6.04,L,it),b("standard",A,3492426,1,ot.x,At+2.799,ot.z,.085,5.589,.085);for(let Bt=0;Bt<8;Bt++){let Lt=b("fabric",A,L,1,ot.x+(Bt+.5)*.286,At+4.886-.09*Jt(Bt*.57+it),ot.z+.092*Jt(Bt*.99-it*2),.291,1.38,.057);Lt.rotation.y=-.27*De(Bt*.99-it*2)}D(ot.x,At+5.717,ot.z,L,1.35)}if(P.time%72>=60||Q.print>q)for(let X=0;X<2;X++){let ot=io(X,q+75-q%72+.6),At=b("future",A,9762303,Q.print>q?.237:.106,ii[X],ot,0,6.42,.2,12.777);At.material.depthTest=!(Q.print>q);for(let L of[-1,1])B({x:ii[X]+3*L,y:ot,z:-6.4},{x:ii[X]+3*L,y:ot,z:6.4},10092543,.78)}for(let X of P.spools)B({x:X.x,y:.71,z:X.z},{x:X.x,y:Re(X.x,0,q)+1,z:0},16766339,2),z(X.x,0,X.z,1.04,16762732,it,!1);for(let X of P.drones){let ot=ae((q-X.t)/5,0,1),At=Je(X.x,X.a,ot),L=Je(X.z,X.b,ot),Bt=v("robot",()=>u.clone());Bt.position.set(At,Je(X.y+1.9,Re(X.a,X.b,q)+.697,ot)+Jt(Nt*ot)*3.66,L),Bt.scale.setScalar(1),Bt.rotation.set(.081,-Math.atan2(X.a-X.x,X.z-X.b),.138*Jt(it*5))}if(lt&&n.aspect>=1){let X=v("robot",()=>u.clone());X.position.set(Q.x-(n.aspect<1?.236:.421),Q.y+(n.aspect<1?1.372:1.528)+.032*Jt(it*2),Q.z+.16),X.rotation.set(.026,.012,.115*Jt(it*2)),X.scale.setScalar(n.aspect<1?.334:.465)}for(let X of P.items){let ot=Re(X.x,X.z,q);b("refill",A,16767611,.92,X.x,ot+.62+.09*Jt(q*5),X.z,.235).rotation.set(.6,q*1.71,.3),b("edge",S,16763497,.87,X.x,ot+.04,X.z,.67)}for(let X of P.flashes){let ot=P.players[X.i].team%2,At=ae((q-X.t)*6,0,1);B({x:Je(X.a,X.x,At),y:Je(X.b,X.y,At),z:Je(X.c,X.z,At)},X,xs[ot],.61+1.19*(1-At)),D(X.x,X.y,X.z,xs[ot],At*1.31)}for(let X in a)for(let ot=c[X]||0;ot<a[X].length;ot++)a[X][ot].visible=!1;e.draw(it)}return{...e,show:et,reset:K,project:N,actors:o,get menuTime(){return m},set menuTime(P){m=P}}}var ws=["close-quarters","deathmatch","conquest","royale"],_h=["BEACON","MARKET","PIERS","TIDE"],dr=["west","east"],bl=["quay","basin","harbour"],Sl=["ferry","works","dish"];var wl=i=>typeof i=="string"&&/^[A-Z0-9]{4,9}$/.test(i);function Tl(i){let t=i.split("/").filter(Boolean);if(!t.length)return{view:"menu"};if(t[0]==="solo")return{view:"solo"};if(dr.includes(t[0]))return{view:"door",mode:0,room:_h[0],side:t[0]};if(t[0]==="s"&&t.length===1)return{view:"all"};let e=t[0]==="s";if(!e&&t[0]!=="play")return{view:"menu"};if(!e&&t.length===1)return{view:"modes"};let n=e?0:ws.indexOf(t[1]);if(n<0||n>=4)return{view:"modes"};let s=(t[e?1:2]||"").toUpperCase();if(!wl(s))return{view:"list",mode:n};let r=t[e?2:3];return(n===3?bl:dr).includes(r)?{view:"door",mode:n,room:s,side:r,flag:n===2&&Sl.includes(t[4])?t[4]:""}:{view:"team",mode:n,room:s}}function Ri(i,t,e="",n=""){return"play/"+ws[i]+"/"+t+"/"+(e?e+"/":"")+(n?n+"/":"")}var yh=1,OM=new TextEncoder,w_=new TextDecoder;var T_=["tag","send","print","move","warn","change","collect","platform","drop","back","bank","end","flag","loot","tide"];function vh(i,t){let e=new Uint8Array(t),n=new DataView(e.buffer,e.byteOffset,e.byteLength),s=0,r=()=>e[s++],o=()=>{let f=n.getUint16(s,!0);return s+=2,f},a=()=>{let f=n.getInt16(s,!0);return s+=2,f/100},c=()=>o()*Nn;if(r()!==yh)throw Error("Version mismatch");i.k=o(),i.time=i.k*Nn,i.cycle=Math.floor(i.time/72),i.score=[o(),o()],i.owner=r()-1,i.relay=r();let l=r();i.contested=!!(l&1),i.overtime=!!(l&2),i.hold=c(),i.openUntil=c();let u=r();if(i.console=[u&3,u>>2],i.seq=o(),i.players.length!==r())throw Error("Seat count changed");for(let f of i.players){f.x=a(),f.y=a(),f.z=a(),f.yaw=(o()-32768)/8e3,f.pitch=(o()-32768)/8e3,f.vx=(r()-128)/6,f.vz=(r()-128)/6,f.hp=r();let m=r();f.bot=!!(m&1),f.out=!!(m&2),f.riding=!!(m&4),f.kit={move:m>>3&1,skill:m>>4&1,perk:m>>5&1,stop:m>>6},f.tags=r(),f.downs=r(),f.banks=r(),f.gifts=r();let x=r();f.pocket=x%4,f.repair=x>>2,f.used=r()-1,f.dash=r()/100,f.tide=r(),f.cd=c(),f.until=c(),f.guard=c(),f.print=c(),f.lastFire=c()-10,f.hit=c()-10,f.confirm=c()-10,f.shots=o()}let h=f=>Array.from({length:r()},f);i.calls=h(()=>({seq:o(),t:c(),type:T_[r()],id:r()-1,by:r()-1,team:r()-1})),i.flashes=h(()=>({i:r(),j:r()-1,t:c(),x:a(),y:a(),z:a(),a:a(),b:a(),c:a()})),i.drones=h(()=>({id:r(),x:a(),y:a(),z:a(),a:a(),b:a(),t:c()}));for(let f of["items","spools"])i[f]=h(()=>({x:a(),z:a(),until:c()}));let d=JSON.parse(w_.decode(e.subarray(s)));return i.end=d.end,i.boarding=d.boarding||0,d.flags&&(i.flags=d.flags),d.loot&&(i.loot=d.loot),i}var ao=!!window.tidemarkData||location.protocol==="file:",Al=new URL(document.baseURI),lo=document.querySelector('meta[name="match-host"]')?.content.trim(),jf=lo?new URL("/tidemark-72/",lo):Al;function Qf(i){let t=Tl(i);if(lo&&t.room&&t.room!==_h[t.mode]){let e="play/"+ws[t.mode]+"/";return new URL(e+"#"+i.slice(e.length),Al)}return new URL(i,Al)}function Mh(i){let t=Qf(i);return t.pathname+t.hash}function El(){let i=location.pathname.slice(Al.pathname.length);return lo&&Tl(i).view==="list"&&/^#[A-Z0-9]{8}(?:\/[a-z]+){0,2}\/?$/.test(location.hash)?i.replace(/\/?$/,"/")+location.hash.slice(1):i}var E_=(i,t,e,n="")=>Qf(Ri(i,t,e,n)).href;function td(i){let t="",e=0,n=null,s=0,r=0,o=null,a="",c=null,l=!1,u=-1,h=0,d=0,f="",m=!0,x=null,g=0,p=N=>document.getElementById(N),S=(N=-1,et="")=>new URL("rooms?mode="+N+(et?"&room="+et:""),jf),y=(N,et,P="",j="")=>'<a class="pick '+j+'" href="'+Mh(N)+'" data-go="'+N+'"><b>'+et+"</b><small>"+P+"</small><i>\u203A</i></a>";function _(N){try{if(N===null)sessionStorage.removeItem(f);else if(N)sessionStorage.setItem(f,N);else return sessionStorage.getItem(f)||""}catch{}return""}function C(N=!0){clearTimeout(s),clearTimeout(r),l=!0,o=null,n&&(n.readyState===1&&N&&n.send(JSON.stringify({type:"leave"})),n.close(),n=null),N&&f&&_(null),a="",f="",u=-1,d=h=0,x=null}function R(N,et=!1){if(!ao){let P=Mh(N);P!==location.pathname+location.hash&&history[et?"replaceState":"pushState"]({},"",P)}U(N)}function T(N,et,P){i.panel("page",N,et,P)}function A(N){let et='<div class="pageList">';for(let P=0;P<$e.length;P++){let j=$e[P],ut=j.place+"  \xB7  "+(P===3?j.n+" solo":j.n/2+"v"+j.n/2);P>=4?et+='<div class="coming"><b>'+j.name+"</b><small>Coming</small></div>":N?et+='<button class="pick" data-nav="solo-'+P+'"><b>'+j.name+"</b><small>"+ut+"  \xB7  "+(j.n-1)+" bots</small><i>\u203A</i></button>":et+=y("play/"+ws[P]+"/",j.name,ut)}et+="</div>",T(N?"Solo practice":"Multiplayer",et,[["nav-root","Main menu"],["nav-kit","Field kit"]])}async function M(N,et="GET"){let P=performance.now(),j=new AbortController,ut=setTimeout(()=>j.abort(),5400);try{let lt=await fetch(N,{method:et,cache:"no-store",signal:j.signal});if(!lt.ok)throw Object.assign(Error(),{status:lt.status});return{obj:await lt.json(),ms:Math.max(1,Math.round(performance.now()-P))}}finally{clearTimeout(ut)}}function v(N,et="The match service is unavailable. Solo practice works on this page."){T("Room unavailable",'<p id="roomError"></p>',[["nav-list","Back to rooms"],["nav-solo","Solo",1]]),p("roomError").textContent=et}async function b(N,et){let P=N.mode??-1,j=S(P),ut=P<0?"Open rooms":$e[P].name;T(ut,'<div id="servers"><p>Checking the rooms\u2026</p></div><p class="fine" id="netNotice"></p>',[["nav-modes","Modes"],...P>=0?[["nav-new","New room"],["nav-private","Unlisted",1]]:[]]);async function lt(){try{let{obj:W,ms:q}=await M(j);if(et!==e||!p("servers"))return;let Q=W.rooms.filter(it=>wl(it.id)&&Number.isInteger(it.mode)&&it.mode>=0&&it.mode<4&&typeof it.people=="number"&&typeof it.capacity=="number");p("servers").innerHTML=Q.map(it=>y(Ri(it.mode,it.id),it.id,"<span>"+it.people+" / "+it.capacity+" players &nbsp; \xB7 &nbsp; "+q+" ms</span>"+(it.end?" \xB7 Final":it.closed?" \xB7 Departed":it.taken===it.capacity?" \xB7 Full":it.people?" \xB7 In play":" \xB7 Open"))).join("")||"<p>No open rooms.</p>",p("netNotice").textContent="Ping is the round trip to the shared host. Bots fill open places.",r=setTimeout(lt,3800)}catch{if(et!==e||!p("servers"))return;p("servers").innerHTML="<p>Could not reach the match host. Solo still works.</p>",p("netNotice").innerHTML='<button data-nav="reload">Retry</button>'}}await lt()}async function D(N){if(c.mode===void 0)return;let et=e;try{let P=S(c.mode);N&&P.searchParams.set("private","1");let{obj:j}=await M(P,"POST");if(et!==e)return;if(!wl(j.id))throw Error();R(Ri(c.mode,j.id))}catch{et===e&&v(c.mode)}}async function B(N,et){let{mode:P,room:j}=N;T(j+"  /  "+$e[P].place,'<div id="teamList"><p>Checking seats\u2026</p></div><p class="fine" id="copied"></p>',[["nav-list","Rooms"],["nav-share","Copy room link"]]);try{let{obj:ut}=await M(S(P,j));if(et!==e||!p("teamList"))return;if(ut.closed||ut.end){p("teamList").innerHTML="<p>That round has closed. Choose an open room.</p>";return}if(P===3){p("teamList").innerHTML='<span class="label">Choose a ferry</span>'+bl.map((lt,W)=>y(Ri(P,j,lt),["Quay","Basin","Harbour"][W],"Solo entry")).join("");return}p("teamList").innerHTML='<span class="label">Choose your crew</span>'+dr.map((lt,W)=>{let q=Math.max(0,$e[P].n/2-Number(ut.counts[W])),Q=W?"East  /  Current":"West  /  Cinder";if(q<=0)return'<div class="coming"><b>'+Q+"</b><small>Full</small></div>";let it=q+(q===1?" human seat":" human seats")+" open";return'<div class="pickRow">'+y(Ri(P,j,lt),Q,it,W?"east":"west")+'<button data-nav="copy-'+lt+'" aria-label="Copy '+lt+' entrance">Link</button></div>'}).join(""),P===2&&p("teamList").insertAdjacentHTML("beforeend",'<p class="fine">The crew buttons use Works. For an alternate base choose its entrance.</p>'+dr.map((lt,W)=>'<div class="bases">'+Sl.map((q,Q)=>y(Ri(P,j,lt,q),["Ferry","Works","Dish"][Q],lt,W?"east":"west")).join("")+"</div>").join(""))}catch(ut){et===e&&v(P,ut.status===404?"That invitation has expired. Choose another room.":void 0)}}async function z(N=""){let et=E_(c.mode,c.room,...N.split("/")),P=p("copied");try{await navigator.clipboard.writeText(et),P&&(P.textContent=(N||"Room")+" link copied.")}catch{P&&(P.innerHTML='<input readonly aria-label="Room link">',P.firstChild.value=et,P.firstChild.select())}}function U(N){C();let et=++e;c=Tl(N);let P=c;if(i.home(P.mode??0),P.view!=="menu"){if(P.view==="solo"||ao)return A(!0);if(P.view==="modes")return A(!1);if(P.view==="list"||P.view==="all")return b(P,et);if(P.view==="team")return B(P,et);P.view==="door"&&(f="tm.room."+P.mode+"."+P.room,a=_(),l=!1,T("Entering "+P.room,"<p>Joining the exchange\u2026</p>",[["nav-team","Choose again"]]),F(P,et,!1))}}function F(N,et,P){if(et!==e||l)return;let j=new URL(lo?ws[N.mode]+"/"+N.room:"match",jf);j.protocol=j.protocol==="https:"?"wss:":"ws:";let ut;try{ut=new WebSocket(j)}catch{return v(N.mode)}n=ut,ut.binaryType="arraybuffer";let lt=()=>ut===n&&e===et&&!l,W=!1,q=!0,Q=!1,it=setTimeout(()=>{!W&&lt()&&ut.close()},5300);ut.onopen=()=>{lt()&&ut.send(JSON.stringify({type:"join",mode:N.mode,room:N.room,side:N.side,flag:N.flag,kit:i.kit(),pass:a,version:yh}))},ut.onmessage=X=>{if(lt()){if(typeof X.data=="string"){let ot=JSON.parse(X.data);if(ot.type==="notice"){C(),i.home(N.mode),v(N.mode,ot.why);return}ot.type==="joined"&&(clearTimeout(it),W=!0,u=ot.n,a=ot.pass,_(a),o=Xi(N.mode),d=performance.now()),ot.type==="reset"&&(q=!0,Q=!0,o=Xi(N.mode));return}if(W&&(vh(o,X.data),d=performance.now(),q)){q=!1;let ot=Xi(N.mode);vh(ot,X.data),m=ot.players[u].hp>0,i.joined(ot,u,P||Q),Q=!1}}},ut.onclose=()=>{if(clearTimeout(it),!!lt()){if(u===-1||d&&performance.now()-d>27500){C(),i.home(N.mode),v(N.mode,"The connection closed. Choose a room to try again.");return}i.notice("Reconnecting\u2026"),s=setTimeout(()=>F(N,et,!0),700)}}}function K(N,et,P){let j=N.players[u],ut=performance.now();if(!j||!o||!n||n.readyState!==1)return;if(!o.end&&ut-d>4500){n.close();return}!o.end&&(ut-h>=64||P.skill||P.dash||P.use||P.tone||x?.fire!==P.fire)&&(n.send(JSON.stringify({type:"control",c:P})),x=P,h=ut);let lt=o.players[u];!m&&lt.hp>0&&i.orient(lt.yaw,lt.pitch),m=lt.hp>0;let W=N.players;Object.assign(N,o),N.players=W;for(let q=0;q<W.length;q++){let Q=W[q],it=o.players[q],X=q===u,ot=ae(et*20,.05,1),At=Q.x,L=Q.z,Bt=Q.y,Lt=Q.yaw;if(Object.assign(Q,it),!(it.hp<=0||it.riding||Math.hypot(At-it.x,L-it.z)>1.33))if(X){Q.yaw=P.yaw,Q.pitch=P.pitch;let wt=Math.min((ut-d)/1e3+.035,.11);Q.x=At+(it.x+it.vx*wt-At)*ot,Q.z=L+(it.z+it.vz*wt-L)*ot,Q.y=Re(Q.x,Q.z,N.time)}else Q.x=At+(it.x-At)*ot,Q.z=L+(it.z-L)*ot,Q.y=Bt+(it.y-Bt)*ot,Q.yaw=Lt+mn(it.yaw-Lt)*ot}if(N.mode!==3&&j.hp>0&&Math.abs(j.z)>.55){let q=dr[j.z<0?1:0];q!==c.side&&(c.side=q,history.replaceState({},"",Mh(Ri(N.mode,c.room,q))))}}function G(){n?.readyState===1&&n.send(JSON.stringify({type:"again"})),T("Rematch requested","<p>Waiting for the other players to join the next round.</p>",[["nav-team","Leave room"]])}function Z(N){if(N==="root")return R("");if(N==="solo")return R("solo/");if(N==="modes")return R("play/");if(N==="kit")return i.kitMenu();if(N==="list")return R(c.mode===void 0?"s/":"play/"+ws[c.mode]+"/");if(N==="team")return R(Ri(c.mode,c.room));if(N==="reload")return U(El());if(N==="new"||N==="private")return D(N==="private");if(N==="share")return z();if(N.startsWith("copy-"))return z(N.slice(5));if(N==="solo-3"){T("Choose a ferry","<p>One life. Take a case upgrade, then stay inside the shrinking tide.</p>"+bl.map((et,P)=>'<button class="pick" data-nav="stop-'+P+'" data-stop="'+P+'"><b>'+["Quay","Basin","Harbour"][P]+"</b><small>"+["West customs pier","Northern depot","East packet yard"][P]+"</small><i>\u203A</i></button>").join(""),[["nav-solo","Back"]]);return}if(N.startsWith("stop-"))return i.kit().stop=Number(N.slice(5)),i.practice(3);if(N==="solo-2"){T("Choose a base","<p>Hold a flag for five seconds. Each flag your crew controls scores every six seconds.</p>"+Sl.map((et,P)=>'<button class="pick" data-nav="base-'+P+'"><b>'+["Ferry","Works","Dish"][P]+"</b><small>"+["West pier","Lift exchange","Tracking station"][P]+"</small><i>\u203A</i></button>").join(""),[["nav-solo","Back"]]);return}if(N.startsWith("base-"))return i.kit().base=Number(N.slice(5)),i.practice(2);if(N.startsWith("solo-"))return i.practice(Number(N.slice(5)))}return document.addEventListener("click",N=>{let et=N.target.closest("[data-go]"),P=N.target.closest("[data-nav]");et&&!N.ctrlKey&&!N.metaKey&&!N.shiftKey&&!N.altKey&&(N.preventDefault(),R(et.dataset.go)),P&&Z(P.dataset.nav)}),window.addEventListener("popstate",()=>U(El())),window.addEventListener("pagehide",()=>C(!1)),window.addEventListener("pageshow",N=>{N.persisted&&U(El())}),{go:R,action:Z,advance:K,again:G,init:()=>U(El()),path:()=>c}}var co=i=>document.getElementById(i);function ed(i,t,e){let n=new Set,s=new Map,r=[],o=co("joy"),a={},c={ShiftLeft:"dash",ShiftRight:"dash",KeyQ:"skill",KeyE:"use",Digit1:1,Digit2:2,Digit3:3},l=!1,u=0,h=0,d=0,f=0,m=0,x=()=>{l=!1,s.clear(),n.clear(),r.length=0,m=0,d=f=0,o.hidden=!0;for(let T of["fire","dash","skill","use"])co(T).classList.remove("held")},g=(T,A)=>{let M=i().sensitivity*2.97/Math.min(Math.max(365,innerHeight),780);u=mn(u+T*M),h=ae(h-A*M*.63,-.549,.486)};function p(T){let A=i();if(!A.play||T.button>0&&T.button!==2)return;let M=T.target.closest("button");if(M&&!M.dataset.act)return;let v=M?.dataset.act;if(!v&&T.target!==co("world"))return;e(),v||(T.pointerType==="mouse"?v=T.button===0?"fire":"look":(A.left?T.clientX>innerWidth*.57:T.clientX<innerWidth*.43)&&!S()?v="walk":v="look"),T.preventDefault();let b={action:v,x:T.clientX,y:T.clientY};v==="fire"&&(l=!0),s.set(T.pointerId,b);try{(M||T.target).setPointerCapture(T.pointerId)}catch{}v==="walk"?(o.style.left=b.x+"px",o.style.top=b.y+"px",o.firstElementChild.style.transform="translate(0,0)",o.hidden=!1):M&&(v!=="tone"&&M.classList.add("held"),v!=="fire"&&r.push(v==="tone"?Number(M.dataset.n):v))}function S(){for(let T of s.values())if(T.action==="walk")return!0;return!1}function y(T){if(!i().play)return;let A=s.get(T.pointerId);if(!A){T.pointerType==="mouse"&&T.target===co("world")&&Math.abs(T.movementX)+Math.abs(T.movementY)<157&&g(T.movementX,T.movementY);return}if(A.action==="walk"){let M=T.clientX-A.x,v=T.clientY-A.y,b=Math.max(42,Math.hypot(M,v));d=M/b,f=-v/b,o.firstElementChild.style.transform="translate("+d*38+"px,"+-f*38+"px)"}else(A.action==="look"||A.action==="fire")&&(g(T.clientX-A.x,T.clientY-A.y),A.x=T.clientX,A.y=T.clientY)}function _(T){let A=s.get(T.pointerId);A&&(A.action==="walk"&&(d=0,f=0,o.hidden=!0),s.delete(T.pointerId),co(A.action)?.classList.remove("held"))}window.addEventListener("pointerdown",p,{passive:!1}),window.addEventListener("pointermove",y,{passive:!1});for(let T of["pointerup","pointercancel","lostpointercapture"])window.addEventListener(T,_);window.addEventListener("contextmenu",T=>{i().play&&T.preventDefault()}),window.addEventListener("blur",x),window.addEventListener("resize",x),window.addEventListener("keydown",T=>{if(i().play){if(T.code==="Escape"||T.code==="KeyP"){t(),T.preventDefault();return}T.code in c&&!T.repeat&&r.push(c[T.code]),n.add(T.code),(T.code==="Space"||T.code.startsWith("Arrow"))&&T.preventDefault()}}),window.addEventListener("keyup",T=>n.delete(T.code));let C=T=>n.has(T)?1:0;function R(T){u=mn(u+T*2.52*(C("ArrowRight")-C("ArrowLeft"))),h=ae(h+T*(C("ArrowUp")-C("ArrowDown")),-.549,.486);let A=m<=0&&r.shift();m=Math.max(0,m-T),A&&(m=.083);let M=l;return l=!1,zf({yaw:u,pitch:h,x:d+C("KeyD")-C("KeyA"),z:f+C("KeyW")-C("KeyS"),fire:M||C("Space")||Array.from(s.values()).some(v=>v.action==="fire"),use:A==="use",tone:typeof A=="number"?A:0,skill:A==="skill",dash:A==="dash"})}return{clear:x,read:R,set:(T,A=0)=>{u=T,h=A},get:()=>({yaw:u,pitch:h})}}function nd(){let i,t,e=!0;function n(){try{if(!e)return;i||(i=new(window.AudioContext||window.webkitAudioContext),t=i.createGain(),t.gain.value=.194,t.connect(i.destination)),i.state==="suspended"&&i.resume().catch(()=>{})}catch{}}function s(o,a=.16,c=.24,l=0,u=o,h="sine"){if(!e||!i||i.state!=="running")return;let d=i.createOscillator(),f=i.createGain(),m=i.currentTime+l;d.type=h,d.frequency.setValueAtTime(o,m),d.frequency.exponentialRampToValueAtTime(u,m+a),f.gain.setValueAtTime(1e-4,m),f.gain.linearRampToValueAtTime(c,m+.009),f.gain.exponentialRampToValueAtTime(1e-4,m+a),d.connect(f),f.connect(t),d.start(m),d.stop(m+a+.013)}function r(o){o==="fire"&&(s(510,.126,.341,0,96,"triangle"),s(1060,.094,.12,.017,280)),o==="tag"&&(s(486,.132,.35),s(732,.224,.27,.071)),o==="hit"&&s(126,.21,.4,0,60,"triangle"),(o==="bank"||o==="end")&&[293,440,587,880].forEach((a,c)=>s(a,.429,.43,.12*c)),(o==="warn"||o==="change")&&(s(104,.397,.52,0,48),s(122,.342,.5,.269,61),o==="change"&&s(458,.83,.52,.3,89,"triangle")),(o==="move"||o==="send"||o==="print"||o==="collect"||o==="platform")&&s(216,.239,.34,0,873),o==="click"&&s(644,.106,.21,0,583)}return{cue:r,note:s,unlock:n,set:o=>{e=o,t&&(t.gain.value=e?.194:0)}}}var oi=window.__HB_CLERK_REPLAY__===!0;function A_(){let i=()=>window.hbClerk?.register({id:P_,capture(){fd();let t=L_();if(JSON.stringify(t).length>=65536)throw Error("Game frame exceeds clerk limit");return t},async restore(t){if(!oi)throw Error("Restore needs an isolated replay");if(t?.v!==1||JSON.stringify(t).length>=65536)throw Error("Invalid game frame");D_(t)}});window.hbClerk?i():window.addEventListener("hb-clerk-ready",i,{once:!0})}function Yi(i,t){let e={};for(let n of t.split(" ")){let s=i?.[n];(Number.isFinite(s)||typeof s=="boolean")&&(e[n]=s)}return e}function Pl(i,t){if(!t.includes(i))throw Error("Invalid game value");return i}var Xt=i=>document.getElementById(i),ze=(i,t)=>Xt(i).hidden=!t,te=(i,t)=>{Xt(i).textContent!==t&&(Xt(i).textContent=t)},Ll=i=>Math.floor(Math.max(0,i)/60)+":"+("0"+Math.ceil(Math.max(0,i))%60).slice(-2),Ie,st,ke=0,Ae=0,be="load",Ve="";var Dl=performance.now(),uo=0,po=0,mo=-1,go=0,Il=!0,Yn=!1,ri=nd(),jt={left:!1,sound:!0,quality:2,sensitivity:1,quiet:matchMedia("(prefers-reduced-motion:reduce)").matches,grid:!1,style:0},Ee={move:0,skill:0,perk:0,stop:0};if(!oi)try{let i=JSON.parse(localStorage.getItem("tidemark.prefs.v1"));if(i){for(let t of["left","sound","quiet"])typeof i[t]=="boolean"&&(jt[t]=i[t]);[0,1,2].includes(i.quality)&&(jt.quality=i.quality),[.68,1,1.38].includes(i.sensitivity)&&(jt.sensitivity=i.sensitivity),Ee=fr(i.kit)}}catch{}function Ul(){if(!oi)try{localStorage.setItem("tidemark.prefs.v1",JSON.stringify({...jt,kit:Ee}))}catch{}ri.set(!oi&&jt.sound),Xt("hud").classList.toggle("left",jt.left),Ie?.qualityLevel(jt.quality),Ie?.inspect(jt.grid,jt.style)}var sn=ed(()=>({play:!oi&&be==="game"&&!Ve,...jt}),()=>Fl(),ri.unlock);function xo(){Xt("lobby").inert=Ve==="credits",ze("load",be==="load"),ze("lobby",be==="home"),ze("hud",be==="game"),ze("shade",be==="home"||be==="result"),ze("overlay",!!Ve)}function Ji(i,t,e,n=[]){sn.clear(),Ve=i,Xt("panel").innerHTML="<h2>"+t+"</h2>"+e+"<footer>"+n.map(([s,r,o])=>'<button data-do="'+s+'" class="'+(o?"primary":"")+'">'+r+"</button>").join("")+"</footer>",["pause","result","credits"].includes(i)&&Xt("panel").append(Xt("studioLink").content.cloneNode(!0)),Xt("panel").scrollTop=0,xo()}function Nl(){Ve="",xo(),Dl=performance.now(),sn.clear()}function bh(i=0){Yn=!1,ke=i,be="home",Ae=0,st=Xi(ke,{0:Ee}),Ve="",Object.assign(st.players[0],{x:-.641,z:13.777,y:0,yaw:0}),Ie.reset(st),Ie.show(st,0,.016,!0),sn.clear(),xo();let t=$e[ke];te("modeName","Field kit"),te("mapName",(Ee.move?"Skim":"Spool")+"  /  "+(Ee.skill?"Second Print":"Railbird")+"  /  "+(Ee.perk?"Carryover":"Dockhand")),ze("rooms",!ao),te("setup",ao?"Offline \xB7 practice with bots":"Solo with bots   \xB7   Multiplayer with friends"),te("edition","09   /   "+t.place)}function id(i=ke){ke=i,Yn=!1,ri.unlock(),st=Xi(ke,{0:Ee}),Ae=0,be="game",uo=0,po=0,mo=-1,go=0,Il=!0,gn(""),sn.clear(),sn.set(st.players[Ae].yaw),Ie.reset(st),Nl()}var C_=(i,t,e=!1)=>'<button data-do="'+i+'" aria-pressed="'+e+'">'+t+"</button>",Zi=(i,t,e="")=>'<div class="label">'+i+'</div><div class="options">'+t.map(n=>C_(...n)).join("")+"</div>"+(e?'<p class="fine">'+e+"</p>":"");function fo(){Ji("kit","Field kit",Zi("Movement  /  18 seconds",[["move0","Step spool",Ee.move===0],["move1","Skim plate",Ee.move===1]],Ee.move?"Glide forward for half a second. You commit to one direction.":"Ride from a marked ramp to the deck. Anyone can follow for four seconds.")+Zi("Skill  /  once per tide",[["skill0","Railbird",!Ee.skill],["skill1","Second Print",!!Ee.skill]],Ee.skill?"See the next crossing for three seconds. People stay hidden.":"Deliver a movement refill in five seconds. Either crew can pick it up.")+Zi("Pocket",[["perk0","Dockhand",!Ee.perk],["perk1","Carryover",!!Ee.perk]],Ee.perk?"One pocket. Your refill survives the bell.":"Two pockets. Unused refills expire at the bell."),[["close","Ready",1]])}function Sh(){Ji("settings","Settings",Zi("Graphics",[["q0","Cool",jt.quality===0],["q1","Balanced",jt.quality===1],["q2","High",jt.quality===2]])+Zi("Look speed",[["s0","Slow",jt.sensitivity<1],["s1","Normal",jt.sensitivity===1],["s2","Fast",jt.sensitivity>1]])+Zi("Controls",[["left",jt.left?"Left fire":"Right fire",jt.left],["sound","Audio "+(jt.sound?"on":"off"),jt.sound],["quiet","Less motion",jt.quiet]])+Zi("Inspect",[["grid","IDs and grid",jt.grid],["style","View \xB7 "+["Normal","Clay","Flat"][jt.style],!!jt.style]]),[[be==="game"?"pause":"close","Back",1]])}function sd(){Ji("help","How to play","<p><strong>"+$e[ke].intro+"</strong> "+(ke===3?"Start at one of three ferries. Get close to a case to pick one upgrade. Watch the gold boundary and get inside before the blue tide reaches it. After a knockout you can watch the survivors.":ke===2?"Stay inside a flag circle for five seconds. A contested flag stops scoring. The first crew to 180 points wins.":ke===0?"A rival entering the circle resets the hold. The relay switches sides after a capture.":"Each broken link is worth one point. Keep your kit when you return.")+'</p><p>Drag on the left to move and on the right to look. Hold Chorus to send light pulses. Empty a suit meter to break its link. In team play the link returns in four seconds.</p><p>Every 72 seconds the two lifts swap heights, carrying riders with them. Tap Ride beside a ramp, or choose Skim in Field kit. Send Railbird and collect its refill before another player does.</p><p>At a console, repeat three shapes to raise the narrow middle walk. Answer from the other shore to extend the time.</p><p class="fine">Keyboard \xB7 WASD to move, mouse or arrows to look, click or Space for Chorus, Shift to move fast, Q for skill, E to use, 1\u20133 for the console and Esc for the menu.</p>',[[be==="game"?"pause":"close","Back",1]])}function Fl(){be==="game"&&Ji("pause",Yn?"Room menu":"Match paused","<p>"+$e[ke].place+"  /  "+$e[ke].name+"</p><p>"+$e[ke].intro+"</p>"+Zi("Match",[["help","How to play"],["settings","Settings"]])+(Yn?"<p>The room keeps running.</p>":""),[["home","Leave"],["close","Resume",1]])}function rd(){be="result",sn.clear();let i=st.players[Ae],t=st.end.team;if(st.mode===3){Ji("result",t<0?"Shared first":t===i.id?"Last link standing":st.players[t].name+" wins",'<span class="label">Sable Reach  /  Battle Royale</span><p>Time on the clock \xB7 '+Ll(Math.floor(st.time))+"</p><p>"+i.tags+" links broken &nbsp; \xB7 &nbsp; "+Math.floor(i.banks)+'s on the final platform</p><p class="fine">'+(st.end.why==="last"?"One suit link remained.":"The tide reached the final platform.")+"</p>",[["home","Back to station"],["again","Rematch",1]]);return}Ji("result",t===i.team?"Your crew wins":ur[t]+" wins",'<span class="label">'+$e[st.mode].name+"</span><p><strong>Cinder "+st.score[0]+" &nbsp; / &nbsp; Current "+st.score[1]+"</strong> &nbsp; \xB7 &nbsp; "+Ll(Math.floor(st.time))+"</p><p>"+(st.mode===1?i.downs+" returns":i.banks+(ke===2?" flags taken":" relay holds"))+" &nbsp; \xB7 &nbsp; "+i.tags+" links broken &nbsp; \xB7 &nbsp; "+i.gifts+' deliveries</p><p class="fine">'+(st.overtime?"Overtime finish":st.end.why==="clock"?"Time expired":"Score reached")+"</p>",[["home","Back to station"],["again","Rematch",1]])}var wh=!1,On=oi?{init:()=>bh()}:td({home:bh,panel:Ji,kit:()=>Ee,practice:id,kitMenu(){wh=!0,fo()},notice:i=>gn(i,10),orient:(i,t)=>{sn.clear(),sn.set(i,t)},joined(i,t,e){st=i,Ae=t,ke=st.mode,Yn=!0,be="game",go=st.players[t].shots,mo=st.players[t].hit,po=st.seq,uo=0,Ie.reset(st),sn.set(st.players[t].yaw,st.players[t].pitch),Nl(),gn(e?"Back in the room":(ke===3?st.players[t].name:ur[st.players[t].team%2])+"  /  "+On.path().room,1.6)}});function Cl(i){if(ri.unlock(),ri.cue("click"),i.startsWith("nav-"))return On.action(i.slice(4));if(i==="credits"){Ji("credits","Credits",Xt("creditRoll").innerHTML,[["close","Back to station",1]]);let t=Xt("panel").querySelector("h2");t.tabIndex=-1,t.focus({preventScroll:!0});return}if(i==="close"){if(Ve==="credits"){Nl(),Xt("makers").focus({preventScroll:!0});return}return Ve==="kit"?wh?(wh=!1,On.go(On.path().view==="solo"?"solo/":"play/")):bh():Nl()}if(i==="home")return Yn?On.action("team"):On.go("");if(i==="again")return Yn?On.again():id();if(i==="play")return On.go("solo/");if(i==="rooms")return On.go("play/");if(i==="pause")return Fl();if(i==="help")return sd();if(i==="settings")return Sh();if(i==="kit"||i==="selectMode")return fo();if(/^(move|skill|perk)[01]$/.test(i)){Ee[i.slice(0,-1)]=+i.slice(-1),Ul(),fo();return}["left","quiet","sound","grid"].includes(i)&&(jt[i]=!jt[i]),/^q[0-2]$/.test(i)&&(jt.quality=+i[1]),/^s[0-2]$/.test(i)&&(jt.sensitivity=[.68,1,1.38][+i[1]]),i==="style"&&(jt.style=(jt.style+1)%3),Ul(),Sh()}if(!oi){for(let i of["play","rooms","selectMode","kit","pause","help","settings"])Xt(i).onclick=()=>Cl(i);Xt("makers").onclick=()=>Cl("credits"),Xt("panel").onclick=i=>{let t=i.target.closest("[data-do]");t&&Cl(t.dataset.do)},document.getElementById("puzzle").addEventListener("pointerdown",i=>{let t=Number(i.target.closest("[data-n]")?.dataset.n);t&&st?.mode!==3&&(ri.unlock(),ri.note([0,294,392,523][t],.314,.4))}),Xt("retry").onclick=()=>location.reload(),document.addEventListener("keydown",i=>{i.code==="Escape"&&Ve&&Ve!=="result"&&(i.stopImmediatePropagation(),Ve==="page"?On.go(""):Cl("close"))},!0),document.addEventListener("visibilitychange",()=>{document.hidden&&(sn.clear(),be==="game"&&!Ve&&!Yn&&Fl()),Dl=performance.now()})}Xt("world").addEventListener("webglcontextlost",i=>{i.preventDefault(),cd("The graphics session ended. Reload to return to the station.")});var od=0;function gn(i,t=2){te("announce",i),od=(st?.time||0)+t}function R_(){let i=st.players[Ae];for(let t of st.calls)if(t.seq>po){po=t.seq;let e=t.type,n=t.id===Ae;e==="flag"&&gn(ur[t.team]+" took "+st.flags[t.id].n),e==="bank"&&gn(ur[t.team]+" captured the relay"),e==="warn"&&gn("Lifts swap in 12 seconds"),e==="change"&&gn((st.cycle%2?"West lift rising":"East lift rising")+" \xB7 skills ready"),e==="tag"&&t.by===Ae&&gn("Link broken \xB7 "+st.players[t.id].name,1.26),e==="send"&&n&&gn("Railbird \xB7 5 seconds"),e==="drop"&&n&&gn("Movement refill delivered"),e==="collect"&&n&&gn("Kit replenished"),e==="loot"&&n&&gn("Supplies collected"),e==="print"&&n&&gn("Next deck heights \xB7 3s"),e==="platform"&&gn("Middle walk raised"),(e==="tag"&&t.by===Ae||["bank","change","warn","end","platform"].includes(e)||n)&&ri.cue(e),e==="warn"&&!jt.quiet&&navigator.vibrate?.([43,110,43])}st.time>=od&&te("announce",""),i.hit>mo&&(mo=i.hit,ri.cue("hit")),i.shots!==go&&(go=i.shots,ri.cue("fire"))}var Th=0,Eh=[],Rl="";var ho=(i,t,e,n=null)=>{let s=ae(i.x*100,7,93),r=ae(i.y*100,26,83),o=s*innerWidth/100,a=r*innerHeight/100;if(n!==null&&(Math.abs(o-innerWidth*.5)<58&&Math.abs(a-innerHeight*.5)<24||Eh.some(l=>Math.abs(l.x-o)<73&&Math.abs(l.y-a)<27)||a<106&&Math.abs(o-innerWidth*.5)<127&&Xt("announce").textContent))return;Eh.push({x:o,y:a});let c=Xt("pins").children[Th++];c||(c=document.createElement("div"),Xt("pins").appendChild(c)),c.hidden=!1,c.className=t,c.style.left=ae(i.x*100,7,93)+"%",c.style.top=ae(i.y*100,26,83)+"%",c.dataset.label!==e&&(c.textContent=e,c.dataset.label=e,n!==null&&c.appendChild(document.createElement("i"))),n!==null&&c.lastElementChild&&(c.lastElementChild.style.width=n+"%")};function ad(){let i=st.players[Ae],t=$e[st.mode],e=st.time,n=72-e%72;te("clock",st.overtime?"OT":Ll(Math.ceil(t.max-e))),te("goal","First to "+t.goal),te("cinder",st.score[0]),te("current",st.score[1]),te("count",Math.ceil(n)+"s"),Xt("tide").classList.toggle("warning",n<=12),te("moveText",n<12?"Lifts swap":"Next tide"),te("crew",ur[i.team%2]),te("hp",Math.ceil(i.hp)),Xt("hpBar").style.width=i.hp+"%",Xt("hpBar").style.background=i.team%2?"#7ae9ff":"#ff8f58",te("pockets",(i.kit.perk?"Carry":"Pockets")+"  "+i.pocket+"/"+(i.kit.perk?1:2)+"   \xB7   "+i.tags+" links");let s=dh(st,i),r=Ie.project(s.x,s.y,s.z);for(let d of["aim","impact"])Xt(d).style.left=ae(r.inside?r.x:.5,.29,.71)*100+"%",Xt(d).style.top=ae(r.inside?r.y:.5,.26,.71)*100+"%";Xt("aim").classList.toggle("on",!!s.who),Xt("impact").style.opacity=e-i.confirm<.126?"1":"0",Xt("wash").style.background=e-i.hit<.389?"radial-gradient(ellipse,transparent 46%,#ed603887)":"";let o=vl(st,i),a=i.kit.move?"Skim":"Spool";Xt("dash").classList.toggle("empty",!o),Xt("dash").lastElementChild.textContent=i.cd>e?Math.ceil(i.cd-e)+"s":o||a,Xt("skill").lastElementChild.textContent=i.used===st.cycle?Math.ceil(n)+"s":i.kit.skill?"Print":"Railbird",Xt("skill").classList.toggle("empty",i.used===st.cycle);let c=mh(st,i),l=c&&c.kind!=="switch";ze("use",!!l),l&&te("use",c.text);let u=c?.kind==="switch"&&i.hp>0;if(ze("puzzle",u),u){let d=st.console[st.map.switches.indexOf(c.value)],f=d+"/"+st.cycle;if(f!==Rl){Rl=f;let m=["","\u25C6","\u25CF","\u25B2"];Xt("puzzle").innerHTML="<small>Tune &nbsp; "+gh(st).map((x,g)=>g<d?"\u2713":m[x]).join(" ")+"</small><br>"+[1,2,3].map(x=>'<button aria-label="Tone '+x+'" data-act="tone" data-n="'+x+'">'+m[x]+"</button>").join("")}}let h=e<6&&ke===2?"\u25C6 Ours  \xB7  \u25C7 Rivals  \xB7  \xD7 Contested":e<6?"Drag to move and look \xB7 Hold Chorus":e<11&&!i.kit.move?"Tap Ride beside a lift":"";if(!u&&i.hp>0&&e>=6&&e<15&&!i.kit.skill&&st.cycle!==i.used&&(h="Call Railbird for a movement refill"),st.openUntil>e&&(h="Middle walk \xB7 "+Math.ceil(st.openUntil-e)+"s"),(i.hp<=0||u)&&(h=""),st.mode===3&&st.boarding>0&&(h="Waiting for the other ferries"),te("tips",h),ze("returning",i.hp<=0),ze("field",i.hp>0),ze("aim",i.hp>0),i.hp||te("returning","Returning in "+Math.max(1,Math.ceil(i.until-e))),Th=0,Eh=[],st.mode===3){let d=_s(e),f=Math.hypot(i.x,i.z),m=st.players.filter(_=>!_.out),x=f>d.r,g=f>d.next,p=mn(ni(i,{x:0,z:0})-i.yaw),S=Math.abs(p)<.27?"\u2191":Math.abs(p)>2.82?"\u2193":p>0?"\u2192":"\u2190";te("goal","Still in"),te("cinder",m.length),te("current",t.n),te("crew",i.name),te("pockets","Repair "+i.repair+"  \xB7  Refills "+i.pocket),te("order",st.boarding>0?"Ferry leaves in "+Math.ceil(st.boarding)+"s":x?"Tide "+Math.ceil(i.tide)+"%  \xB7  "+S+" "+Math.ceil(f-d.r)+"m to dry ground":g?"Next line "+S+" "+Math.ceil(f-d.next)+"m":d.final?"Final platform":"Inside next line  \xB7  "+Math.ceil(d.next)+"m radius"),te("moveText",d.final?"Last hold":d.closing?"Closing":"Tide moves"),te("count",d.final?Ll(Math.ceil(540-e)):Math.max(1,Math.ceil((d.closing?72:48)-e%72))+"s"),Xt("tide").classList.toggle("warning",d.closing||x),x&&(Xt("wash").style.background="radial-gradient(ellipse,transparent 20%,#087bbaa8)");let y=vs(st,i,25);if(y&&i.hp>0){let _=Ie.project(y.x,.957,y.z);if(_.inside&&_.y>.264&&le(i,y)>2.47&&ho(_,"pin","CASE "+Math.ceil(le(i,y))+"m"),le(i,y)<=2.47){let C=ph(i,y.i),R="loot/"+y.i+"/"+i.kit.move+"/"+i.repair+"/"+i.pocket;if(Rl!==R){Rl=R;let T=i.pocket+i.repair>=(i.kit.perk?1:2);Xt("puzzle").innerHTML="<small>Choose one"+(T?" \xB7 pockets full":"")+"</small><br>"+C.map((A,M)=>'<button data-act="tone" data-n="'+(M+1)+'" '+(T&&["Repair","Refill"].includes(A)?"disabled":"")+' style="font-size:14px">'+A+"</button>").join("")}ze("puzzle",!0),te("tips",""),c?.kind==="case"&&ze("use",!1)}}if(i.hp<=0){let _=m[0];te("returning","Out \xB7 Watching "+(_?.name||"the finish")),ze("puzzle",!1),ze("field",!1),ze("aim",!1)}}if(st.mode!==3){let d=Fn(st.items,i,22);if(d&&le(d,i)>2.43){let f=Ie.project(d.x,Re(d.x,d.z,st.time)+1.006,d.z);f.inside&&f.y>.31&&cr(st.map,i,d)&&ho(f,"tag","REFILL")}}if(st.mode===2){let d="";for(let f=0;f<3;f++){let m=st.flags[f],x=String.fromCharCode(65+f),g=le(i,m),p=g<(f===1?3:6.12),S=m.contested?"\xD7":m.team===i.team?"\u25C6":m.team<0?"\xB7":"\u25C7",y=Ie.project(m.x,Re(m.x,m.z,e)+4.281,m.z),_=mn(ni(i,m)-i.yaw)>0?"\u203A":"\u2039";d+=x+S+(p?m.contested?" Contested":m.hold>0?" "+Math.ceil(5-m.hold)+"s":" "+m.n:" "+Math.round(g)+"m"+(y.inside?"":_))+"   ",y.inside&&g<116&&y.y>.26&&!p&&ho(y,"pin",x+" \xB7 "+m.n)}te("order",d)}if(st.mode===1&&te("order",e<7?"Team Deathmatch":st.score[i.team]===st.score[1-i.team]?"Tied":st.score[i.team]>st.score[1-i.team]?"Leading":"Behind"),st.mode===0){let d=Ms(st),f=Ie.project(d.x,d.y+1.61,d.z),m=le(i,d),x=st.owner===i.team,g=st.contested?"Contested":st.owner>=0?(x?"Holding":"Rivals")+"  "+st.hold.toFixed(1)+" / 8 s":"Hold the relay \xB7 8s";if(te("order",g),m>3.12){f.inside&&Math.abs(f.x-.5)*innerWidth<71&&Math.abs(f.y-.5)*innerHeight<54&&(f.y=Math.max(.266,f.y-56/innerHeight));let p=mn(ni(i,d)-i.yaw)>0;ho(f.inside&&f.y>.245?f:{x:f.inside?.5:p?.864:.135,y:f.inside?.288:.465},"pin",(f.inside?"":p?"\u2192 ":"\u2190 ")+"RELAY   "+Math.round(m)+"m")}}for(let d of st.players){if(i.out||d===i||d.hp===0||le(i,d)>32||!cr(st.map,i,d))continue;let f=d.team!==i.team,m=Ie.project(d.x,d.y+2.14,d.z);m.inside&&m.y>.21&&m.y<.78&&ho(m,"tag"+(f?" rival":""),(d.bot?"BOT ":"")+d.name,d.hp)}for(let d=Th;d<Xt("pins").children.length;d++)Xt("pins").children[d].hidden=!0;if(ze("debug",jt.grid),jt.grid){let d=st.map.pieces.filter(f=>f.kind!=="gap"&&le(i,f)<32).map(f=>{let m=Ie.project(f.x,f.h*.65,f.z);return m.inside?'<b style="left:'+m.x*100+"%;top:"+m.y*100+'%">'+f.id+" "+Math.round(f.x)+","+Math.round(f.z)+"</b>":""}).join("");Xt("debug").innerHTML=d+'<b style="top:80px;left:12px">X '+i.x.toFixed(1)+" Z "+i.z.toFixed(1)+"</b>"}oi||R_()}function ld(i){let t=Math.min(.139,Math.max(0,(i-Dl)*.001));if(Dl=i,!document.hidden&&Ie&&be!=="load"){if(be==="home"&&!Ve){let e=st.players[0];st.time+=jt.quiet?0:t,Ie.show(st,0,jt.quiet?0:t,!0)}else if(be==="game"&&(!Ve||Yn)){if(Yn)On.advance(st,t,Ve?{...oo(),yaw:st.players[Ae].yaw}:sn.read(t));else for(uo+=t;uo>=Nn&&!st.end;){let n=Ve?oo():sn.read(Nn);Xf(st,{[Ae]:n}),uo-=Nn;let s=st.players[Ae];s.hp===0?Il=!1:Il||(sn.clear(),sn.set(s.yaw),Il=!0)}let e=st.mode===3&&st.players[Ae].out?st.players.find(n=>!n.out):null;Ie.show(st,Ae,t,!1,e),ad(),st.end&&rd()}}requestAnimationFrame(ld)}function cd(i){be="load",Ve="",xo(),ze("loadBar",!1),ze("retry",!0),te("loadText",i)}async function I_(){try{Ie=await $f(Xt("world"),()=>{Xt("loadBar").value++}),Ul(),te("loadText","Checking the crossing"),Xt("loadBar").value=14,await document.fonts.ready,On.init(),oi||requestAnimationFrame(ld)}catch(i){console.error(i),cd("The hall could not open. Check the connection and WebGL 2 support, then retry.")}}I_().then(()=>{Ie&&st&&A_()});var P_="tidemark-72",hd=!1;function ud(i){let t=(e,n)=>e.map(s=>Yi(s,n));return{...Yi(i,"mode time k cycle relay owner hold contested seq openUntil overtime boarding"),score:i.score.map(e=>Number.isFinite(e)?e:0),console:i.console.map(e=>Number.isFinite(e)?e:0),loot:Array.from(i.loot,e=>[1,2,3].includes(e)?e:0),end:i.end?{...Yi(i.end,"team"),why:Pl(i.end.why,["last","tie","platform","flags","clock","target"])}:null,players:i.players.map(e=>({...Yi(e,"id team bot x y z vx vz yaw pitch hp hit lastFire aimAt confirm until guard shot dash busy last phase hitBy tags downs banks gifts used cd pocket repair out shots tide print"),kit:fr(e.kit),riding:e.riding===!0?!0:e.riding?Yi(e.riding,"x y z a b t"):null})),flags:t(i.flags,"x z team who hold contested"),calls:i.calls.map(e=>({...Yi(e,"seq t id by team"),type:Pl(e.type,["tag","send","print","move","warn","change","collect","platform","drop","back","bank","end","flag","loot","tide"])})),flashes:t(i.flashes,"i j t x y z a b c"),drones:t(i.drones,"id x y z a b t"),items:t(i.items,"x z until"),spools:t(i.spools,"x z id until")}}function fd(){let i=st.mode===3&&st.players[Ae].out?st.players.find(t=>!t.out):null;Ie.show(st,Ae,0,be==="home",i)}function L_(){return{v:1,screen:be,dialog:Ve,me:Ae,network:oi?hd:Yn,menuTime:Ie.menuTime,kit:fr(Ee),view:Yi(jt,"left quality sensitivity quiet grid style"),state:ud(st)}}function D_(i){let t=ud(i.state),e=Pl(t.mode,[0,1,2,3]),n=i.me;if(!Number.isInteger(n)||!t.players[n]||t.players.length!==$e[e].n||t.players.some((r,o)=>r.id!==o||![r.x,r.y,r.z,r.yaw,r.pitch,r.hp].every(Number.isFinite))||!Number.isFinite(t.time)||!Number.isFinite(i.menuTime)||t.flags.length!==3||!t.flashes.every(r=>Number.isInteger(r.i)&&t.players[r.i])||t.end&&(!Number.isInteger(t.end.team)||t.end.team<-1||t.end.team>=(e===3?t.players.length:2)))throw Error("Incomplete tide frame");let s=Xi(e);t.players.forEach((r,o)=>Object.assign(s.players[o],r)),t.flags.forEach((r,o)=>Object.assign(s.flags[o],r)),delete t.players,delete t.flags,Object.assign(s,t),ke=e,Ae=n,st=s,Ee=fr(i.kit),hd=i.network===!0,be=Pl(i.screen,["home","game","result"]),Ve="",Object.assign(jt,Yi(i.view,"left quality sensitivity quiet grid style")),Ul(),sn.clear(),sn.set(st.players[Ae].yaw,st.players[Ae].pitch),te("announce",""),Ie.reset(st),Ie.menuTime=i.menuTime,xo(),fd(),be==="game"?(po=st.seq,mo=st.players[Ae].hit,go=st.players[Ae].shots,ad()):be==="home"&&(te("mapName",(Ee.move?"Skim":"Spool")+"  /  "+(Ee.skill?"Second Print":"Railbird")+"  /  "+(Ee.perk?"Carryover":"Dockhand")),te("edition","09   /   "+$e[ke].place)),be==="result"&&st.end?rd():i.dialog==="pause"?Fl():i.dialog==="kit"?fo():i.dialog==="settings"?Sh():i.dialog==="help"&&sd()}})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
