/* Calabozos y Lenguajes — las tres zonas del mundo, descritas con datos */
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
  frog:{ko:['개굴개굴!','gaegulgaegul!','¡Croac croac!'], en:['Ribbit!','rí-bit!','¡Croac!']}, swan:{ko:['꽥!','kkwaek!','¡Cuac!'], en:['Honk!','jonk!','¡Honk!']},
  camel:{ko:['푸우!','puu!','¡Prrr!'], en:['Grunt!','grant!','¡Prrr!']}, snail:{ko:['느릿느릿…','neuritneurit…','Despaciiito…'], en:['Slowly…','slóu-li…','Despaciiito…']},
  reindeer:{ko:['루돌프!','rudolpeu!','¡Rodolfo!'], en:['Jingle!','yín-guel!','¡Cascabel!']}, duck:{ko:['꽥꽥!','kkwaekkkwaek!','¡Cuac cuac!'], en:['Quack!','kuak!','¡Cuac!']}, sheep:{ko:['메에!','mee!','¡Beee!'], en:['Baa!','baa!','¡Beee!']},
  cow:{ko:['음메!','eumme!','¡Muuu!'], en:['Moo!','mu!','¡Muuu!']}, pig:{ko:['꿀꿀!','kkulkkul!','¡Oink oink!'], en:['Oink oink!','oink oink!','¡Oink oink!']},
  horse:{ko:['히힝!','hihing!','¡Iiiih!'], en:['Neigh!','nei!','¡Iiiih!']}
};
const ANAME = {cat:{ko:'고양이',en:'Cat',es:'Gato'}, chicken:{ko:'닭',en:'Chicken',es:'Gallina'}, cow:{ko:'소',en:'Cow',es:'Vaca'}, pig:{ko:'돼지',en:'Pig',es:'Chancho'}, horse:{ko:'말',en:'Horse',es:'Caballo'}, reindeer:{ko:'순록',en:'Reindeer',es:'Reno'}, frog:{ko:'개구리',en:'Frog',es:'Rana'}, swan:{ko:'백조',en:'Swan',es:'Cisne'}, camel:{ko:'낙타',en:'Camel',es:'Camello'}, snail:{ko:'달팽이',en:'Snail',es:'Caracol'}, duck:{ko:'오리',en:'Duck',es:'Pato'}, sheep:{ko:'양',en:'Sheep',es:'Oveja'}};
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
  // corral, abajo de la huerta
  fence(z,1,19,9,4,['5,19','9,20','9,21']); rect(z.PATH,10,21,5,1);
  S_('cf_d_hay',16,0,32,16,2,21,[2,21,2,1]); S_('cf_d_trough',16,0,32,16,2,20,[2,20,2,1]);
  ani(z,'chicken',5,21); ani(z,'chicken',24,12); ani(z,'duck',10,19); ani(z,'cow',7,20); ani(z,'pig',5,20); ani(z,'sheep',7,21);
  // escuela: la puerta queda en la columna 23
  stamp(z,'cf_h_school',[0,0,120,114],23*T+8-76,21*T-114,null); rect(z.SOLID,19,17,8,4);
  z.DOOR['23,20']={type:'enter',to:'in_school'}; rect(z.PATH,17,21,9,1); rect(z.SOLID,17,22,12,1);
  (z.labels=z.labels||[]).push({x:23*T+8, y:21*T-106, school:1, s:{ko:['학교','hakgyo','Escuela'], en:['School','skul','Escuela']}});
  S_('cf_d_bench',32,0,32,32,26,21,[26,21,2,1]);
  S_('cf_d_barrel',48,32,16,32,25,21,[25,21,1,1]); prop(z,'lamp',18,20);
  S_('cf_d_hive',0,0,16,16,29,13,[29,13,1,1]); S_('cf_d_hive',0,0,16,16,30,13,[30,13,1,1]);
  // macetas y barriles junto a las casas
  S_('cf_d_barrel',48,32,16,32,8,7,[8,7,1,1]); S_('cf_d_barrel',64,32,16,32,2,7,[2,7,1,1]);
  S_('cf_d_barrel',80,32,16,32,22,7,[22,7,1,1]); S_('cf_d_barrel',16,0,16,32,13,7,[13,7,1,1]);
  // pasto alto (guardianes)
  rect(z.TALL,27,14,3,6,1); rect(z.TALL,18,15,1,4,2); rect(z.TALL,11,15,4,1,2); rect(z.TALL,26,1,5,2,4); rect(z.TALL,10,21,3,2,4);
  // árboles sueltos
  [[7,1],[12,1],[21,1],[29,8],[1,8],[12,15]].forEach(([a,b]) => tree(z,a,b,['treeRound','treeCherry','treeLime']));
  chest(z,'v1',29,19); chest(z,'v2',30,3);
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
  bushes(z, [[5,7],[12,10],[20,9],[13,6]]); ani(z,'frog',22,7); ani(z,'frog',22,14);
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
  [[2,2],[11,2],[2,8],[12,7],[4,20],[13,15],[2,15]].forEach(([a,b]) => tree(z,a,b,['treeCherry','treeRound','treeLime']));
  const blob=(x0,y0,w,h,v,s)=>{ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>-.3&&!z.PATH[y][x]&&!z.WATER[y][x]&&!z.SOLID[y][x]) z.TALL[y][x]=v; } };
  blob(1,14,7,8,5,1); blob(8,14,5,6,1,2); blob(2,4,3,4,1,3); blob(9,3,3,3,5,4);
  z.lilies=[]; for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]&&!z.DOCK[y][x]&&((x*7+y*13)%17===0)) z.lilies.push([x,y]);
  for(const [x,y] of [[15,6],[16,17],[20,21],[29,5],[14,9],[29,17]]) if(!z.WATER[y][x]&&!z.SOLID[y][x]) S_('cf_d_decor',128,128,16,16,x,y,null);
  for(const [x,y] of [[12,13],[14,14],[10,8],[13,4]]) if(!z.WATER[y][x]&&!z.SOLID[y][x]&&!z.PATH[y][x]) S_('cf_d_decor',64,352,16,16,x,y,null);
  S_('cf_d_decor',96,176,32,32,14,19,[14,19,2,1]); z.props.push({k:'mill',x:8,y:19,w:3,h:1}); rect(z.SOLID,8,18,3,2);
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
  ani(z,'duck',12,10); ani(z,'frog',11,15); ani(z,'frog',13,9); ani(z,'swan',5,14); ani(z,'duck',12,9); ani(z,'sheep',4,9);
  for(const y of [17,18,19]) for(const x of [8,9,10]) z.TALL[y][x]=0;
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
  z.CRYST={x:26,y:4}; z.PS=grid(0);
  for(let y=1;y<23;y++) for(let x=1;x<31;x++) if(z.SOLID[y][x]&&!(y===4&&(x===27||x===28))&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>z.SOLID[y+b][x+a]).length<2){ z.PS[y][x]=1; }
  for(let y=1;y<23;y++) for(let x=1;x<31;x++) if(z.PS[y][x]) stamp(z,'cf_v_rock',[((x*7+y*3)%4)*16,(x+y)%3?16:0,16,16],x*T,y*T,null);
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
  z.SOLID[z.smallChest.ty][z.smallChest.tx]=1; z.PS=grid(0);
  const N_=d.stars===2?2:1, put=(img,s,x,y,w=1,o={})=>{ const [a,b,c,e]=s; stamp(z,img,s,Math.round(x*T+(w*T-c)/2),(y+1)*T-e,o.free?null:[x,y,w,1],o.free?{flat:1}:{}); if(!o.free) rect(z.PS,x,y,w,1); };
  if(d.puzzle==='ice') for(const [x,y] of [[5,5],[8,7],[7,4],[3,6]]){ z.PS[y][x]=1; put('cf_g_pil'+N_,[16,12,16,36],x,y); }
  const O=(s,x,y,w,o)=>put('cf_g_obj',s,x,y,w,o), CAN=[32,26,16,22], CA1=[16,26,16,22];
  put('cf_g_pil'+N_,[0,0,16,48],12,2); put('cf_g_pil'+N_,[0,0,16,48],19,2); O(CAN,12,6); O(CAN,19,6); O(CAN,14,3); O(CAN,18,3);
  put('cf_g_gold',[32,0,32,36],27,3,2); put('cf_g_gold',[0,0,28,28],22,3,2); O(CA1,24,3); O(CA1,26,3);
  O([48,66,16,30],3,12); O([64,66,16,30],10,12); O([80,10,16,20],3,17); O([96,76,16,20],10,17);
  O([80,10,16,20],21,12); O([80,60,16,20],28,12); O([0,12,16,20],28,17); O([48,10,16,22],21,17);
  put('cf_g_pil'+N_,[0,0,16,48],12,11); put('cf_g_pil'+N_,[0,0,16,48],19,11); O(CAN,12,16); O(CAN,19,16); O(CA1,14,20); O(CA1,17,20);
  for(const [s,x,y] of [[[32,0,16,14],6,16],[[48,32,16,16],8,13],[[64,32,16,16],25,16],[[64,18,16,12],23,13],[[32,0,16,14],24,7],[[48,32,16,16],17,6],[[64,32,16,16],13,15]]) if(!z.plates.some(p=>p[0]===x&&p[1]===y)) O(s,x,y,1,{free:1});
  ZONES[id]=z;
}
Object.keys(DUNGEONS).forEach(makeDungeon);

