/* Pokoreano 2.0 — las tres zonas del mundo, descritas con datos */
const T = 16, MW = 32, MH = 24;

// Piezas de los tilesets [x, y, ancho, alto] en píxeles
const PIECE = {
  treeRound:[0,0,32,32], treePine:[32,0,32,32], treeCherry:[224,0,32,32], treeLime:[256,0,32,32],
  bush:[0,160,16,16], stump:[64,128,16,16],
  houseOrange:[0,0,64,48], houseBeige:[64,0,64,48], houseOrange2:[128,0,64,48], houseRed:[192,0,64,48],
  shop:[256,0,48,48], ginger:[0,0,64,48], temple:[304,0,64,48], torii:[0,80,48,32], dojo:[64,64,32,16]
};
// Suelos: césped liso, origen del autotile de camino, matas decorativas (en celdas del tileset floor)
const GROUND = {
  light:{grass:[0,12], path:[0,7], tufts:[[1,12],[2,12],[3,12],[4,12]]},
  sand:{grass:[1,1], path:[0,7], tufts:[[1,4],[2,4],[3,4],[4,4]]},
  dark: {grass:[11,12], path:[11,7], tufts:[[12,12],[13,12],[14,12],[15,12]]}
};

function grid(v){ return Array.from({length:MH}, () => Array(MW).fill(v)); }

function makeZone(id, o){
  const z = {id, ...o, PATH:grid(0), TALL:grid(0), WATER:grid(0), DOCK:grid(0), SOLID:grid(0), DECO:grid(null),
             OBJ:[], DOOR:{}, SIGN:{}, npcs:[], animals:[], seed:o.seed||7};
  z.PLOT=grid(0); z.chests=[]; z.FENCE=grid(0); z.props=[];
  z.rnd = () => (z.seed = (z.seed * 16807) % 2147483647) / 2147483647;
  return z;
}
function rect(g, x, y, w, h, v=1){ for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) if(j>=0&&j<MH&&i>=0&&i<MW) g[j][i]=v; }
function stamp(z, img, s, px, py, solid, extra={}){ z.OBJ.push({img, s, x:px, y:py, ...extra}); if(solid) rect(z.SOLID, ...solid); }
function tree(z, tx, ty, kinds, autumn=0){ const k = kinds[Math.floor(z.rnd()*kinds.length)]; stamp(z, z.rnd()<autumn?'natureA':'nature', PIECE[k], tx*T, ty*T, [tx, ty+1, 2, 1]); }
function fence(z, x, y, w, h, gaps=[]){ for(let i=x;i<x+w;i++) for(const j of [y,y+h-1]) if(!gaps.includes(i+','+j)){ z.FENCE[j][i]=1; z.SOLID[j][i]=1; }
  for(let j=y;j<y+h;j++) for(const i of [x,x+w-1]) if(!gaps.includes(i+','+j)){ z.FENCE[j][i]=1; z.SOLID[j][i]=1; } }
function prop(z, k, x, y){ z.props.push({k, x, y}); z.SOLID[y][x]=1; }
function furnStamp(z, id, x, y, w, h){ stamp(z,'f_'+id,[0,0,w*T,h*T],x*T,y*T,[x,y,w,1]); }
function border(z, kinds, gaps){
  for(let x=0;x<MW;x+=2){ if(!(gaps.n||[]).includes(x)) tree(z,x,-1,kinds); if(!(gaps.s||[]).includes(x)) tree(z,x,MH-2,kinds); }
  for(let y=1;y<MH-2;y+=2){ if(!(gaps.w||[]).includes(y)) tree(z,0,y,kinds); if(!(gaps.e||[]).includes(y)) tree(z,MW-2,y,kinds); }
}
function building(z, tx, ty, piece, door, sign){
  const s = PIECE[piece], w = s[2]/T, h = s[3]/T;
  const dx = tx + Math.floor(w/2) - 1;
  stamp(z, 'house', s, tx*T, ty*T, [tx, ty, w, h], {bld:piece, dx, by:ty+h});
  rect(z.SOLID, tx-1, ty+1, w+2, h-1);
  rect(z.PATH, dx, ty+h, 2, 2);
  for(const x of [dx, dx+1]) z.DOOR[x+','+(ty+h-1)] = door;
  if(sign){ z.SIGN[(dx-1)+','+(ty+h)] = sign; (z.labels=z.labels||[]).push({x:(tx+w/2)*T, y:ty*T+3, s:sign}); }
  return dx;
}
function sprinkle(z, ground, flowers, rate=.05, tuft=.1, extra=[], erate=0){
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    if(z.SOLID[y][x]||z.PATH[y][x]||z.TALL[y][x]||z.WATER[y][x]) continue;
    const r = z.rnd();
    if(r < rate) z.DECO[y][x] = {img:'nature', c:flowers[Math.floor(z.rnd()*flowers.length)]};
    else if(extra.length && r < rate+erate) z.DECO[y][x] = {img:'nature', c:extra[Math.floor(z.rnd()*extra.length)]};
    else if(r < rate+erate+tuft) z.DECO[y][x] = {img:'floor', c:GROUND[ground].tufts[Math.floor(z.rnd()*4)]};
  }
}
function bushes(z, list){ for(const [a,b] of list) if(!z.SOLID[b][a] && !z.PATH[b][a]){ stamp(z,'nature',PIECE.bush,a*T,b*T,[a,b,1,1],{bush:1}); } }
function npc(z, o){ z.npcs.push({px:o.tx*T, py:o.ty*T, hx:o.tx, hy:o.ty, dir:'d', mv:0, t:2+Math.random()*3, ...o}); }
function chest(z, id, tx, ty){ z.chests.push({id, tx, ty}); z.SOLID[ty][tx]=1; }
// Animales: sonido {ko:[...], en:[...]} y nombre {ko, en, es}
function animal(z, sheet, tx, ty, snd, name){ z.animals.push({sheet, tx, ty, px:tx*T, py:ty*T, hx:tx, hy:ty, mv:0, t:Math.random()*2, flip:0, snd, name, animal:1, dir:'d'}); }
const SND = {
  cat:{ko:['야옹!','yaong!','¡Miau!'], en:['Meow!','miáu!','¡Miau!']}, chicken:{ko:['꼬꼬댁!','kkokkodaek!','¡Cocoricó!'], en:['Cluck cluck!','klak klak!','¡Coc coc!']},
  reindeer:{ko:['루돌프!','rudolpeu!','¡Rodolfo!'], en:['Jingle!','yín-guel!','¡Cascabel!']}, duck:{ko:['꽥꽥!','kkwaekkkwaek!','¡Cuac cuac!'], en:['Quack!','kuak!','¡Cuac!']}, sheep:{ko:['메에!','mee!','¡Beee!'], en:['Baa!','baa!','¡Beee!']},
  cow:{ko:['음메!','eumme!','¡Muuu!'], en:['Moo!','mu!','¡Muuu!']}, pig:{ko:['꿀꿀!','kkulkkul!','¡Oink oink!'], en:['Oink oink!','oink oink!','¡Oink oink!']},
  horse:{ko:['히힝!','hihing!','¡Iiiih!'], en:['Neigh!','nei!','¡Iiiih!']}
};
const ANAME = {cat:{ko:'고양이',en:'Cat',es:'Gato'}, chicken:{ko:'닭',en:'Chicken',es:'Gallina'}, cow:{ko:'소',en:'Cow',es:'Vaca'}, pig:{ko:'돼지',en:'Pig',es:'Chancho'}, horse:{ko:'말',en:'Horse',es:'Caballo'}, reindeer:{ko:'순록',en:'Reindeer',es:'Reno'}, duck:{ko:'오리',en:'Duck',es:'Pato'}, sheep:{ko:'양',en:'Sheep',es:'Oveja'}};
const ani = (z,k,x,y) => animal(z,k,x,y,SND[k],ANAME[k]);

