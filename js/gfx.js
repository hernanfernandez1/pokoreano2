// Capa de luz (WebGL). El juego se dibuja igual que siempre en 2D; acá se le suma relieve, sombras, agua, brillo y color.
// Si el teléfono no tiene WebGL o va lento, se apaga y queda el dibujo de siempre.
const GFX=(()=>{
  const g=document.createElement('canvas'); g.id='gl'; let gl=null, P1,P2,P3,quad, ok=false, tex={}, rt=[], rw=0, rh=0, W=null, off=false;
  const mk=()=>{ const c=document.createElement('canvas'); return [c,c.getContext('2d')]; };
  const [oc,O]=mk(), [sc,Sh]=mk(), [mc,M]=mk(), [zc,Zm]=mk(); // objetos, sombras, espejo del agua, mapa del agua
  const VS='attribute vec2 p;varying vec2 t,u;void main(){u=p*.5+.5;t=vec2(u.x,1.-u.y);gl_Position=vec4(p,0.,1.);}';
  const NO='float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
  const F1=`precision highp float;varying vec2 t,u;uniform sampler2D tC,tO,tS,tM,tZ;uniform vec2 S,cam,zs;uniform float T,fade,world,shK,cloudK,rayK,rain,hazeK,wet,skyH;uniform vec3 skyT;uniform vec3 amb,sky,sun,sl,hazeC;uniform vec4 Lp[10];uniform vec3 Lc[10];
${NO}
float lu(vec2 q){return dot(texture2D(tC,q).rgb,vec3(.3,.55,.15));}
float al(vec2 q){return smoothstep(.35,.75,texture2D(tO,q).a);}
float sa(vec2 q){return smoothstep(.3,.7,texture2D(tS,q).a);}
void main(){
 vec2 px=1./S,a=t*S,w=a+cam; vec3 c=texture2D(tC,t).rgb; c*=c;
 if(world<.5){ gl_FragColor=vec4(sqrt(c*.5),0.); return; }
 float o=al(t);
 // relieve: sale de los claros y oscuros del dibujo y del borde de cada objeto
 vec2 d=vec2(lu(t+vec2(px.x,0.))-lu(t-vec2(px.x,0.)),lu(t+vec2(0.,px.y))-lu(t-vec2(0.,px.y)));
 vec2 e=vec2(al(t-vec2(px.x*3.,0.))-al(t+vec2(px.x*3.,0.)),al(t-vec2(0.,px.y*3.))-al(t+vec2(0.,px.y*3.)))*o;
 vec3 n=normalize(vec3(-d*mix(1.15,.9,o)+e*.85,1.));
 float dif=max(dot(n,sl),0.)/sl.z;
 // sombras proyectadas y de contacto
 float s=0.; if(shK>0.){ s=sa(t)*.28; for(int i=0;i<6;i++){float an=float(i)*1.047; s+=sa(t+vec2(cos(an),sin(an))*px*1.1)*.12;} }
 float ao=(al(t-vec2(0.,1.5)*px)+al(t+vec2(-2.,-2.5)*px)+al(t+vec2(2.,-2.5)*px)+al(t-vec2(0.,4.)*px))*.25;
 s*=(1.-o)*shK; ao*=1.-o;
 float cl=cloudK>0.?smoothstep(.46,.68,ns(w*.0125+vec2(T*.035,T*.012))*.68+ns(w*.034+vec2(T*.05,0.))*.32)*cloudK:0.;
 vec3 li=mix(amb*vec3(.82,.8,.86),sky,.5-n.y*.5)*(1.-ao*.55)+sun*dif*(1.-s)*(1.-cl);
 // agua
 vec4 z=texture2D(tZ,clamp(w/zs,.002,.998)); vec3 raw=texture2D(tC,t).rgb;
 float wa=z.r*(1.-o)*smoothstep(.03,.14,raw.b-max(raw.g,raw.r)), lava=z.g*(1.-o)*smoothstep(.15,.45,raw.r-raw.b), wt=wet*(1.-o)*(1.-wa)*(1.-smoothstep(.02,.10,raw.g-max(raw.r,raw.b)));
 float gli=0.; vec3 refl=vec3(0.);
 if(wa>.01||wt>.01){
  vec2 q=w*vec2(.085,.17); float n1=ns(q+vec2(T*.55,T*.2)),n2=ns(q*2.1-vec2(T*.5,T*.33)); vec2 wn=vec2(n1-.5,n2-.5);
  vec4 r=texture2D(tM,t+wn*px*mix(vec2(2.),vec2(7.,4.),wa)); float ra=smoothstep(.3,.7,r.a);
  float ca=1.-abs(n1+n2-1.); ca=smoothstep(.93,1.,ca)*smoothstep(.35,.75,ns(w*.03+T*.1));
  float band=.5+.5*sin(w.y*.12+n1*5.+T*.6);
  vec3 wc=c*vec3(.50,.78,1.0)*(.86+.26*band)+sky*vec3(.05,.10,.14); wc+=ca*(sun+amb*.25)*vec3(.09,.15,.16);
  wc=mix(wc,r.rgb*r.rgb*vec3(.42,.62,.78),ra*.62);
  gli=smoothstep(.86,.93,n2*.55+ns(w*.42+vec2(T*1.4,-T))*.55)*(1.-ra); 
  c=mix(c,wc,wa); c=mix(c,mix(c*.72,r.rgb*r.rgb*.8+sky*.05,ra*.5),wt*.8);
  refl=gli*(sun*1.5+amb*.35)*wa*(1.-cl)*(1.-s);
 }
 li=mix(li,li*.35+vec3(.62),wa*.25);
 float inSky=(1.-o)*step(a.y,skyH)*smoothstep(-.06,.02,raw.b-raw.g); li=mix(li,skyT,inSky);
 // luces cercanas: faroles, antorchas, chimeneas
 float em=0.; for(int i=0;i<10;i++){ vec4 L=Lp[i]; if(L.z<=0.) break; vec3 v=vec3(L.xy-a,L.w); float k=max(0.,1.-length(v.xy)/L.z); k*=k; li+=Lc[i]*k*(.45+.75*max(dot(n,normalize(v)),0.)); em+=k*k; }
 vec3 col=c*li+refl;
 // borde de luz del lado del sol
 float rim=max(0.,dot(e,normalize(sl.xy)))*o; col+=c*sun*rim*.55*(1.-cl)+sun*rim*.035;
 col=mix(col,c*c*2.6+c*.5+vec3(.3,.07,0.)*ns(w*.06+T*.3),lava);
 // rayos de sol y aire
 if(rayK>0.){ float k=dot(a,normalize(vec2(1.,.62))*vec2(1.,-1.))+cam.x*.35-cam.y*.2; float ry=smoothstep(.42,.85,ns(vec2(k*.026,T*.07))*.7+ns(vec2(k*.07,T*.12+9.))*.3); float fa=smoothstep(1.,.05,t.y*1.25+t.x*.35); col+=(sun*.012+c*sun*2.2)*ry*fa*rayK*fade*(1.-inSky*.75); }
 float hz=smoothstep(.34,0.,t.y)*hazeK*(.75+.5*ns(w*.02+T*.05)); col=mix(col,hazeC*(.03+c*1.5),hz*fade); c*=1.;
 gl_FragColor=vec4(sqrt(clamp(col*.5,0.,1.)),clamp(lava*.8+gli*wa*.7+em*.25,0.,1.));
}`;
  const F2=`precision mediump float;varying vec2 t,u;uniform sampler2D tA;uniform vec2 d;uniform float first;void main(){vec4 s=vec4(0.);
 if(first>.5){ for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec4 q=texture2D(tA,u+o*d);vec3 c=q.rgb*q.rgb*2.;float m=max(c.r,max(c.g,c.b));s.rgb+=c*(smoothstep(1.,1.9,m)*.8+q.a*.9)*.25;} gl_FragColor=vec4(sqrt(clamp(s.rgb*.5,0.,1.)),1.); return; }
 vec3 c=vec3(0.);float W=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)*.13);vec3 q=texture2D(tA,u+d*float(i)).rgb;c+=q*q*k;W+=k;}gl_FragColor=vec4(sqrt(c/W),1.);}`;
  // pixeles nítidos con el borde suavizado a la medida de la pantalla: hace de antialias sin dejar estelas
  const F3=`precision highp float;varying vec2 t,u;uniform sampler2D tA,tB,tD;uniform vec2 R,O;uniform float T,bl,vig,sat,expo;${NO}
void main(){ vec2 p=u*R,k=R/O,m=floor(p+.5),uv=(m+clamp((p-m)/k,-.5,.5))/R;
 vec3 c=texture2D(tA,uv).rgb; c*=c*2.; vec3 b=texture2D(tB,u).rgb,b2=texture2D(tD,u).rgb; b*=b*2.; b2*=b2*2.; c+=(b*.75+b2*.95)*bl;
 c*=expo; float mx=max(c.r,max(c.g,c.b))+1e-4; vec3 c1=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); float m2=clamp((mx*(2.51*mx+.03))/(mx*(2.43*mx+.59)+.14),0.,1.); c=min(mix(c1,c/mx*m2,.62)*1.17,1.);
 c=pow(c,vec3(1./2.05)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,sat);
 c=mix(c,c*c*(3.-2.*c),.26); c*=1.-vig*smoothstep(.28,.85,length((t-.5)*vec2(1.,.9))); c+=(h(gl_FragCoord.xy+T)-.5)/255.; gl_FragColor=vec4(c,1.); }`;
  function prog(fs){ const p=gl.createProgram(); for(const [ty,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){ const s=gl.createShader(ty); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p,s); } gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const U={}; for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){ const a=gl.getActiveUniform(p,i).name.replace('[0]',''); U[a]=gl.getUniformLocation(p,a); } return {p,U}; }
  function newTex(filter){ const x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter]]) gl.texParameteri(gl.TEXTURE_2D,k,v); return x; }
  function setup(){ P1=prog(F1); P2=prog(F2); P3=prog(F3); quad=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,quad); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    tex={C:newTex(gl.NEAREST),O:newTex(gl.NEAREST),S:newTex(gl.LINEAR),M:newTex(gl.LINEAR),Z:newTex(gl.NEAREST)}; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); rt=[]; rw=0; zId=null; ok=true; }
  function init(){ if(gl||g.dead) return; try{ gl=g.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'}); if(!gl) throw Error('sin WebGL'); setup(); }catch(e){ console.warn('gfx',e.message); g.dead=1; ok=false; g.hidden=true; }
    g.addEventListener('webglcontextlost',e=>{ e.preventDefault(); ok=false; g.hidden=true; }); g.addEventListener('webglcontextrestored',()=>{ try{ setup(); }catch(e){ g.dead=1; } }); }
  function target(w,h){ const x=newTex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null); const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0); return {x,f,w,h}; }
  function targets(w,h){ if(rw===w&&rh===h) return; rt.forEach(r=>{ gl.deleteTexture(r.x); gl.deleteFramebuffer(r.f); }); rw=w; rh=h; const q=(n)=>[Math.max(4,Math.round(w/n)),Math.max(4,Math.round(h/n))]; rt=[target(w,h),target(...q(4)),target(...q(4)),target(...q(10)),target(...q(10))]; }
  const bind=(i,x,loc)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,x); gl.uniform1i(loc,i); };
  const up=(x,c)=>{ gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,x); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); };
  const to=(r,w,h)=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,r?r.f:null); gl.viewport(0,0,r?r.w:w,r?r.h:h); }, tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  // ---- luz según la hora y el lugar (hace de "cielo" que ilumina todo)
  const V3=(a,k=1)=>a.map(v=>v*k), mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const SKY=[[0,'n'],[5.2,'n'],[6.4,'d'],[8.5,'m'],[16.5,'m'],[18.6,'t'],[19.8,'t'],[20.8,'n'],[24,'n']];
  const LOOK={ m:{amb:[.25,.33,.54],sky:[.36,.48,.74],sun:[1.20,.98,.66],sx:.72,sy:.40,sh:.95,ray:.34,haze:[.74,.88,1.0],hz:.34,cl:.66,sl:[-.55,-.42,.72]},
    d:{amb:[.44,.42,.58],sky:[.56,.52,.76],sun:[1.0,.66,.46],sx:1.05,sy:.22,sh:.85,ray:.45,haze:[1.0,.80,.70],hz:.55,cl:.36,sl:[-.75,-.25,.6]},
    t:{amb:[.40,.32,.50],sky:[.56,.38,.66],sun:[1.22,.62,.28],sx:1.15,sy:.20,sh:.9,ray:.5,haze:[1.0,.56,.40],hz:.55,cl:.34,sl:[-.78,-.22,.58]},
    n:{amb:[.17,.22,.46],sky:[.20,.29,.60],sun:[.20,.27,.46],sx:.5,sy:.34,sh:.70,ray:.05,haze:[.10,.15,.36],hz:.5,cl:.4,sl:[-.5,-.5,.7]} };
  function timeLook(){ const D=new Date(), H=D.getHours()+D.getMinutes()/60; let i=0; while(i<SKY.length-2&&H>=SKY[i+1][0]) i++; const A=LOOK[SKY[i][1]], B=LOOK[SKY[i+1][1]], k=(H-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]), r={}; for(const q in A) r[q]=Array.isArray(A[q])?mix(A[q],B[q],k):A[q]+(B[q]-A[q])*k; return r; }
  let zId=null;
  function waterMap(Z){ if(zId===Z.id) return; zId=Z.id; const h=Z.indoor?1:MH, w=Z.indoor?1:MW; zc.width=MW; zc.height=MH; const im=Zm.createImageData(MW,MH); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const k=(y*MW+x)*4, on=!!(Z.WATER?.[y]?.[x]&&!Z.DOCK?.[y]?.[x]), lv=Z.theme==='volcano'; im.data[k]=on&&!lv||Z.ICE?.[y]?.[x]?255:0; im.data[k+1]=on&&lv?255:0; im.data[k+3]=255; } Zm.putImageData(im,0,0); up(tex.Z,zc); }
  return {
    el:g, get on(){ return ok&&!off; }, set off(v){ off=v; g.hidden=v||!ok; }, get off(){ return off; }, init,
    // el juego llama a esto para dibujar los objetos en su propia capa; devuelve el lienzo donde dibujar
    objects(KK,fx,fy,cv){ if(oc.width!==cv.width||oc.height!==cv.height){ oc.width=cv.width; oc.height=cv.height; O.imageSmoothingEnabled=false; } O.setTransform(1,0,0,1,0,0); O.clearRect(0,0,oc.width,oc.height); O.setTransform(KK,0,0,KK,-fx*KK,-fy*KK); return O; },
    oc, Sh, M,
    // sombra: cada dibujo se acuesta sobre el piso desde su pie. Espejo: se da vuelta desde su pie
    begin(VW,VH,Z,fx,fy,useWater){ W={Z,fx,fy,VW,VH,water:useWater,lights:[],L:timeLook()}; for(const [c,q] of [[sc,Sh],[mc,M]]){ if(c.width!==VW||c.height!==VH){ c.width=VW; c.height=VH; } q.setTransform(1,0,0,1,0,0); q.clearRect(0,0,VW,VH); q.imageSmoothingEnabled=false; } return W; },
    lay(y0){ const L=W.L; Sh.setTransform(1,0,-L.sx,L.sy,L.sx*y0-W.fx,y0*(1-L.sy)-W.fy); return Sh; },
    flip(y0){ M.setTransform(1,0,0,-1,-W.fx,2*y0-2-W.fy); return M; },
    // pelea: Karol y su guardián a la izquierda (pie en 106), el rival a la derecha (pie en 64)
    battle(VW,VH,oy,dark){ this.begin(VW,VH,{id:'pelea',indoor:0,dun:dark,dark:0},0,0,false); W.cx=0; W.cy=0; W.fight=1; W.hz=oy+46; const k=oc.width/VW, L=W.L; for(const [x,w,y0] of [[0,124,oy+106],[124,VW-124,oy+64]]){ const top=Math.max(0,y0-90), h=y0-top; Sh.setTransform(1,0,-L.sx,L.sy,L.sx*y0,y0*(1-L.sy)); Sh.drawImage(oc,x*k,top*k,w*k,h*k,x,top,w,h); } },
    get L(){ return W?.L; }, light(x,y,r,c,z=14){ if(W&&W.lights.length<10&&x>-r&&y>-r&&x<W.VW+r&&y<W.VH+r) W.lights.push([x-W.fx,y-W.fy,r,z,c]); },
    fade:0, skip(){ W=null; },
    render(cv,VW,VH,T,rain,plain){ if(!ok||off) return; const w=cv.width,h=cv.height; if(g.hidden) g.hidden=false; targets(w,h);
      const cw=g.clientWidth||cv.clientWidth||VW*2, dpr=Math.min(window.devicePixelRatio||1,3), ow=Math.max(VW*2,Math.min(VW*4,Math.round(cw*dpr))), oh=Math.round(ow*h/w); if(g.width!==ow||g.height!==oh){ g.width=ow; g.height=oh; }
      up(tex.C,cv); const X=W, world=!!X; if(world){ up(tex.O,oc); up(tex.S,sc); if(X.water||rain) up(tex.M,mc); waterMap(X.Z); }
      let U=P1.U; gl.useProgram(P1.p); bind(0,tex.C,U.tC); bind(1,tex.O,U.tO); bind(2,tex.S,U.tS); bind(3,tex.M,U.tM); bind(4,tex.Z,U.tZ);
      gl.uniform1f(U.world,world?1:0); gl.uniform1f(U.T,T%600); gl.uniform1f(U.fade,1-this.fade); gl.uniform2f(U.S,VW,VH);
      if(world){ const Z=X.Z, L=X.L, fi=X.fight, inn=Z.indoor, und=Z.dun||Z.dark; let {amb,sky,sun,sh,ray,haze,hz,cl,sl}=L;
        if(inn){ amb=[.62,.56,.60]; sky=[.70,.64,.66]; sun=[.50,.42,.28]; sh=.5; ray=0; hz=0; cl=0; sl=[-.5,-.5,.7]; } else if(und){ amb=[.80,.78,.92]; sky=[.90,.90,1.05]; sun=[.22,.20,.24]; sh=.35; ray=0; hz=0; cl=0; sl=[-.4,-.6,.7]; }
        else if(rain){ amb=mix(amb,[.36,.44,.58],.6); sky=mix(sky,[.42,.52,.70],.6); sun=V3(sun,.36); sh*=.45; ray=0; cl*=.5; haze=mix(haze,[.55,.66,.80],.7); }
        gl.uniform1f(U.skyH,fi&&!und?X.hz:-1); { const m=Math.max(...sun), d=Math.min(1,Math.max(0,(sun[0]-sun[2]-.54)/.4)), nt=m<.6; gl.uniform3fv(U.skyT,nt?[.34,.44,.95]:mix([1.5,1.5,1.5],V3(sun,1.6/m),d*.6)); }
        if(fi){ hz=0; cl*=.35; if(!und&&!rain) ray*=1.2; }  if(Z.snow){ cl*=.45; amb=V3(amb,1.12); } if(Z.dark){ amb=[.95,1.0,1.12]; sky=[1.0,1.06,1.2]; }
        gl.uniform3fv(U.amb,amb); gl.uniform3fv(U.sky,sky); gl.uniform3fv(U.sun,sun); gl.uniform3fv(U.sl,sl); gl.uniform3fv(U.hazeC,haze); gl.uniform1f(U.shK,sh); gl.uniform1f(U.rayK,ray); gl.uniform1f(U.hazeK,hz); gl.uniform1f(U.cloudK,cl); gl.uniform1f(U.wet,rain&&!inn&&!und?1:0);
        gl.uniform2f(U.cam,X.cx,X.cy); gl.uniform2f(U.zs,MW*16,MH*16); const lp=new Float32Array(40), lc=new Float32Array(30); X.lights.forEach((l,i)=>{ lp.set(l.slice(0,4),i*4); lc.set(l[4],i*3); }); gl.uniform4fv(U.Lp,lp); gl.uniform3fv(U.Lc,lc); }
      to(rt[0]); tri();
      U=P2.U; gl.useProgram(P2.p); const pass=(src,dst,dx,dy,f)=>{ bind(0,src,U.tA); gl.uniform2f(U.d,dx,dy); gl.uniform1f(U.first,f?1:0); to(dst); tri(); };
      const [A,b1,b2,d1,d2]=rt; pass(A.x,b1,1/w,1/h,1); pass(b1.x,b2,1/b1.w,0); pass(b2.x,b1,0,1/b1.h); pass(b1.x,d1,1/d1.w,0); pass(d1.x,d2,0,1/d1.h); pass(d2.x,d1,1.6/d1.w,0); pass(d1.x,d2,0,1.6/d1.h);
      U=P3.U; gl.useProgram(P3.p); bind(0,A.x,U.tA); bind(1,b1.x,U.tB); bind(2,d2.x,U.tD); gl.uniform2f(U.R,w,h); gl.uniform2f(U.O,ow,oh); gl.uniform1f(U.T,T%60); gl.uniform1f(U.bl,plain?0:world?.6:.42); gl.uniform1f(U.vig,plain?0:world?.30:.12); gl.uniform1f(U.sat,plain?1:X?.Z.dark?.92:1.14); gl.uniform1f(U.expo,world?.74:1.3); to(null,ow,oh); tri(); W=null; }
  };
})();