// ---------------- Playa (al sur del pueblo) ----------------
(() => {
  const z = makeZone('beach', {name:{ko:'햇살 해변', en:'Sunny Beach', es:'Playa Soleada'}, ground:'sand', music:'lake', fx:'sparkle', seed:61, links:{n:'village', e:'desert'}});
  const S_=(o,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,o,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol);
  for(let x=0;x<MW;x++){ const top=15+Math.round(Math.sin(x/3.3)*1.4+Math.cos(x/7)*1); rect(z.WATER,x,top,1,MH-top); }
  rect(z.PATH,15,0,2,10); rect(z.DOCK,15,10,2,10); for(let y=10;y<20;y++) for(const x of [15,16]) z.WATER[y][x]=1;
  border(z, ['treeLime','treeRound','treeCherry'], {n:[14,16], s:[...Array(16).keys()].map(i=>i*2), e:[5,7,11,13,15,17,19,21], w:[11,13,15,17,19,21]});
  [[3,2],[8,2],[22,2],[27,2],[11,6],[20,6],[4,7],[27,8]].forEach(([a,b]) => tree(z,a,b,['treeLime','treeRound']));
  // dunas con pasto (guardianes)
  const blob=(x0,y0,w,h,v,s)=>{ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>-.1&&!z.PATH[y][x]&&!z.WATER[y][x]&&!z.SOLID[y][x]) z.TALL[y][x]=v; } };
  blob(2,3,9,5,2,1); blob(19,3,10,5,4,2); blob(6,9,6,3,2,3); blob(19,9,6,3,1,4);
  stamp(z,'cf_d_picnic',[0,0,96,96],22*T,10*T-24,null,{flat:1});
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
  const z = makeZone('market', {name:{ko:'시장 광장', en:'Market Square', es:'Plaza del Mercado'}, ground:'light', music:'village', seed:91, links:{e:'village', w:'snow', n:'camp', s:'shroom'}, autumn:1});
  z.STONE=grid(0);
  rect(z.STONE,0,11,32,2); rect(z.STONE,9,7,14,12); rect(z.STONE,14,2,2,5); rect(z.STONE,4,7,2,4);
  border(z, ['treeRound','treeCherry','treeRound'], {e:[11], w:[11], n:[14], s:[14]}); rect(z.PATH,14,0,2,2); rect(z.PATH,14,19,2,5); rect(z.PATH,0,11,9,2);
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
const SPR = {"vtower": [0, 0, 91, 139], "ltower": [92, 0, 54, 125], "temple": [147, 0, 115, 124], "dh2": [263, 0, 87, 112], "ltower2": [351, 0, 46, 106], "whut": [398, 0, 106, 103], "dh3": [0, 140, 111, 96], "tent0": [112, 140, 73, 83], "tent1": [186, 140, 73, 83], "tent2": [260, 140, 73, 83], "tent3": [334, 140, 73, 83], "dh1": [408, 140, 63, 74], "sh1": [0, 237, 60, 67], "obel": [61, 237, 21, 66], "sh3": [83, 237, 45, 64], "ht20": [129, 237, 41, 63], "ht21": [171, 237, 41, 63], "ht22": [213, 237, 41, 63], "acacia": [255, 237, 65, 59], "dead": [321, 237, 36, 57], "stent0": [358, 237, 44, 53], "stent1": [403, 237, 44, 53], "stent2": [448, 237, 44, 53], "mb0": [0, 305, 32, 50], "mb2": [33, 305, 32, 50], "palm": [66, 305, 39, 49], "sh2": [106, 305, 43, 49], "mp0": [150, 305, 28, 49], "mp2": [179, 305, 29, 49], "mp1": [209, 305, 28, 48], "mp3": [238, 305, 28, 48], "bones": [267, 305, 47, 47], "mn2": [315, 305, 31, 44], "bigs": [347, 305, 41, 44, 4], "palm2": [0, 356, 29, 43], "vtree2": [30, 356, 36, 43], "mn0": [67, 356, 31, 43], "mr0": [99, 356, 28, 40], "mr2": [128, 356, 28, 40], "catap": [157, 356, 41, 40], "ht10": [199, 356, 15, 37], "ht11": [215, 356, 15, 37], "ht12": [231, 356, 15, 37], "pal": [247, 356, 32, 36], "vtree1": [280, 356, 24, 35], "scw2": [0, 400, 28, 35, 8], "mg0": [225, 400, 33, 34], "mg2": [259, 400, 33, 34], "dum1": [293, 400, 18, 34], "ht00": [312, 400, 23, 34], "ht01": [336, 400, 23, 34], "ht02": [360, 400, 23, 34], "smas": [384, 400, 32, 33, 4], "rug1": [0, 436, 41, 32], "rug2": [42, 436, 41, 32], "vr4": [84, 436, 31, 32], "vr5": [116, 436, 32, 32], "mb1": [149, 436, 26, 32], "mb3": [176, 436, 26, 32], "scw1": [203, 436, 28, 32, 8], "scw4": [0, 469, 28, 32, 8], "ban1": [225, 469, 13, 31, 9], "ban2": [343, 469, 13, 31, 9], "flag1": [0, 502, 14, 31, 6], "dum2": [85, 502, 18, 31], "mg1": [104, 502, 28, 29], "mg3": [133, 502, 28, 29], "skull": [162, 502, 25, 28], "mbs": [188, 502, 23, 28], "mn1": [212, 502, 20, 28], "mn3": [233, 502, 20, 28], "mps": [254, 502, 23, 28], "cac2": [278, 502, 16, 27], "vr8": [295, 502, 27, 27], "vr9": [323, 502, 27, 27], "mns": [351, 502, 27, 27], "mr1": [379, 502, 22, 27], "mr3": [402, 502, 22, 27], "mrs": [425, 502, 24, 27], "target": [450, 502, 22, 27], "ws2": [473, 502, 23, 27], "ws3": [0, 534, 23, 27], "spike": [24, 534, 31, 27], "obels": [56, 534, 15, 26], "cac0": [72, 534, 11, 26], "cac1": [84, 534, 17, 26], "cac3": [102, 534, 17, 26], "cac4": [120, 534, 19, 26], "ws0": [140, 534, 23, 26], "vr0": [164, 534, 16, 25], "vr1": [181, 534, 16, 25], "mbt": [198, 534, 21, 25], "mpt": [220, 534, 21, 25], "wsp": [242, 534, 26, 25], "succ2": [269, 534, 17, 24], "cof0": [287, 534, 14, 24], "cof1": [302, 534, 14, 24], "cof2": [317, 534, 14, 24], "succ3": [332, 534, 17, 23], "mnt": [350, 534, 26, 23], "potfire": [377, 534, 25, 23, 5], "caul": [0, 562, 15, 23, 12], "mrt": [181, 562, 22, 22], "succ": [204, 562, 15, 21], "crx1": [220, 562, 15, 21], "vr2": [236, 562, 16, 20], "vr3": [253, 562, 16, 20], "drock": [270, 562, 20, 19], "vr6": [291, 562, 21, 18], "vr7": [313, 562, 21, 18], "ws1": [335, 562, 23, 18], "pk2": [359, 562, 16, 18, 8], "srock": [488, 562, 17, 17], "cannon": [0, 586, 27, 17], "skull2": [28, 586, 20, 16], "pot0": [49, 586, 14, 16], "pot3": [64, 586, 10, 16], "vpl1": [75, 586, 15, 16], "vpl3": [91, 586, 15, 16], "vpl5": [107, 586, 15, 16], "drock2": [123, 586, 16, 15], "srock2": [140, 586, 13, 15], "pk1": [154, 586, 13, 15, 8], "pk3": [259, 586, 13, 15, 8], "pk4": [364, 586, 14, 15, 8], "crx2": [477, 586, 15, 15], "crx3": [493, 586, 15, 15], "pkc": [0, 604, 13, 15], "pk0": [14, 604, 13, 15], "pot1": [28, 604, 13, 14], "pot2": [42, 604, 12, 14], "vpl0": [55, 604, 15, 14], "vpl2": [71, 604, 15, 14], "vpl4": [87, 604, 15, 14], "crx0": [103, 604, 14, 14], "fire": [118, 604, 12, 13, 6], "lbench": [191, 604, 15, 10]};
function interior(id, name, exit, build, o={}){
  const z = makeZone(id, {name, ground:'light', music:'shop', indoor:1, cw:12, ch:9, seed:5, cfin:1, ...o});
  z.EXIT = {xs:[5,6], y:z.ch-1, ...exit};
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) z.SOLID[y][x] = (x>=z.cw||y>=z.ch||y<2) ? 1 : 0;
  z.F=(img,sx,sy,sw,sh,tx,ty,sol)=>stamp(z,'cf_i_'+img,[sx,sy,sw,sh],tx*T,ty*T+T-sh,sol,img==='carpets'?{flat:1}:{});
  z.counter=(x,y,w)=>{ for(let i=0;i<w;i+=2) z.F('furniture_other',0,30,32,18,x+i,y,[x+i,y,2,1]); z.props.push({k:'counter',x,y,w,h:1}); };
  build(z); ZONES[id]=z;
}
interior('in_shop', {ko:'상점', en:'Shop', es:'Tienda'}, {to:'village', tx:18, ty:7}, z => { z.fl=[32,0];
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null);
  z.F('bookshelves',16,0,32,32,0,2,[0,2,2,1]); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]); z.F('bookshelves',64,0,32,32,1,6,[1,6,2,1]);
  z.counter(3,4,6); z.F('house_plants',64,0,16,32,9,4,[9,4,1,1]); z.F('house_plants',64,0,16,32,2,4,[2,4,1,1]);
  z.F('carpets',0,400,48,48,4,7,null); z.F('clocks',0,0,16,32,11,6,[11,6,1,1]);
  npc(z,{name:{ko:'상점 주인',en:'Shopkeeper',es:'Vendedora'}, sheet:'cf_n_chloe', face:'cf_n_chloe', cf:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['어서 오세요!','eoseo oseyo!','¡Bienvenida!']], en:[['Welcome!','uél-kam!','¡Bienvenida!']]}});
});
interior('in_school', {ko:'학교', en:'School', es:'Escuela'}, {to:'village', tx:23, ty:21}, z => { z.fl=[32,0];
  stamp(z,'cf_x_board',[0,0,64,28],64,3,null); z.F('windows',0,7,16,22,2,1,null); z.F('windows',0,7,16,22,9,1,null); z.F('clocks',48,0,16,16,8,0,null);
  z.F('bookshelves',16,0,32,32,0,2,[0,2,2,1]); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]);
  z.F('furniture_other',0,30,32,18,3,3,[3,3,2,1]); z.F('house_plants',64,0,16,32,0,3,[0,3,1,1]); z.F('house_plants',64,0,16,32,11,3,[11,3,1,1]);
  for(const y of [5,7]) for(const x of [1,3,7,9]){ z.F('furniture_other',64,30,32,18,x,y,[x,y,2,1]); z.F('chairs',32,8,16,24,x+.5,y+1,null); }
  z.F('carpets',0,400,48,48,4.5,10,null); z.F('bookshelves',64,0,32,32,0,10,[0,10,2,1]); z.F('house_plants',64,0,16,32,11,10,[11,10,1,1]);
  npc(z,{name:{ko:'선생님',en:'Teacher Mi',es:'Maestra Mi'}, sheet:'cf_n_katy', face:'cf_n_katy', cf:1, tx:5, ty:3, still:1, teacher:1, lines:{ko:[],en:[]}});
  npc(z,{name:{ko:'수아',en:'Sua',es:'Sua'}, sheet:'cf_n_chloe', face:'cf_n_chloe', cf:1, still:1, dir:'u', tx:3, ty:6, lines:{
    ko:[['선생님은 정말 친절해요.','seonsaengnimeun jeongmal chinjeolhaeyo.','La maestra es muy amable.'],['같이 공부해요!','gachi gongbuhaeyo!','¡Estudiemos juntas!']],
    en:[['The teacher is very kind.','de tí-cher is vé-ri kaind.','La maestra es muy amable.'],["Let's study together!",'lets stá-di tu-gué-der!','¡Estudiemos juntas!']]}});
  npc(z,{name:{ko:'준호',en:'Junho',es:'Junho'}, sheet:'cf_n_fin', face:'cf_n_fin', cf:1, still:1, dir:'u', tx:9, ty:8, lines:{
    ko:[['숙제가 많아요.','sukjega manayo.','Hay mucha tarea.'],['책을 읽어요.','chaegeul ilgeoyo.','Leo un libro.']],
    en:[['There is a lot of homework.','der is a lot of jóum-uerk.','Hay mucha tarea.'],['I read a book.','ai rid a buk.','Leo un libro.']]}});
}, {ch:11});
interior('in_furn', {ko:'가구점', en:'Furniture shop', es:'Mueblería'}, {to:'village', tx:10, ty:7}, z => { z.fl=[96,0];
  z.F('windows',0,7,16,22,2,1,null); z.F('windows',0,7,16,22,9,1,null); z.F('fireplaces',0,0,32,48,5,2,[5,2,2,1]);
  z.counter(1,4,4); z.F('tables',8,24,48,32,7,4,[7,4,3,1]); z.F('chairs',0,8,16,24,10,4,[10,4,1,1]);
  z.F('bookshelves',16,0,32,32,9,6,[9,6,2,1]); z.F('house_plants',64,0,16,32,0,6,[0,6,1,1]); z.F('carpets',0,160,48,48,4,7,null);
  npc(z,{name:{ko:'지우 엄마',en:"Jiwoo's mom",es:'Mamá de Jiwoo'}, sheet:'cf_n_buba', face:'cf_n_buba', cf:1, still:1, keeper:'furniture', tx:2, ty:3, lines:{ko:[['어서 오세요!','eoseo oseyo!','¡Bienvenida!']], en:[['Welcome!','uél-kam!','¡Bienvenida!']]}});
});
interior('in_market', {ko:'시장', en:'Market', es:'Mercado'}, {to:'market', tx:4, ty:7}, z => { z.fl=[0,64];
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null);
  z.counter(3,4,6); z.F('kitchen_furniture',0,0,48,32,0,2,[0,2,3,1]); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]);
  z.F('house_plants',64,0,16,32,11,5,[11,5,1,1]); z.F('carpets',0,320,48,48,4,7,null);
  npc(z,{name:{ko:'시장 아저씨',en:'Market man',es:'Don Mercado'}, sheet:'cf_n_bob', face:'cf_n_bob', cf:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['신선해요!','sinseonhaeyo!','¡Está fresquito!']], en:[["It's fresh!",'its fresh!','¡Está fresquito!']]}});
});
interior('in_ginger', {ko:'과자집', en:'Gingerbread house', es:'Casita de jengibre'}, {to:'snow', tx:7, ty:6}, z => {
  z.look='ginger'; z.glow=[[32,40,46],[136,34,24],[168,56,34]];
  const D_=(s,x,y,sol,e)=>stamp(z,'cf_x_decor',s,Math.round(x*T),Math.round(y*T),sol,e||{});
  z.F('fireplaces',32,0,32,48,1,2,[1,2,2,1]); stamp(z,'cf_t_atlas',SPR.fire.slice(0,4),26,29,null,{anim:{n:6,fps:9},zy:49});
  D_([96,80,16,16],.1,.7,null); D_([112,80,16,16],2.9,.7,null); D_([64,128,16,16],5.5,.35,null);
  z.F('windows',0,7,16,22,4,1,null); z.F('windows',0,7,16,22,7,1,null);
  z.F('kitchen_furniture',80,8,16,24,8,2,[8,2,1,1]); z.F('kitchen_furniture',64,40,16,24,9,2,[9,2,1,1]);
  D_([96,0,32,48],10,1.1,[10,3,2,1]); D_([0,80,32,32],8.7,2.6,[9,3,1,1]); D_([32,80,32,32],10.1,3.2,[10,4,2,1]);
  z.counter(4,4,4); D_([0,0,16,16],4,3.1,null,{zy:90}); D_([48,0,16,16],7,3.1,null,{zy:90}); D_([16,48,16,16],6.2,3.15,null,{zy:90});
  z.F('carpets',0,160,48,48,4.5,8,null);
  z.F('tables',8,406,48,36,1,7,[1,7,3,1]); z.F('chairs',0,8,16,24,0,7,[0,7,1,1]); z.F('chairs',112,8,16,24,4,7,null);
  D_([0,32,16,16],1.4,5.9,null,{zy:150}); D_([16,0,16,16],2.4,5.8,null,{zy:150});
  z.F('chairs',80,328,32,24,8,6,[8,6,2,1]); z.F('house_plants',64,0,16,32,11,6,[11,6,1,1]); D_([64,80,32,32],10,7.2,[10,8,2,1]);
  D_([128,32,32,32],3,9.6,[4,11,1,1]); D_([160,32,32,32],7,9.6,[7,11,1,1]);
  D_([32,48,16,16],0,9.9,[0,10,1,1]); D_([48,64,16,16],1,10,[1,10,1,1]); D_([0,48,16,16],11,10,[11,10,1,1]);
  npc(z,{name:{ko:'요정 사탕',en:'Elf Candy',es:'Duende Caramelo'}, sheet:'cf_x_elf', face:'cf_x_elf', cf:1, cf32:1, still:1, keeper:'gen', tx:5, ty:3, lines:{ko:[['사탕 먹을래요?','satang meogeullaeyo?','¿Querés un caramelo?']], en:[['Want a candy?','uant a kán-di?','¿Querés un caramelo?']]}});
}, {ch:12});