const FLOWERS = [[0,176],[16,176],[32,176],[48,176],[96,176],[0,176],[96,176]];
const ROCKS = [[64,208],[176,208],[192,208],[208,208],[64,160],[80,160],[96,160],[48,160],[16,160]];
const FOREST_BITS = [[112,192],[176,208],[192,208],[208,208],[208,192],[192,192],[64,160],[144,160]];
function flag(z,x,y,img='flag'){ stamp(z,img,[0,0,16,16],x*T,y*T,null,{anim:{n:4,fps:7}}); }
const ZONES = {};

// ---------------- Pueblo ----------------
(() => {
  // Pueblo Brote — rediseñado al estilo Cute Fantasy
  const z = makeZone('village', {name:{ko:'새싹 마을', en:'Sprout Town', es:'Pueblo Brote'}, ground:'light', music:'village', fx:'petals', seed:7,
    links:{n:'forest', e:'lake', w:'market', s:'beach'}});
  z.STONE=grid(0);
  const S_=(o,sx,sy,sw,sh,tx,ty,sol,extra={})=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol,extra);
  // caminos con curvas
  rect(z.PATH,15,0,2,9); rect(z.PATH,14,8,4,1);
  rect(z.PATH,0,11,6,2); rect(z.PATH,5,10,3,3); rect(z.PATH,7,11,5,2); rect(z.PATH,20,11,6,2); rect(z.PATH,25,10,3,3); rect(z.PATH,27,11,5,2);
  rect(z.PATH,15,14,2,10); rect(z.PATH,14,22,4,2);
  rect(z.STONE,11,9,10,5); rect(z.STONE,12,8,8,1); rect(z.STONE,12,14,8,1);
  border(z, ['treeRound','treePine','treeLime','treeRound'], {n:[14,16], e:[11], w:[11], s:[14,16]});
  // casas (puertas en la fila 6, entradas en filas 7-8)
  building(z, 3, 4, 'houseOrange', {type:'home'}, {ko:['카롤의 집','karol-ui jip','Casa de Karol: descansar y guardar.'], en:["Karol's house",'károls jaus','Casa de Karol: descansar y guardar.']});
  building(z, 9, 4, 'houseBeige', {type:'enter', to:'in_furn'}, {ko:['가구점','gagujeom','Mueblería de la mamá de Jiwoo.'], en:['Furniture shop','fér-ni-chur shop','Mueblería de la mamá de Jiwoo.']});
  building(z, 18,4, 'shop', {type:'enter', to:'in_shop'}, {ko:['상점','sangjeom','Tienda: pociones, semillas, ropa y mascotas.'], en:['Shop','shop','Tienda: pociones, semillas, ropa y mascotas.']});
  building(z, 24,4, 'houseRed', {type:'dungeon', dg:'dg1'}, {ko:['한글 체육관','hangeul cheyukgwan','Gimnasio 1. Líder: Capitán Mapache.'], en:['Sounds Gym','sáunds yim','Gimnasio 1. Líder: Capitán Mapache.']});
  rect(z.PATH,4,7,2,4); rect(z.PATH,10,7,2,2); rect(z.PATH,18,7,2,2); rect(z.PATH,25,7,2,4);
  // plaza: pozo, tablón, máquina, bancos, faroles
  S_('cf_d_well',0,0,32,48,15,10,[15,10,2,1]);
  S_('cf_d_sign',48,16,16,32,12,9,[12,9,1,1]); z.BOARD='12,9';
  z.GACHA='19,9'; z.SOLID[9][19]=1;
  S_('cf_d_bench',32,0,32,32,12,13,[12,13,2,1]); S_('cf_d_bench',32,0,32,32,18,13,[18,13,2,1]);
  prop(z,'lamp',11,9); prop(z,'lamp',20,9); prop(z,'lamp',11,13); prop(z,'lamp',20,13);
  prop(z,'mail',6,7);
  // huerta con cerco blanco, espantapájaros y carteles
  rect(z.PLOT,2,15,7,3); fence(z,1,14,9,5,['5,14','5,18']); prop(z,'scare',9,13);
  S_('cf_d_sign',0,16,16,32,10,15,[10,15,1,1]);
  S_('cf_d_barrel',0,32,16,32,1,13,[1,13,1,1]); S_('cf_d_barrel',16,32,16,32,2,13,[2,13,1,1]);
  // laguito con plantas
  rect(z.WATER,11,17,4,3); z.lilies=[[12,18],[13,17],[14,19]];
  S_('cf_d_decor',112,368,16,16,10,18,null); S_('cf_d_decor',128,384,16,16,11,20,null);
  // corral con animales
  fence(z,19,15,10,6,['23,15']);
  S_('cf_d_hay',16,0,32,16,26,16,[26,16,2,1]); S_('cf_d_hay',0,0,16,16,27,19,[27,19,1,1]); S_('cf_d_trough',16,0,32,16,20,19,[20,19,2,1]);
  S_('cf_d_hive',0,0,16,16,29,13,[29,13,1,1]); S_('cf_d_hive',0,0,16,16,30,13,[30,13,1,1]);
  ani(z,'chicken',21,16); ani(z,'chicken',24,17); ani(z,'duck',22,18); ani(z,'cow',25,18); ani(z,'pig',21,17); ani(z,'sheep',26,17);
  // macetas y barriles junto a las casas
  S_('cf_d_barrel',48,32,16,32,8,7,[8,7,1,1]); S_('cf_d_barrel',64,32,16,32,2,7,[2,7,1,1]);
  S_('cf_d_barrel',80,32,16,32,22,7,[22,7,1,1]); S_('cf_d_barrel',16,0,16,32,13,7,[13,7,1,1]);
  // pasto alto (guardianes)
  rect(z.TALL,1,20,9,3,1); rect(z.TALL,19,21,10,2,2); rect(z.TALL,26,1,5,2,4); rect(z.TALL,10,21,3,2,4);
  // árboles sueltos
  [[7,1],[12,1],[21,1],[29,8],[1,8],[22,13],[8,21],[12,15],[29,20],[17,19]].forEach(([a,b]) => tree(z,a,b,['treeRound','treeCherry','treeLime']));
  chest(z,'v1',1,21); chest(z,'v2',30,3);
  bushes(z, [[9,9],[22,9],[2,12],[29,12],[14,20],[13,3]]);
  sprinkle(z,'light',FLOWERS,.07,.1,ROCKS,.03);
  npc(z,{name:{ko:'할머니',en:'Grandma Sun',es:'Abuela Sun'}, sheet:'cf_n_jack', face:'cf_n_jack', cf:1, tx:9, ty:12, quest:1, lines:{
    ko:[['안녕하세요, 카롤!','annyeonghaseyo, karol!','¡Hola, Karol!'],['풀숲에 수호신이 살아요.','pulsupe suhosini sarayo.','En la hierba alta viven los guardianes.'],['조심하세요!','josimhaseyo!','¡Tené cuidado!']],
    en:[['Hello, Karol!','jelóu, károl!','¡Hola, Karol!'],['Guardians live in the tall grass.','gár-di-ans liv in de tol gras.','En la hierba alta viven los guardianes.'],['Be careful!','bi kér-ful!','¡Tené cuidado!']]}});
  npc(z,{name:{ko:'민준',en:'Minjun',es:'Minjun'}, sheet:'cf_n_bob', face:'cf_n_bob', cf:1, tx:22, ty:12, lines:{
    ko:[['같이 놀자!','gachi nolja!','¡Juguemos juntos!'],['나는 고양이를 좋아해.','naneun goyangireul joahae.','Me gustan los gatos.'],['뽑기 기계 해 봤어?','ppopgi gigye hae bwasseo?','¿Probaste la máquina de cartas?']],
    en:[["Let's play together!",'lets plei tu-gué-der!','¡Juguemos juntos!'],['I like cats.','ai laik kats.','Me gustan los gatos.'],['Did you try the card machine?','did iú trai de kard ma-shín?','¿Probaste la máquina de cartas?']]}});
  npc(z,{name:{ko:'스님',en:'Monk',es:'Monje'}, sheet:'cf_n_bruno', face:'cf_n_bruno', cf:1, tx:16, ty:18, lines:{
    ko:[['천천히 배우세요.','cheoncheonhi baeuseyo.','Aprendé despacio.'],['매일 조금씩.','maeil jogeumssik.','Un poquito cada día.']],
    en:[['Learn slowly.','lern slóu-li.','Aprendé despacio.'],['A little every day.','a lí-tel é-vri dei.','Un poquito cada día.']]}});
  npc(z,{name:{ko:'지우',en:'Jiwoo',es:'Jiwoo'}, sheet:'cf_n_buba', face:'cf_n_buba', cf:1, tx:18, ty:11, lines:{
    ko:[['안녕! 나는 지우야.','annyeong! naneun jiuya.','¡Hola! Soy Jiwoo.'],['북쪽에 숲이 있어요.','bukjjoge supi isseoyo.','Al norte hay un bosque.'],['동쪽에는 호수가 있어요.','dongjjogeneun hosuga isseoyo.','Y al este hay un lago.']],
    en:[["Hi! I'm Jiwoo.",'jai! aim yíu!','¡Hola! Soy Jiwoo.'],['There is a forest to the north.','der is a fó-rest tu de norz.','Al norte hay un bosque.'],['And there is a lake to the east.','and der is a leik tu di ist.','Y al este hay un lago.']]}});
  npc(z,{name:{ko:'선생님',en:'Teacher Mi',es:'Maestra Mi'}, sheet:'cf_n_katy', face:'cf_n_katy', cf:1, tx:14, ty:9, still:1, teacher:1, lines:{ko:[],en:[]}});
  ani(z,'cat',17,12);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.PLOT[y][x]||z.FENCE[y][x]||z.STONE[y][x]){ z.DECO[y][x]=null; z.TALL[y][x]=0; }
  z.OBJ=z.OBJ.filter(o=>!(o.s[2]<=16&&o.s[3]<=32&&o.img==='nature'&&(z.PLOT[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)]||z.FENCE[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)]||z.STONE[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)]||z.PATH[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)])));
  ZONES.village = z;
})();