// ---------------- Zonas temáticas: piezas del atlas ----------------
function sp(z, n, tx, ty, w=1, o={}){ const [sx,sy,sw,sh,nf]=SPR[n]; stamp(z,'cf_t_atlas',[sx,sy,sw,sh],tx*T+Math.round((w*T-sw)/2),(ty+1)*T-sh,o.free?null:[tx,ty,w,1],{...(nf?{anim:{n:nf,fps:o.fps||6}}:{}),...(o.flat?{flat:1}:{}),...(/^(palm|acacia|vtree|m[bnprg]\d)/.test(n)?{sway:1}:{})}); }
// edificio: la puerta (doorPx dentro del dibujo) queda centrada en la casilla dx; by = fila de abajo
function spb(z, n, dx, by, doorPx, depth, door, sign){ const [sx,sy,sw,sh]=SPR[n], x=dx*T+8-doorPx; stamp(z,'cf_t_atlas',[sx,sy,sw,sh],x,by*T-sh,null);
  const a=Math.floor((x+5)/T), b=Math.floor((x+sw-6)/T); rect(z.SOLID,a,by-depth,b-a+1,depth); z.DOOR[dx+','+(by-1)]=door; rect(z.PATH,dx,by,1,1);
  if(sign) (z.labels=z.labels||[]).push({x:x+sw/2, y:by*T-sh+12, s:sign}); }