// ---------------- Bosque ----------------
(() => {
  const z = makeZone('forest', {name:{ko:'고요한 숲', en:'Quiet Forest', es:'Bosque Sereno'}, ground:'dark', music:'forest', fx:'fireflies', tint:'rgba(20,40,30,.06)', seed:11,
    links:{s:'village', e:'cave'}});
  const S_=(o,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol);
  // arroyo con curvas y puente
  for(let y=0;y<MH;y++){ const x=24+Math.round(Math.sin(y/3.2)*1.2); rect(z.WATER,x,y,2,1); }
  for(let x=20;x<32;x++){ z.WATER[9][x]=z.WATER[9][x]; } 
  for(let x=21;x<29;x++) for(const y of [9,10]) if(z.WATER[y][x]) z.DOCK[y][x]=1;
  rect(z.PATH,15,8,2,16); rect(z.PATH,14,6,4,2);
  for(let x=17;x<32;x++) for(const y of [9,10]) if(!z.WATER[y][x]) z.PATH[y][x]=1;
  rect(z.PATH,9,13,6,2); rect(z.PATH,8,12,2,3);
  border(z, ['treePine','treePine','treeRound'], {s:[14,16], e:[9]});
  building(z, 14, 3, 'temple', {type:'dungeon', dg:'dg2'}, {ko:['숫자 사원','sutja sawon','Gimnasio 2. Líder: Maestro Tengu.'], en:['Number Temple','nám-ber tém-pel','Gimnasio 2. Líder: Maestro Tengu.']});
  prop(z,'lamp',14,8); prop(z,'lamp',17,8); prop(z,'lamp',17,12); prop(z,'lamp',14,15);
  // árboles: anillos densos y claros
  const trees=[[2,2],[5,1],[8,2],[11,1],[19,1],[21,3],[3,5],[7,5],[10,4],[20,6],[2,9],[5,8],[11,8],[27,3],[29,6],[28,12],[27,16],[29,19],[21,19],[18,21],[11,20],[6,21],[2,17],[3,13],[12,17],[20,14],[27,21],[9,10]];
  trees.forEach(([a,b],i)=>tree(z,a,b,['treePine','treeRound','treePine'],i%4===0?1:.25));
  // pasto alto en manchas
  const blob=(x0,y0,w,h,v,s)=>{ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>-.2&&!z.PATH[y][x]&&!z.WATER[y][x]&&!z.SOLID[y][x]) z.TALL[y][x]=v; } };
  blob(2,11,6,9,5,1); blob(9,15,6,5,3,2); blob(18,12,5,8,6,3); blob(26,13,4,6,3,4);
  // decoración del bosque
  const D=[[0,48,16,16],[16,48,16,16],[32,48,16,16]];
  [[4,11],[7,16],[13,12],[19,11],[22,16],[26,8],[6,3],[12,6],[19,8],[3,7]].forEach(([x,y],i)=>{ if(!z.SOLID[y][x]&&!z.PATH[y][x]&&!z.WATER[y][x]) S_('cf_d_decor',...D[i%3],x,y,null); });
  S_('cf_d_decor',0,112,32,16,5,15,[5,15,2,1]); S_('cf_d_decor',16,96,16,16,13,20,[13,20,1,1]); S_('cf_d_decor',16,96,16,16,22,12,[22,12,1,1]);
  S_('cf_d_decor',96,176,32,32,9,18,[9,18,2,1]); S_('cf_d_decor',64,144,16,16,19,17,[19,17,1,1]); S_('cf_d_decor',64,352,16,16,23,6,null); S_('cf_d_decor',64,352,16,16,7,9,null);
  for(const [x,y] of [[22,5],[23,14],[26,18],[22,20]]) if(!z.WATER[y][x]) S_('cf_d_decor',128,128,16,16,x,y,null);
  chest(z,'f1',3,10); chest(z,'f2',28,20);
  bushes(z, [[5,7],[12,10],[20,9],[13,6]]);
  sprinkle(z,'dark',[[64,160],[80,160],[96,176],[0,176]], .04, .1, FOREST_BITS, .0);
  npc(z,{name:{ko:'사냥꾼 대',en:'Hunter Dae',es:'Cazador Dae'}, sheet:'cf_n_mike', face:'cf_n_mike', cf:1, tx:10, ty:12, lines:{
    ko:[['숲은 조용해요.','supeun joyonghaeyo.','El bosque es tranquilo.'],['밤에는 유령이 나와요!','bameneun yuryeongi nawayo!','¡De noche salen fantasmas!'],['사원에서 숫자를 배워요.','sawoneseo sutjareul baewoyo.','En el templo se aprenden los números.']],
    en:[['The forest is quiet.','de fó-rest is kuái-et.','El bosque es tranquilo.'],['Ghosts come out at night!','gousts kam aut at nait!','¡De noche salen fantasmas!'],['You learn numbers at the temple.','iú lern nám-bers at de tém-pel.','En el templo se aprenden los números.']]}});
  npc(z,{name:{ko:'소라',en:'Sora',es:'Sora'}, sheet:'cf_n_chloe', face:'cf_n_chloe', cf:1, tx:20, ty:10, lines:{
    ko:[['하나, 둘, 셋!','hana, dul, set!','¡Uno, dos, tres!'],['텐구 스승님은 아주 엄격해요.','tengu seuseungnimeun aju eomgyeokaeyo.','El maestro Tengu es muy estricto.']],
    en:[['One, two, three!','uan, tu, zri!','¡Uno, dos, tres!'],['Master Tengu is very strict.','más-ter tén-gu is vé-ri strikt.','El maestro Tengu es muy estricto.']]}});
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]){ z.TALL[y][x]=0; if(!z.DOCK[y][x]) z.SOLID[y][x]=1; else z.SOLID[y][x]=0; }
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.PATH[y][x]) z.TALL[y][x]=0;
  ZONES.forest = z;
})();

// ---------------- Lago ----------------
(() => {
  const z = makeZone('lake', {name:{ko:'푸른 호수', en:'Blue Lake', es:'Lago Azul'}, ground:'light', music:'lake', fx:'sparkle', seed:23,
    links:{w:'village'}});
  const S_=(o,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol);
  // lago con forma natural
  for(let y=1;y<MH-1;y++) for(let x=13;x<MW;x++){ const n=Math.sin(x*.7)*.08+Math.cos(y*.6)*.08, d=((x-23)/8.6)**2+((y-12)/9.4)**2; if(d<1+n) z.WATER[y][x]=1; }
  rect(z.PATH,0,11,7,2); rect(z.PATH,6,10,4,3); rect(z.PATH,9,11,6,2);
  let sx=15; while(sx<MW&&!z.WATER[11][sx]) sx++; rect(z.PATH,9,11,sx-9,2); rect(z.DOCK,sx,11,7,2);
  border(z, ['treeRound','treeCherry','treeLime'], {w:[11]});
  building(z, 6, 4, 'houseOrange2', {type:'dungeon', dg:'dg3'}, {ko:['말 체육관','mal cheyukgwan','Gimnasio 3. Líder: Rey Rana.'], en:['Word Gym','uerd yim','Gimnasio 3. Líder: Rey Rana.']});
  rect(z.PATH,7,7,2,4);
  [[2,2],[11,2],[2,8],[12,7],[4,20],[11,20],[13,15],[2,15]].forEach(([a,b]) => tree(z,a,b,['treeCherry','treeRound','treeLime']));
  const blob=(x0,y0,w,h,v,s)=>{ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>-.3&&!z.PATH[y][x]&&!z.WATER[y][x]&&!z.SOLID[y][x]) z.TALL[y][x]=v; } };
  blob(1,14,7,8,5,1); blob(8,14,5,6,1,2); blob(2,4,3,4,1,3); blob(9,3,3,3,5,4);
  z.lilies=[]; for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]&&!z.DOCK[y][x]&&((x*7+y*13)%17===0)) z.lilies.push([x,y]);
  for(const [x,y] of [[15,6],[16,17],[20,21],[29,5],[14,9],[29,17]]) if(!z.WATER[y][x]&&!z.SOLID[y][x]) S_('cf_d_decor',128,128,16,16,x,y,null);
  for(const [x,y] of [[12,13],[14,14],[10,8],[13,4]]) if(!z.WATER[y][x]&&!z.SOLID[y][x]&&!z.PATH[y][x]) S_('cf_d_decor',64,352,16,16,x,y,null);
  S_('cf_d_decor',96,176,32,32,14,19,[14,19,2,1]); S_('cf_d_decor',0,112,32,16,9,18,[9,18,2,1]);
  stamp(z,'cf_d_boat',[0,0,48,48],(sx+2)*T,13*T-4,null);
  bushes(z, [[14,4],[3,12],[10,6]]);
  chest(z,'l1',13,2); chest(z,'l2',4,21);
  sprinkle(z,'light',FLOWERS,.07,.1,ROCKS,.0);
  npc(z,{name:{ko:'어부 호',en:'Fisherman Ho',es:'Pescador Ho'}, sheet:'cf_n_fin', face:'cf_n_fin', cf:1, tx:sx+5, ty:11, still:1, fisher:1, lines:{
    ko:[['물고기를 잡아요.','mulgogireul jabayo.','Estoy pescando.'],['물을 보고 A를 눌러 봐요.','mureul bogo A-reul nulleo bwayo.','Mirá el agua y apretá A para pescar.']],
    en:[["I'm catching fish.",'aim ká-ching fish.','Estoy pescando.'],['Look at the water and press A.','luk at de uó-ter and pres ei.','Mirá el agua y apretá A para pescar.']]}});
  npc(z,{name:{ko:'미나',en:'Mina',es:'Mina'}, sheet:'cf_n_buba', face:'cf_n_buba', cf:1, tx:4, ty:12, lines:{
    ko:[['호수가 정말 예뻐요!','hosuga jeongmal yeppeoyo!','¡El lago es precioso!'],['개구리 왕은 말을 좋아해요.','gaeguri wangeun mareul joahaeyo.','Al Rey Rana le encantan las palabras.']],
    en:[['The lake is so pretty!','de leik is sou prí-ti!','¡El lago es precioso!'],['The Frog King loves words.','de frog king lavs uerds.','Al Rey Rana le encantan las palabras.']]}});
  ani(z,'duck',12,10); ani(z,'duck',13,16); ani(z,'sheep',4,9);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]&&!z.DOCK[y][x]) z.SOLID[y][x]=1;
  ZONES.lake = z;
})();