function tborder(z, list, gaps={}){ const p=()=>list[Math.floor(z.rnd()*list.length)];
  for(let x=0;x<MW;x+=2){ if(!(gaps.n||[]).includes(x)) sp(z,p(),x,0,2); if(!(gaps.s||[]).includes(x)) sp(z,p(),x,MH-1,2); }
  for(let y=1;y<MH-2;y+=2){ if(!(gaps.w||[]).includes(y)) sp(z,p(),0,y+1,2); if(!(gaps.e||[]).includes(y)) sp(z,p(),MW-2,y+1,2); } }
const zfree = (z,x,y) => !z.SOLID[y]?.[x]&&!z.WATER[y]?.[x]&&!z.PATH[y]?.[x]&&!z.DOOR[x+','+y];
function blobs(z, x0, y0, w, h, v, s, lim=-.3){ for(let y=y0;y<y0+h;y++) for(let x=x0;x<x0+w;x++){ const n=Math.sin(x*.9+s)+Math.cos(y*1.1-s)+Math.sin((x+y)*.45+s*2); if(n>lim&&zfree(z,x,y)) z.TALL[y][x]=v; } }
function scatter(z, names, n, o={free:1}){ let k=0, g=0; while(k<n&&g++<400){ const x=2+Math.floor(z.rnd()*(MW-4)), y=2+Math.floor(z.rnd()*(MH-4)); if(!zfree(z,x,y)||z.TALL[y][x]||z.used?.[x+','+y]) continue; (z.used=z.used||{})[x+','+y]=1; sp(z,names[k%names.length],x,y,1,o); k++; } }
const drown = z => { for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.WATER[y][x]){ z.TALL[y][x]=0; z.SOLID[y][x]=z.DOCK[y][x]?0:1; } };
const zl = (ko,en) => ({ko,en});