// ---------------- Cuarto de Karol (adentro de su casa) ----------------
(() => {
  const z = makeZone('home', {name:{ko:'카롤의 방', en:"Karol's room", es:'Cuarto de Karol'}, ground:'light', music:'shop', indoor:1, cw:12, ch:9, seed:3});
  z.EXIT = {xs:[5,6], y:8, to:'village', tx:4, ty:7};
  z.baseSolid = () => { for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) z.SOLID[y][x] = (x>=z.cw||y>=z.ch||y<2) ? 1 : 0; };
  z.baseSolid();
  ZONES.home = z;
})();

// ---------------- Cueva de los guardianes ----------------
(() => {
  const z = makeZone('cave', {name:{ko:'수호신의 동굴', en:'Guardian Cave', es:'Cueva de los Guardianes'}, ground:'cave', music:'cave', dark:1, seed:41,
    links:{w:'forest'}});
  rect(z.SOLID,0,0,32,24); // todo roca, y se excava
  const dig=(x,y,w,h)=>rect(z.SOLID,x,y,w,h,0);
  dig(0,9,8,2); dig(5,4,6,14); dig(10,6,8,3); dig(12,8,4,10); dig(15,14,10,4); dig(20,4,4,11); dig(22,3,8,6); dig(24,9,6,10); dig(8,17,8,3); dig(2,13,4,5);
  for(let i=0;i<40;i++){ const x=1+Math.floor(z.rnd()*30), y=1+Math.floor(z.rnd()*22); if(!z.SOLID[y][x]&&!(y>=9&&y<=10&&x<3)&&!(x>=25&&y<=8)) z.DECO[y][x]={img:'nature', c:[[0,224],[16,224],[32,224],[48,224]][Math.floor(z.rnd()*4)], glow:1}; }
  for(let i=0;i<14;i++){ const x=2+Math.floor(z.rnd()*28), y=2+Math.floor(z.rnd()*20); if(!z.SOLID[y][x]&&!z.DECO[y][x]&&!(y>=9&&y<=10&&x<4)&&!(x>=25&&y<=8)) z.SOLID[y][x]=1; }
  z.BOSS={x:27, y:4, gym:'g4'}; z.SOLID[4][27]=1; z.SOLID[4][28]=1;
  z.CRYST={x:26,y:4};
  npc(z,{name:{ko:'광부 석',en:'Miner Seok',es:'Minero Seok'}, sheet:'villager', face:'villager', tx:7, ty:10, lines:{
    ko:[['동굴은 어두워요.','donggureun eoduwoyo.','La cueva es oscura.'],['깊은 곳에 큰 정령이 있어요.','gipeun gose keun jeongnyeongi isseoyo.','En lo profundo vive el Gran Espíritu.'],['배지 세 개가 있어야 해요.','baeji se gaega isseoya haeyo.','Necesitás tres medallas para enfrentarlo.']],
    en:[['The cave is dark.','de keiv is dark.','La cueva es oscura.'],['The Great Spirit lives deep inside.','de greit spí-rit livs dip in-sáid.','En lo profundo vive el Gran Espíritu.'],['You need three badges.','iú nid zri bá-ches.','Necesitás tres medallas para enfrentarlo.']]}});
  ZONES.cave = z;
})();