// ---------------- Desierto (al este de la playa) ----------------
(() => {
  const z = makeZone('desert', {name:{ko:'황금 사막', en:'Golden Desert', es:'Desierto Dorado'}, ground:'sand', music:'forest', seed:211, theme:'desert', dry:1, links:{w:'beach', e:'volcano'}, tint:'rgba(255,190,90,.05)'});
  tborder(z,['palm','cac2','palm2','cac4','drock','acacia'],{w:[5,7],e:[11,13]});
  spb(z,'temple',15,8,55,4,{type:'enter',to:'in_temple'},zl(['피라미드','piramideu','Pirámide: el acertijo del faraón.'],['Pyramid','pí-ra-mid','Pirámide: el acertijo del faraón.']));
  sp(z,'obel',10,8); sp(z,'obel',20,8); sp(z,'obels',13,9); sp(z,'obels',17,9);
  spb(z,'dh2',5,16,13,4,{type:'enter',to:'in_desert'},zl(['사막 가게','samak gage','Tienda del desierto'],['Desert shop','dé-sert shop','Tienda del desierto']));
  spb(z,'dh1',12,20,12,3,{type:'knock'}); spb(z,'dh3',24,7,29,3,{type:'knock'});
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(((x-22.5)/4.4)**2+((y-16)/2.7)**2<1) z.WATER[y][x]=1;
  [[17,15],[28,15],[18,19],[27,19],[21,12]].forEach(([a,b],i)=>sp(z,i%2?'palm2':'palm',a,b)); sp(z,'acacia',28,20,2);
  sp(z,'rug1',10,11,3,{flat:1,free:1}); sp(z,'rug2',10,13,3,{flat:1,free:1}); sp(z,'pot0',13,11); sp(z,'pot1',13,12); sp(z,'pot2',9,12); sp(z,'fire',8,18);
  sp(z,'bones',27,10,3,{free:1}); sp(z,'skull',3,10); sp(z,'skull2',18,21,1,{free:1}); sp(z,'dead',2,13); sp(z,'dead',29,9);
  blobs(z,2,2,8,3,2,1); blobs(z,2,18,7,4,2,2); blobs(z,14,18,4,4,2,3,-.6); blobs(z,22,9,6,3,2,4);
  scatter(z,['cac0','cac1','cac3','drock2','cac4','cac2'],9,{}); scatter(z,['succ','succ2','succ3'],7);
  chest(z,'d1',2,21); chest(z,'d2',29,3);
  npc(z,{name:{ko:'상인 자말',en:'Trader Jamal',es:'Mercader Jamal'}, sheet:'cf_n_desert2', face:'cf_n_desert2', cf:1, fs:32, still:1, vend:'sand', tx:11, ty:12, lines:zl([['낙타 타 봤어요?','nakta ta bwasseoyo?','¿Anduviste en camello?'],['물은 보물이에요.','mureun bomurieyo.','El agua es un tesoro.']],[['Have you ridden a camel?','jav iú rí-den a ká-mel?','¿Anduviste en camello?'],['Water is a treasure.','uó-ter is a tré-sher.','El agua es un tesoro.']])});
  npc(z,{name:{ko:'라일라',en:'Layla',es:'Layla'}, sheet:'cf_n_desert1', face:'cf_n_desert1', cf:1, fs:32, tx:16, ty:12, lines:zl([['사막은 더워요!','samageun deowoyo!','¡El desierto es caluroso!'],['피라미드에 왕이 있어요.','piramideue wangi isseoyo.','En la pirámide hay un rey.']],[['The desert is hot!','de dé-sert is jot!','¡El desierto es caluroso!'],['There is a king in the pyramid.','der is a king in de pí-ra-mid.','En la pirámide hay un rey.']])});
  ani(z,'camel',7,10); ani(z,'camel',14,12);
  drown(z); ZONES.desert = z;
})();

// ---------------- Volcán (al este del desierto) ----------------
(() => {
  const z = makeZone('volcano', {name:{ko:'불꽃 화산', en:'Flame Volcano', es:'Volcán de Fuego'}, ground:'light', music:'dungeon', seed:223, theme:'volcano', dry:1, links:{w:'desert'}, tint:'rgba(255,70,20,.07)'});
  tborder(z,['vr4','vr8','vr6','vtree1','vr4','vr9'],{w:[11,13]});
  rect(z.PATH,0,11,14,2); rect(z.PATH,12,9,6,4); rect(z.PATH,16,11,14,2);
  spb(z,'vtower',15,9,39,4,{type:'enter',to:'in_volcano'},zl(['불의 탑','burui tap','Torre del Fuego: el desafío.'],['Fire Tower','fái-er táu-er','Torre del Fuego: el desafío.']));
  for(let y=0;y<MH;y++){ const x=21+Math.round(Math.sin(y/3)*1.4); rect(z.WATER,x,y,3,1); if(y===11||y===12) rect(z.DOCK,x,y,3,1); }
  for(let x=19;x<27;x++) for(const y of [11,12]) if(z.WATER[y][x]) z.PATH[y][x]=0;
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(((x-7)/3.8)**2+((y-18)/2.4)**2<1) z.WATER[y][x]=1;
  [[4,5],[9,3],[27,5],[12,19],[28,18],[3,15]].forEach(([a,b],i)=>sp(z,i%2?'vtree1':'vtree2',a,b)); sp(z,'vr5',16,16,2); sp(z,'vr7',11,15); sp(z,'vr9',25,8,2); sp(z,'vr8',6,8,2);
  blobs(z,2,2,8,7,7,1,.1); blobs(z,12,14,7,7,7,2); blobs(z,25,13,5,8,7,3); blobs(z,25,2,5,6,7,5);
  scatter(z,['vr0','vr1','vr2','vr3'],9,{}); scatter(z,['vpl0','vpl1','vpl2','vpl3','vpl4','vpl5'],14);
  chest(z,'o1',29,3); chest(z,'o2',2,21);
  npc(z,{name:{ko:'광부 용이',en:'Miner Yongi',es:'Minero Yongi'}, sheet:'cf_n_mike', face:'cf_n_mike', cf:1, tx:9, ty:11, lines:zl([['조심하세요! 용암이에요!','josimhaseyo! yongamieyo!','¡Cuidado! ¡Es lava!'],['화산은 아주 뜨거워요.','hwasaneun aju tteugeowoyo.','El volcán está muy caliente.']],[['Be careful! It is lava!','bi kér-ful! it is lá-va!','¡Cuidado! ¡Es lava!'],['The volcano is very hot.','de vol-kéi-nou is vé-ri jot.','El volcán está muy caliente.']])});
  drown(z); ZONES.volcano = z;
})();