// ---------------- Mazmorras de los gimnasios (con puzzles) ----------------
// Salas: centro (con la entrada abajo), dos alas laterales y la sala del líder arriba.
// La única forma de llegar al líder es la reja del pasillo central (fila 9).
function makeDungeon(id){
  const d = DUNGEONS[id], z = makeZone(id, {name:d.name, ground:'dungeon', music:'dungeon', dun:d, seed:d.seed, stars:d.stars});
  rect(z.SOLID,0,0,32,24);
  const dig=(x,y,w,h)=>rect(z.SOLID,x,y,w,h,0);
  [[12,2,8,5],[3,3,7,6],[22,3,7,6],[3,12,8,6],[21,12,8,6],[12,11,8,6]].forEach(r=>dig(...r));
  dig(14,17,4,6); dig(15,7,2,4); dig(6,9,2,3); dig(24,9,2,3); dig(11,13,1,2); dig(20,13,1,2);
  z.EXIT={xs:[15,16], y:22, to:d.from, tx:d.back[0], ty:d.back[1]};
  z.BOSS={x:15, y:3, gym:d.gym}; z.SOLID[3][15]=1; z.SOLID[3][16]=1;
  z.bigChest={id:'big_'+id, tx:25, ty:4, weapon:d.chest}; z.SOLID[4][25]=1;
  z.foeSpots=[[5,14],[8,16],[24,14],[27,16],[4,7],[27,7]]; z.foeKinds=d.foes;
  z.torches=[[13,1],[18,1],[5,2],[8,2],[23,2],[27,2],[5,11],[25,11],[13,10],[18,10]];
  z.ice=grid(0); z.plates=[]; z.blocks0=[];
  // Reja del líder: cada mazmorra la abre distinto
  z.gates=[{id:'boss', x:15, y:9, w:2, kind:d.puzzle==='plates'?'plates':'key'}];
  if(d.puzzle==='plates'){ z.plates=[[13,12],[18,12]]; z.blocks0=[[14,14],[17,14]]; z.gates.push({id:'wR', x:24, y:10, w:2, kind:'word'}); z.smallChest={id:'sc_'+id, tx:4, ty:4, gives:'potion'}; }
  if(d.puzzle==='words'){ z.gates.push({id:'wL', x:6, y:10, w:2, kind:'word'},{id:'wL2', x:6, y:9, w:2, kind:'word'},{id:'wR', x:24, y:10, w:2, kind:'word'}); z.smallChest={id:'sc_'+id, tx:4, ty:4, gives:'key'}; }
  if(d.puzzle==='ice'){ rect(z.ice,3,3,7,6); z.SOLID[5][5]=1; z.SOLID[7][8]=1; z.SOLID[4][7]=1; z.SOLID[6][3]=1; z.smallChest={id:'sc_'+id, tx:3, ty:3, gives:'key'}; z.SOLID[3][3]=0;
    z.gates.push({id:'wR', x:24, y:10, w:2, kind:'word'}); }
  z.SOLID[z.smallChest.ty][z.smallChest.tx]=1;
  ZONES[id]=z;
}
Object.keys(DUNGEONS).forEach(makeDungeon);

// ---------------- Playa (al sur del pueblo) ----------------
(() => {
  const z = makeZone('beach', {name:{ko:'햇살 해변', en:'Sunny Beach', es:'Playa Soleada'}, ground:'sand', music:'lake', fx:'sparkle', seed:61, links:{n:'village'}});
  const S_=(o,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol);
  for(let x=0;x<MW;x++){ const top=15+Math.round(Math.sin(x/3.3)*1.4+Math.cos(x/7)*1); rect(z.WATER,x,top,1,MH-top); }
  rect(z.PATH,15,0,2,10); rect(z.DOCK,15,10,2,10); for(let y=10;y<20;y++) for(const x of [15,16]) z.WATER[y][x]=1;
  border(z, ['treeLime','treeRound','treeCherry'], {n:[14,16], s:[...Array(16).keys()].map(i=>i*2), e:[11,13,15,17,19,21], w:[11,13,15,17,19,21]});
  [[3,2],[8,2],[22,2],[27,2],[11,6],[20,6],[4,7],[27,8]].forEach(([a,b]) => tree(z,a,b,['treeLime','treeRound']));
  // dunas con pasto (guardianes)
  const blob=(x0,y0,w,h,v,s)=>{ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>-.1&&!z.PATH[y][x]&&!z.WATER[y][x]&&!z.SOLID[y][x]) z.TALL[y][x]=v; } };
  blob(2,3,9,5,2,1); blob(19,3,10,5,4,2); blob(6,9,6,3,2,3); blob(19,9,6,3,1,4);
  stamp(z,'cf_d_picnic',[0,0,96,96],22*T,10*T-24,null);
  stamp(z,'cf_d_boat',[0,0,48,48],5*T,16*T,null);
  for(const [x,y] of [[9,12],[25,13],[3,11]]) if(!z.WATER[y][x]) S_('cf_d_decor',64,144,16,16,x,y,[x,y,1,1]);
  chest(z,'b1',28,12); chest(z,'b2',2,12);
  z.shells=[[6,13],[10,14],[19,13],[24,12],[13,12],[3,10],[29,6],[18,11]].filter(([x,y])=>!z.WATER[y][x]);
  npc(z,{name:{ko:'서퍼 해나',en:'Surfer Hana',es:'Surfista Hana'}, sheet:'cf_n_katy', face:'cf_n_katy', cf:1, tx:13, ty:9, lines:{
    ko:[['바다가 정말 좋아요!','badaga jeongmal joayo!','¡Me encanta el mar!'],['모래 위의 조개를 찾아봐요.','morae wiui jogaereul chajabwayo.','Buscá las conchitas en la arena.'],['부두에서 낚시도 할 수 있어요.','budueseo nakksido hal su isseoyo.','En el muelle también se puede pescar.']],
    en:[['I love the sea!','ai lav de si!','¡Me encanta el mar!'],['Look for shells on the sand.','luk for shels on de sand.','Buscá las conchitas en la arena.'],['You can fish from the pier too.','iú kan fish from de pir tu.','En el muelle también se puede pescar.']]}});
  ani(z,'duck',20,13);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]&&!z.DOCK[y][x]) z.SOLID[y][x]=1;
  ZONES.beach = z;
})();
ZONES.village.links.s = 'beach';