// ---------------- Bosque de hongos (al sur del mercado) ----------------
(() => {
  const z = makeZone('shroom', {name:{ko:'버섯 나라', en:'Mushroom Land', es:'País de los Hongos'}, ground:'light', music:'forest', seed:237, theme:'shroom', dry:1, links:{n:'market', w:'haunt'}, tint:'rgba(120,80,255,.05)'});
  tborder(z,['mp0','mb0','mr0','mn0','mp1','mb2','mr2','mg0'],{n:[14],w:[9,11]}); rect(z.PATH,0,10,11,2);
  rect(z.PATH,14,0,2,9); rect(z.PATH,10,8,11,4); rect(z.PATH,7,8,4,2); rect(z.PATH,14,12,2,8); rect(z.PATH,20,9,6,2); rect(z.PATH,10,18,6,2);
  spb(z,'sh1',7,8,29,3,{type:'enter',to:'in_shroom'},zl(['버섯 가게','beoseot gage','Tienda hongo'],['Mushroom shop','másh-rum shop','Tienda hongo']));
  spb(z,'sh2',20,8,21,2,{type:'knock'}); spb(z,'sh3',25,9,20,2,{type:'knock'}); spb(z,'sh2',10,18,21,2,{type:'knock'});
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(((x-23)/4.6)**2+((y-16.5)/3)**2<1) z.WATER[y][x]=1;
  [['mp2',4,12],['mb2',12,5],['mr0',18,5],['mn2',28,12],['mb0',18,19],['mp3',4,5],['mr2',27,5],['mg1',12,14],['mg2',29,19],['mn0',7,16],['mb1',17,13],['mr3',10,13]].forEach(([n,a,b])=>sp(z,n,a,b));
  blobs(z,2,13,7,8,1,1,-.1); blobs(z,2,2,3,4,1,2,-1); blobs(z,16,20,12,2,1,3,-1.2); blobs(z,20,3,9,3,1,4,-.4); blobs(z,17,14,2,4,1,2,-2);
  scatter(z,['mbs','mrs','mps','mns','mrt','mbt','mpt','srock2'],16); scatter(z,['srock'],3,{});
  chest(z,'h1',29,3); chest(z,'h2',2,20);
  npc(z,{name:{ko:'버섯 할아버지',en:'Grandpa Shroom',es:'Abuelo Hongo'}, sheet:'cf_t_atlas', face:'cf_t_atlas', spr:'bigs', still:1, sage:'shroom', tx:16, ty:9, lines:zl([['음… 안녕, 꼬마야.','eum… annyeong, kkomaya.','Mmm… hola, pequeña.'],['숲의 비밀을 알아?','supui bimireul ara?','¿Conocés el secreto del bosque?']],[['Mmm… hello, little one.','mmm… je-lóu, lí-tel uan.','Mmm… hola, pequeña.'],['Do you know the secret of the forest?','du iú nóu de sí-kret of de fó-rest?','¿Conocés el secreto del bosque?']])});
  npc(z,{name:{ko:'꼬마 버섯',en:'Little Shroom',es:'Honguito Dormilón'}, sheet:'cf_t_atlas', face:'cf_t_atlas', spr:'smas', still:1, tx:12, ty:9, lines:zl([['졸려요…','jollyeoyo…','Tengo sueño…'],['좋은 꿈 꿔요!','joeun kkum kkwoyo!','¡Que sueñes lindo!']],[["I'm sleepy…",'aim slí-pi…','Tengo sueño…'],['Sweet dreams!','suit drims!','¡Que sueñes lindo!']])});
  ani(z,'snail',18,11); ani(z,'snail',9,11);
  drown(z); ZONES.shroom = z;
})();

// ---------------- Campamento (al norte del mercado) ----------------
(() => {
  const z = makeZone('camp', {name:{ko:'용사 캠프', en:"Heroes' Camp", es:'Campamento de Héroes'}, ground:'light', music:'village', seed:251, theme:'camp', links:{s:'market'}});
  border(z, ['treePine','treePine','treeRound'], {s:[14]});
  rect(z.PATH,14,13,2,11); rect(z.PATH,9,8,13,7); rect(z.PATH,11,7,9,1); rect(z.PATH,11,15,9,1);
  spb(z,'tent1',15,7,36,3,{type:'enter',to:'in_camp'},zl(['캠프 상점','kaempeu sangjeom','Carpa tienda'],['Camp shop','kamp shop','Carpa tienda']));
  sp(z,'tent3',7,7,4); sp(z,'tent0',20,7,4); sp(z,'stent2',6,12,2); sp(z,'stent0',23,12,2);
  sp(z,'potfire',15,11); sp(z,'lbench',13,11); sp(z,'lbench',17,11);
  sp(z,'ltower',10,18,3); sp(z,'ltower2',17,18,3);
  for(const x of [2,4,6,8]) sp(z,'pal',x,18,2); for(const x of [20,22,24,26,28]) sp(z,'pal',x,18,2);
  sp(z,'ban1',13,7); sp(z,'ban2',18,7); sp(z,'flag1',13,18); sp(z,'flag1',16,18);
  sp(z,'target',25,8); sp(z,'target',27,8); sp(z,'dum1',25,14); sp(z,'dum2',27,14); sp(z,'ws0',10,15); sp(z,'ws2',19,15); sp(z,'ws1',12,15);
  sp(z,'catap',4,10,2); sp(z,'cannon',4,15,2); sp(z,'spike',11,21,2); sp(z,'spike',18,21,2); sp(z,'wsp',5,21,2); sp(z,'wsp',25,21,2);
  blobs(z,2,2,10,3,1,1); blobs(z,20,2,10,3,3,2); blobs(z,2,19,9,3,1,3,-.6); blobs(z,20,19,9,3,3,4,-.6);
  chest(z,'c1',2,14); chest(z,'c2',29,10);
  npc(z,{name:{ko:'대장 한',en:'Captain Han',es:'Capitán Han'}, sheet:'cf_n_templar', face:'cf_n_templar', cf:1, fs:48, still:1, sage:'camp', tx:15, ty:9, lines:zl([['용사여, 어서 와요!','yongsayeo, eoseo wayo!','¡Bienvenida, heroína!'],['훈련을 시작해요!','hullyeoneul sijakaeyo!','¡Empecemos el entrenamiento!']],[['Welcome, hero!','uél-kam, jí-rou!','¡Bienvenida, heroína!'],["Let's start the training!",'lets start de tréi-ning!','¡Empecemos el entrenamiento!']])});
  npc(z,{name:{ko:'궁수 솔',en:'Archer Sol',es:'Arquera Sol'}, sheet:'cf_n_archer', face:'cf_n_archer', cf:1, fs:48, tx:20, ty:10, lines:zl([['화살을 쏴 봐요!','hwasareul sswa bwayo!','¡Probá tirar una flecha!'],['과녁을 맞혀요.','gwanyeogeul machyeoyo.','Le doy al blanco.']],[['Try shooting an arrow!','trai shú-ting an á-rou!','¡Probá tirar una flecha!'],['I hit the target.','ai jit de tár-guet.','Le doy al blanco.']])});
  npc(z,{name:{ko:'기사 준',en:'Knight Jun',es:'Caballero Jun'}, sheet:'cf_n_sword', face:'cf_n_sword', cf:1, fs:48, tx:11, ty:12, lines:zl([['우리는 마을을 지켜요.','urineun maeureul jikyeoyo.','Protegemos el pueblo.'],['함께 이겨요!','hamkke igyeoyo!','¡Ganemos juntos!']],[['We protect the village.','uí pro-tékt de ví-llach.','Protegemos el pueblo.'],["Let's win together!",'lets uin tu-gué-der!','¡Ganemos juntos!']])});
  sprinkle(z,'light',FLOWERS,.05,.08,ROCKS,0);
  ZONES.camp = z;
})();

// ---------------- Bosque Embrujado (al oeste del País de los Hongos) ----------------
(() => {
  const z = makeZone('haunt', {name:{ko:'유령 숲', en:'Haunted Forest', es:'Bosque Embrujado'}, ground:'light', music:'cave', fx:'fireflies', seed:313, theme:'haunt', links:{e:'shroom'}, tint:'rgba(30,8,60,.2)'});
  tborder(z,['ht00','ht01','ht10','ht02','ht11','dead'],{e:[9,11]});
  rect(z.PATH,8,10,24,2); rect(z.PATH,10,8,12,6); rect(z.PATH,14,14,2,7); rect(z.PATH,6,17,9,2); rect(z.PATH,15,19,9,2);
  spb(z,'whut',9,8,19,3,{type:'enter',to:'in_witch'},zl(['마녀의 집','manyeoui jip','Casa de la bruja'],["Witch's house",'uí-ches jáus','Casa de la bruja']));
  stamp(z,'cf_h_church',[336,0,112,126],22*T+8-56,8*T-126,null); rect(z.SOLID,20,4,5,4); z.DOOR['22,7']={type:'enter',to:'in_library'}; rect(z.PATH,21,8,3,2);
  z.labels.push({x:22*T+8,y:26,s:zl(['잃어버린 도서관','ireobeorin doseogwan','Biblioteca Perdida'],['Lost Library','lost lái-bre-ri','Biblioteca Perdida'])});
  sp(z,'caul',16,10,1,{fps:9});
  [['scw1',6,12],['scw2',26,14],['scw4',11,20]].forEach(([n,a,b])=>sp(z,n,a,b));
  for(const [n,a,b] of [['pk1',8,13],['pk2',13,8],['pk3',19,8],['pk4',24,9],['pk0',12,16],['pk2',17,17],['pk1',25,17],['pk3',27,17],['pk4',26,19],['pk0',28,18],['pkc',18,13],['pk1',4,9],['pk3',18,21]]) sp(z,n,a,b);
  for(const [n,a,b] of [['cof1',4,15],['cof0',6,15],['cof2',8,15],['cof1',4,20],['cof0',8,20],['crx0',5,14],['crx1',10,15],['crx2',3,18],['crx3',9,20]]) sp(z,n,a,b);
  for(const [n,a,b] of [['ht20',18,15],['ht00',26,11],['ht10',22,17],['ht01',11,5],['dead',27,7],['ht21',3,6],['ht11',15,5]]) sp(z,n,a,b,2);
  blobs(z,2,2,6,6,1,1,-1); blobs(z,17,13,12,3,1,2,-1); blobs(z,16,14,13,8,1,4,-.4); blobs(z,2,12,5,9,1,3,-.4);
  chest(z,'w1',28,3); chest(z,'w2',3,21);
  npc(z,{name:{ko:'마녀 모라',en:'Mora the Witch',es:'Bruja Mora'}, sheet:'cf_n_witch', face:'cf_n_witch', cf:1, fs:32, still:1, story:'witch', tx:15, ty:10, lines:zl([['히히! 안녕!','hihi! annyeong!','¡Ji, ji! ¡Hola!']],[['Hee hee! Hello!','ji ji! je-lóu!','¡Ji, ji! ¡Hola!']])});
  npc(z,{name:{ko:'???',en:'???',es:'???'}, sheet:'cf_n_boy0', face:'cf_n_boy0', cf:1, still:1, story:'boy4', when:S=>FL(S,'brew')&&!(FL(S,'boy4')&&FL(S,'olv')), tx:20, ty:10, lines:zl([],[])});
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.PATH[y][x]){ z.TALL[y][x]=0; z.DECO[y][x]=null; }
  ZONES.haunt = z;
})();
interior('in_witch', {ko:'마녀의 집', en:"Witch's house", es:'Casa de la bruja'}, {to:'haunt', tx:9, ty:8}, z => { z.fl=[96,0];
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null); z.F('bookshelves',16,0,32,32,0,2,[0,2,2,1]); z.F('fireplaces',0,0,32,48,10,2,[10,2,2,1]);
  z.counter(3,4,6); sp(z,'caul',1,4,1,{fps:9}); sp(z,'caul',10,5,1,{fps:7}); sp(z,'pk2',0,6); sp(z,'pk1',11,7); sp(z,'mps',0,7); sp(z,'mbs',9,7); z.F('carpets',0,240,48,48,4.5,7,null);
  npc(z,{name:{ko:'고양이 점원',en:'Skeleton clerk',es:'Esqueleto vendedor'}, sheet:'m_skeleton2', face:'m_skeleton2', mon:'skeleton2', still:1, keeper:'gen', tx:5, ty:3, lines:zl([['뼈가 시려요…','ppyeoga siryeoyo…','Me duelen los huesos…']],[['My bones are cold…','mai bóuns ar kould…','Tengo frío en los huesos…']])}); });
interior('in_library', {ko:'잃어버린 도서관', en:'Lost Library', es:'Biblioteca Perdida'}, {to:'haunt', tx:22, ty:8}, z => { z.fl=[32,0];
  z.F('windows',0,7,16,22,4,1,null); z.F('windows',0,7,16,22,7,1,null);
  for(const x of [0,2,8,10]) z.F('bookshelves',16,0,32,32,x,2,[x,2,2,1]);
  for(const y of [5,8]) for(const x of [0,2,8,10]) z.F('bookshelves',x%4?64:16,0,32,32,x,y,[x,y,2,1]);
  z.F('carpets',0,400,48,48,4.5,7,null); z.F('carpets',0,400,48,48,4.5,10,null); sp(z,'fire',4,3); sp(z,'fire',7,3); z.F('house_plants',64,0,16,32,0,10,[0,10,1,1]); z.F('house_plants',64,0,16,32,11,10,[11,10,1,1]);
  npc(z,{name:{ko:'???',en:'???',es:'???'}, sheet:'cf_n_boy0', face:'cf_n_boy0', cf:1, still:1, story:'boy5', when:S=>FL(S,'olv')&&FL(S,'boy4')&&!FL(S,'name'), tx:5, ty:4, lines:zl([],[])});
  npc(z,{name:{ko:'하루',en:'Hope',es:'Haru'}, sheet:'cf_n_boy1', face:'cf_n_boy1', cf:1, still:1, story:'haru', when:S=>FL(S,'name'), tx:5, ty:4, lines:zl([],[])});
}, {ch:11});
// el chico sin nombre va apareciendo
for(const [zid,x,y,k,when] of [['village',18,12,'boy1',S=>PG(S,'village')&&!FL(S,'boy1')],['forest',18,8,'boy2',S=>S.medals.includes('g2')&&!FL(S,'boy2')],['volcano',17,10,'boy3',S=>!!S.seals?.desert&&!FL(S,'boy3')]])
  npc(ZONES[zid],{name:{ko:'???',en:'???',es:'???'}, sheet:'cf_n_boy0', face:'cf_n_boy0', cf:1, still:1, story:k, when, tx:x, ty:y, lines:{ko:[],en:[]}});