// ---------------- Plaza del Mercado (al oeste del pueblo, otoño) ----------------
(() => {
  const z = makeZone('market', {name:{ko:'시장 광장', en:'Market Square', es:'Plaza del Mercado'}, ground:'light', music:'village', seed:91, links:{e:'village', w:'snow'}, autumn:1});
  z.STONE=grid(0);
  rect(z.STONE,0,11,32,2); rect(z.STONE,9,7,14,12); rect(z.STONE,14,2,2,5); rect(z.STONE,4,7,2,4);
  border(z, ['treeRound','treeCherry','treeRound'], {e:[11], w:[11]}); rect(z.PATH,0,11,9,2);
  for(const o of z.OBJ) if(o.img==='nature') o.img='natureA';
  building(z, 3, 4, 'houseBeige', {type:'enter', to:'in_market'}, {ko:['시장','sijang','Mercado: comprá semillas, pociones y más.'], en:['Market','már-ket','Mercado: comprá semillas, pociones y más.']});
  // puestos (mostrador 3x1) con vendedores detrás
  const stall=(x,y,v)=>{ z.props.push({k:'stall',x,y,w:3,h:1,v}); rect(z.SOLID,x,y,3,1); };
  stall(10,9,'veg'); stall(19,9,'fruit'); stall(10,16,'fish'); stall(19,16,'flower');
  npc(z,{name:{ko:'채소 아저씨',en:'Mr. Veggie',es:'Don Verdura'}, sheet:'cf_n_bob', face:'cf_n_bob', cf:1, tx:11, ty:8, still:1, vend:'veg', lines:{ko:[['당근 있어요!','danggeun isseoyo!','¡Tengo zanahorias!']], en:[['I have carrots!','ai jav ká-rots','¡Tengo zanahorias!']]}});
  npc(z,{name:{ko:'과일 할머니',en:'Granny Fruit',es:'Abuela Fruta'}, sheet:'cf_n_jack', face:'cf_n_jack', cf:1, tx:20, ty:8, still:1, vend:'fruit', lines:{ko:[['사과가 맛있어요!','sagwaga masisseoyo!','¡Las manzanas están ricas!']], en:[['The apples are delicious!','di á-pols ar di-lí-shus','¡Las manzanas están ricas!']]}});
  npc(z,{name:{ko:'생선 장수',en:'Fishmonger',es:'Pescadero'}, sheet:'cf_n_fin', face:'cf_n_fin', cf:1, tx:11, ty:15, still:1, vend:'fish', lines:{ko:[['신선한 생선!','sinseonhan saengseon!','¡Pescado fresco!']], en:[['Fresh fish!','fresh fish!','¡Pescado fresco!']]}});
  npc(z,{name:{ko:'꽃집 언니',en:'Flower girl',es:'Chica de las flores'}, sheet:'cf_n_chloe', face:'cf_n_chloe', cf:1, tx:20, ty:15, still:1, vend:'flower', lines:{ko:[['꽃 한 송이 어때요?','kkot han songi eottaeyo?','¿Qué tal una flor?']], en:[['How about a flower?','jau abáut a fláu-er','¿Qué tal una flor?']]}});
  // paseantes
  npc(z,{name:{ko:'민수',en:'Minsu',es:'Minsu'}, sheet:'cf_n_bob', face:'cf_n_bob', cf:1, tx:13, ty:13, lines:{ko:[['축제가 좋아요!','chukjega joayo!','¡Me gusta el festival!']], en:[['I love the festival!','ai lav de fés-ti-val','¡Me encanta el festival!']]}});
  npc(z,{name:{ko:'수아',en:'Sua',es:'Sua'}, sheet:'cf_n_buba', face:'cf_n_buba', cf:1, tx:19, ty:13, lines:{ko:[['가을이에요.','gaeurieyo.','Es otoño.']], en:[["It's autumn.",'its ó-tom','Es otoño.']]}});
  npc(z,{name:{ko:'도윤',en:'Doyun',es:'Doyun'}, sheet:'cf_n_bruno', face:'cf_n_bruno', cf:1, tx:6, ty:12, lines:{ko:[['호박을 사요!','hobageul sayo!','¡Compro calabazas!']], en:[["I'm buying pumpkins!",'aim bái-ing pámp-kins','¡Compro calabazas!']]}});
  // fuente, calabazas, bancos, faroles, barriles
  z.props.push({k:'fountain',x:15,y:13,w:3,h:3}); rect(z.SOLID,15,13,3,3);
  for(const [x,y] of [[9,9],[22,9],[9,16],[22,16],[7,8],[8,8],[24,13],[25,13],[12,6],[19,6]]) { z.props.push({k:'pumpkin',x,y}); z.SOLID[y][x]=1; }
  for(const [x,y] of [[12,18],[19,18]]) { z.props.push({k:'bench',x,y,w:2,h:1}); rect(z.SOLID,x,y,2,1); }
  for(const [x,y] of [[8,10],[23,10],[8,14],[23,14]]) { z.props.push({k:'lamp',x,y}); z.SOLID[y][x]=1; }
  furnStamp(z,'barrel',13,9,1,1); furnStamp(z,'apples',18,9,1,1); furnStamp(z,'jars',13,16,1,1); furnStamp(z,'barrel',18,16,1,1);
  z.bunting=[[9,7.2,22,7.2],[9,19.6,22,19.6],[9,7.2,9,19.6],[22,7.2,22,19.6]];
  [[2,15],[5,18],[25,4],[27,17],[3,20],[24,20],[20,3],[8,3]].forEach(([a,b]) => tree(z,a,b,['treeRound','treeCherry'],1));
  ZONES.market = z;
})();

// ---------------- Pueblo de Navidad (al oeste del mercado, nieve) ----------------
(() => {
  const z = makeZone('snow', {name:{ko:'눈꽃 마을', en:'Snowflake Village', es:'Pueblo de Navidad'}, ground:'light', music:'village', seed:131, links:{e:'market'}, snow:1, tint:'rgba(190,215,255,.06)'});
  const S_=(o,sx,sy,sw,sh,tx,ty,sol,extra)=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol,extra);
  z.ICE=grid(0); z.ice=z.ICE;
  rect(z.PATH,18,11,14,2); rect(z.PATH,11,8,9,7); rect(z.PATH,8,7,3,3); rect(z.PATH,14,15,2,5);
  border(z, ['treePine','treePine','treeRound'], {e:[11]});
  building(z, 6, 3, 'ginger', {type:'enter', to:'in_ginger'}, {ko:['과자집','gwajajip','Casita de jengibre: tienda de golosinas y regalos.'], en:['Gingerbread house','yín-yer-bred jaus','Casita de jengibre: tienda de golosinas y regalos.']});
  // árbol de Navidad y regalos en la plaza
  S_('cf_x_decor',64,0,32,48,15,10,[15,10,2,1]);
  for(const [x,y,i] of [[14,11,0],[17,11,1],[13,10,2],[18,10,3],[16,12,5]]) S_('cf_x_decor',(i%4)*16,16+Math.floor(i/4)*16,16,16,x,y,[x,y,1,1]);
  for(const [x,y] of [[11,8],[19,8],[11,14],[19,14],[20,10],[20,13],[24,10],[28,10],[24,13],[28,13]]) S_('cf_x_decor',128,0,32,32,x,y,[x,y,1,1]);
  // muñecos de nieve animados
  for(const [x,y] of [[5,10],[24,6],[9,17]]) stamp(z,'cf_x_snowman',[0,0,32,32],x*T-8,y*T-14,[x,y,1,1],{anim:{n:8,fps:5}});
  // laguna congelada (se patina)
  for(let y=15;y<21;y++) for(let x=2;x<10;x++){ const d=((x-5.5)/4.2)**2+((y-17.8)/3.2)**2; if(d<1) z.ICE[y][x]=1; }
  // corral de renos
  fence(z,21,15,9,6,['25,15']); ani(z,'reindeer',23,17); ani(z,'reindeer',27,18);
  rect(z.TALL,2,1,4,3,4); rect(z.TALL,21,21,9,2,4); rect(z.TALL,11,20,3,3,4); rect(z.TALL,26,1,4,3,4);
  [[2,6],[12,3],[20,2],[29,7],[17,17],[3,12],[11,17]].forEach(([a,b]) => tree(z,a,b,['treePine']));
  chest(z,'x1',2,21); chest(z,'x2',29,4);
  npc(z,{name:{ko:'산타 할아버지',en:'Santa Claus',es:'Papá Noel'}, sheet:'cf_x_santa', face:'cf_x_santa', cf:1, cf32:1, santa:1, still:1, tx:12, ty:12, lines:{
    ko:[['메리 크리스마스!','meri keuriseumaseu!','¡Feliz Navidad!'],['선물 받으세요!','seonmul badeuseyo!','¡Recibí un regalo!'],['눈이 와요.','nuni wayo.','Está nevando.']],
    en:[['Merry Christmas!','mé-ri krís-mas!','¡Feliz Navidad!'],['Here is a present!','jir is a pré-sent!','¡Acá tenés un regalo!'],["It's snowing.",'its snóu-ing.','Está nevando.']]}});
  npc(z,{name:{ko:'요정 별이',en:'Elf Star',es:'Duende Estrella'}, sheet:'cf_x_elf', face:'cf_x_elf', cf:1, cf32:1, tx:18, ty:9, lines:{
    ko:[['추워요!','chuwoyo!','¡Hace frío!'],['눈사람을 만들어요.','nunsarameul mandeureoyo.','Hacemos muñecos de nieve.'],['얼음 위에서 미끄러져요!','eoreum wieseo mikkeureojyeoyo!','¡En el hielo te resbalás!']],
    en:[["It's cold!",'its kould!','¡Hace frío!'],["We're making snowmen.",'uir méi-king snóu-men.','Hacemos muñecos de nieve.'],['You slip on the ice!','iú slip on di ais!','¡En el hielo te resbalás!']]}});
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.ICE[y][x]||z.PATH[y][x]){ z.TALL[y][x]=0; z.DECO[y][x]=null; }
  z.OBJ=z.OBJ.filter(o=>!(o.img==='nature'&&o.s[2]<=16&&(z.ICE[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)]||z.PATH[Math.floor((o.y+o.s[3]-1)/T)]?.[Math.floor(o.x/T)])));
  ZONES.snow = z;
})();