npc(ZONES.village,{name:{ko:'하루',en:'Hope',es:'Haru'}, sheet:'cf_n_boy1', face:'cf_n_boy1', cf:1, still:1, story:'haru', when:S=>FL(S,'name'), tx:18, ty:12, lines:{ko:[],en:[]}});
interior('in_desert', {ko:'사막 가게', en:'Desert shop', es:'Tienda del desierto'}, {to:'desert', tx:5, ty:16}, z => { z.look='sand';
  z.counter(3,4,6); sp(z,'rug2',4,7,4,{flat:1,free:1}); sp(z,'pot0',1,2); sp(z,'pot1',2,2); sp(z,'pot3',9,2); sp(z,'cac4',11,3); sp(z,'pot2',10,2); sp(z,'succ2',0,6); sp(z,'succ3',11,6);
  npc(z,{name:{ko:'가게 주인 누르',en:'Nur',es:'Nur'}, sheet:'cf_n_desert3', face:'cf_n_desert3', cf:1, fs:32, still:1, keeper:'gen', tx:5, ty:3, lines:zl([['시원한 물 있어요!','siwonhan mul isseoyo!','¡Tengo agua fresca!']],[['I have cool water!','ai jav kul uó-ter!','¡Tengo agua fresca!']])}); });
interior('in_temple', {ko:'피라미드', en:'Pyramid', es:'Pirámide'}, {to:'desert', tx:15, ty:8}, z => { z.look='sand';
  sp(z,'rug1',4,6,4,{flat:1,free:1}); for(const x of [2,9]){ sp(z,'obel',x,3); sp(z,'fire',x,6); } sp(z,'pot1',0,2); sp(z,'pot2',11,2);
  npc(z,{name:{ko:'파라오',en:'Pharaoh',es:'Faraón'}, sheet:'cf_n_pharaoh', face:'cf_n_pharaoh', cf:1, fs:32, still:1, sage:'desert', tx:5, ty:3, lines:zl([['누가 내 잠을 깨웠느냐?','nuga nae jameul kkaewonneunya?','¿Quién me despertó?'],['내 수수께끼를 풀어 봐!','nae susukkekkireul pureo bwa!','¡Resolvé mi acertijo!']],[['Who woke me up?','ju uóuk mi ap?','¿Quién me despertó?'],['Solve my riddle!','solv mai rí-del!','¡Resolvé mi acertijo!']])}); });
interior('in_volcano', {ko:'불의 탑', en:'Fire Tower', es:'Torre del Fuego'}, {to:'volcano', tx:15, ty:9}, z => { z.look='rock';
  for(const x of [1,10]){ sp(z,'vr5',x,3,1); sp(z,'fire',x,6); } sp(z,'vpl1',3,2); sp(z,'vpl3',8,2); sp(z,'vpl5',0,6); sp(z,'vpl0',11,7);
  npc(z,{name:{ko:'불의 마법사',en:'Fire Mage',es:'Mago del Fuego'}, sheet:'m_devilmage', face:'m_devilmage', mon:'devilmage', still:1, sage:'volcano', tx:5, ty:3, lines:zl([['여기까지 왔구나!','yeogikkaji watguna!','¡Llegaste hasta acá!'],['불의 말을 배워라!','burui mareul baewora!','¡Aprendé las palabras del fuego!']],[['You made it here!','iú méid it jir!','¡Llegaste hasta acá!'],['Learn the words of fire!','lern de uérds of fái-er!','¡Aprendé las palabras del fuego!']])}); });
interior('in_shroom', {ko:'버섯 가게', en:'Mushroom shop', es:'Tienda hongo'}, {to:'shroom', tx:7, ty:8}, z => {
  z.F('windows',0,7,16,22,3,1,null); z.F('windows',0,7,16,22,8,1,null); z.F('bookshelves',16,0,32,32,10,2,[10,2,2,1]); z.F('carpets',0,80,48,48,4,7,null);
  z.counter(3,4,6); sp(z,'mr1',0,3); sp(z,'mb3',1,6); sp(z,'mp3',11,6); sp(z,'mrs',9,6); sp(z,'mg1',0,7);
  npc(z,{name:{ko:'버섯 요정',en:'Shroom Fairy',es:'Hada Hongo'}, sheet:'m_shroomgold', face:'m_shroomgold', mon:'shroomgold', still:1, keeper:'gen', tx:5, ty:3, lines:zl([['마법 물건이 많아요!','mabeop mulgeoni manayo!','¡Tengo muchas cosas mágicas!']],[['I have many magic things!','ai jav mé-ni má-yik zings!','¡Tengo muchas cosas mágicas!']])}); });
interior('in_camp', {ko:'캠프 상점', en:'Camp shop', es:'Carpa tienda'}, {to:'camp', tx:15, ty:7}, z => { z.look='tent';
  z.counter(3,4,6); sp(z,'ws0',1,3); sp(z,'ws2',10,3); sp(z,'ws1',1,6); sp(z,'dum1',11,6); sp(z,'rug1',4,7,4,{flat:1,free:1});
  npc(z,{name:{ko:'보급병 태',en:'Quartermaster Tae',es:'Intendente Tae'}, sheet:'cf_n_bruno', face:'cf_n_bruno', cf:1, still:1, keeper:'gen', tx:5, ty:3, lines:zl([['준비됐어요?','junbidwaesseoyo?','¿Estás lista?']],[['Are you ready?','ar iú ré-di?','¿Estás lista?']])}); });

// ---------- páginas doradas: la casilla libre más cercana al lugar pensado ----------
const PSTART={village:[15,12],forest:[16,12],lake:[5,11],beach:[15,6],market:[28,11],snow:[28,11],desert:[2,7],volcano:[2,11],shroom:[14,3],camp:[14,20],haunt:[28,10]};
for(const p of PAGES){ const z=ZONES[p.z], st=PSTART[p.z], seen=new Set([st+'']), q=[st]; let best=null, bd=1e9; const ok=(x,y)=>x>1&&y>1&&x<MW-2&&y<MH-2&&!z.SOLID[y][x]&&(!z.WATER[y][x]||z.DOCK[y][x]);
  while(q.length){ const [x,y]=q.shift(), dd=Math.hypot(x-p.at[0],y-p.at[1]); if(dd<bd&&!z.npcs.some(n=>n.tx===x&&n.ty===y)&&!z.DOOR[x+','+(y-1)]){ bd=dd; best=[x,y]; } for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) if(!seen.has(a+','+b)&&(ok(a,b)||(a+','+b)===st+'')){ seen.add(a+','+b); q.push([a,b]); } }
  z.page=best; }