// ---------------- Interiores de tiendas ----------------
function interior(id, name, exit, build){
  const z = makeZone(id, {name, ground:'light', music:'shop', indoor:1, cw:12, ch:9, seed:5, cfin:1});
  z.EXIT = {xs:[5,6], y:8, ...exit};
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) z.SOLID[y][x] = (x>=z.cw||y>=z.ch||y<2) ? 1 : 0;
  z.F=(img,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,'cf_i_'+img,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol);
  z.counter=(x,y,w)=>{ for(let i=0;i<w;i+=2) z.F('furniture_other',0,30,32,18,x+i,y,[x+i,y,2,1]); z.props.push({k:'counter',x,y,w,h:1}); };
  build(z); ZONES[id]=z;
}
interior('in_shop', {ko:'상점', en:'Shop', es:'Tienda'}, {to:'village', tx:18, ty:7}, z => {
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null);
  z.F('bookshelves',16,0,32,32,0,2,[0,2,2,1]); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]); z.F('bookshelves',64,0,32,32,1,6,[1,6,2,1]);
  z.counter(3,4,6); z.F('house_plants',64,0,16,32,9,4,[9,4,1,1]); z.F('house_plants',64,0,16,32,2,4,[2,4,1,1]);
  z.F('carpets',0,384,48,48,4,7,null); z.F('clocks',0,0,16,32,11,6,[11,6,1,1]);
  npc(z,{name:{ko:'상점 주인',en:'Shopkeeper',es:'Vendedora'}, sheet:'cf_n_chloe', face:'cf_n_chloe', cf:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['어서 오세요!','eoseo oseyo!','¡Bienvenida!']], en:[['Welcome!','uél-kam!','¡Bienvenida!']]}});
});
interior('in_furn', {ko:'가구점', en:'Furniture shop', es:'Mueblería'}, {to:'village', tx:10, ty:7}, z => {
  z.F('windows',0,7,16,22,2,1,null); z.F('windows',0,7,16,22,9,1,null); z.F('fireplaces',0,0,32,48,5,2,[5,2,2,1]);
  z.counter(1,4,4); z.F('tables',8,24,48,32,7,4,[7,4,3,1]); z.F('chairs',0,8,16,24,10,4,[10,4,1,1]);
  z.F('bookshelves',16,0,32,32,9,6,[9,6,2,1]); z.F('house_plants',64,0,16,32,0,6,[0,6,1,1]); z.F('carpets',0,144,48,48,4,7,null);
  npc(z,{name:{ko:'지우 엄마',en:"Jiwoo's mom",es:'Mamá de Jiwoo'}, sheet:'cf_n_buba', face:'cf_n_buba', cf:1, still:1, keeper:'furniture', tx:2, ty:3, lines:{ko:[['어서 오세요!','eoseo oseyo!','¡Bienvenida!']], en:[['Welcome!','uél-kam!','¡Bienvenida!']]}});
});
interior('in_market', {ko:'시장', en:'Market', es:'Mercado'}, {to:'market', tx:4, ty:7}, z => {
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null);
  z.counter(3,4,6); z.F('kitchen_furniture',0,0,48,32,0,2,[0,2,3,1]); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]);
  z.F('house_plants',64,0,16,32,11,5,[11,5,1,1]); z.F('carpets',0,336,48,48,4,7,null);
  npc(z,{name:{ko:'시장 아저씨',en:'Market man',es:'Don Mercado'}, sheet:'cf_n_bob', face:'cf_n_bob', cf:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['신선해요!','sinseonhaeyo!','¡Está fresquito!']], en:[["It's fresh!",'its fresh!','¡Está fresquito!']]}});
});
interior('in_ginger', {ko:'과자집', en:'Gingerbread house', es:'Casita de jengibre'}, {to:'snow', tx:7, ty:6}, z => {
  z.F('fireplaces',32,0,32,48,1,2,[1,2,2,1]); z.F('windows',0,7,16,22,8,1,null);
  z.counter(4,4,4); stamp(z,'cf_x_decor',[64,0,32,48],9*T,4*T-32,[9,4,2,1]);
  for(const [x,y,i] of [[8,6,0],[10,6,2],[2,6,4]]) stamp(z,'cf_x_decor',[(i%4)*16,16+Math.floor(i/4)*16,16,16],x*T,y*T,[x,y,1,1]);
  z.F('carpets',0,576,48,48,4,7,null);
  npc(z,{name:{ko:'요정 사탕',en:'Elf Candy',es:'Duende Caramelo'}, sheet:'cf_x_elf', face:'cf_x_elf', cf:1, cf32:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['사탕 먹을래요?','satang meogeullaeyo?','¿Querés un caramelo?']], en:[['Want a candy?','uant a kán-di?','¿Querés un caramelo?']]}});
});
