/* Pokoreano 2.0 — contenido del juego en los dos idiomas que se pueden estudiar.
   Cada frase es {ko:[texto, romanización, español], en:[texto, pronunciación, español]}.
   El español es la lengua de la interfaz; el idioma elegido es el que se aprende. */

let LG = 'ko';
const LANGS = {
  ko: {name:'한국어', es:'Coreano', tts:'ko-KR'},
  en: {name:'English', es:'Inglés', tts:'en-US'}
};
const tx = p => p[LG] || p.ko;            // frase del idioma activo → [texto, pronunciación, español]
const WD = () => LG === 'en' ? WORDS_EN : WORDS_KO;
const nm = o => LG === 'en' ? o.en : o.ko; // nombre de algo en el idioma activo
const pr = o => LG === 'en' ? o.enp : o.rom;

// Etiquetas del juego en el idioma que se estudia (inmersión)
const UIW = {
  guardians:{ko:'수호신', en:'Guardians'}, fish:{ko:'물고기', en:'Fish'}, bag:{ko:'가방', en:'Bag'},
  quest:{ko:'미션', en:'Quest'}, words:{ko:'단어', en:'Words'}, cards:{ko:'카드', en:'Cards'},
  settings:{ko:'설정', en:'Settings'}, shop:{ko:'상점', en:'Shop'}, board:{ko:'게시판', en:'Board'},
  level:{ko:'레벨', en:'Level'}, trophies:{ko:'업적', en:'Trophies'}, map:{ko:'지도', en:'Map'}, tcard:{ko:'트레이너 카드', en:'Trainer card'}, write:{ko:'쓰기', en:'Spelling'}, bag:{ko:'가방', en:'Bag'}
};
const uw = k => UIW[k][LG];

// ---------- Guardianes ----------
const MON = [
  {id:'slime',     ko:'물방울',   rom:'mulbangul',   en:'Droplet',     enp:'droplet',    es:'Gotita',          zone:'village', w:6},
  {id:'mushroom',  ko:'버섯이',   rom:'beoseosi',    en:'Shroomy',     enp:'shrumi',     es:'Hongui',          zone:'village', w:5},
  {id:'mouse',     ko:'생쥐',     rom:'saengjwi',    en:'Mouse',       enp:'maus',       es:'Ratoncito',       zone:'village', w:5},
  {id:'butterfly', ko:'나비',     rom:'nabi',        en:'Butterfly',   enp:'bá-ter-flai',es:'Mariposa',        zone:'village', w:4},
  {id:'larva',     ko:'애벌레',   rom:'aebeolle',    en:'Caterpillar', enp:'ká-ter-pi-ler',es:'Oruga',         zone:'village', w:4},
  {id:'racoon',    ko:'너구리',   rom:'neoguri',     en:'Raccoon',     enp:'ra-kún',     es:'Mapache',         zone:'village', w:2},
  {id:'owl',       ko:'부엉이',   rom:'bueongi',     en:'Owl',         enp:'aul',        es:'Búho',            zone:'forest',  w:5},
  {id:'bamboo',    ko:'대나무',   rom:'daenamu',     en:'Bamboo',      enp:'bam-bú',     es:'Bambú',           zone:'forest',  w:5},
  {id:'snake',     ko:'뱀',       rom:'baem',        en:'Snake',       enp:'sneik',      es:'Serpiente',       zone:'forest',  w:4},
  {id:'mole',      ko:'두더지',   rom:'dudeoji',     en:'Mole',        enp:'moul',       es:'Topo',            zone:'forest',  w:4},
  {id:'panda',     ko:'판다',     rom:'panda',       en:'Panda',       enp:'pán-da',     es:'Panda',           zone:'forest',  w:2},
  {id:'lanternred',ko:'초롱이',   rom:'chorongi',    en:'Lantern',     enp:'lán-tern',   es:'Farolito',        zone:'forest',  w:2},
  {id:'spirit',    ko:'유령',     rom:'yuryeong',    en:'Ghost',       enp:'goust',      es:'Fantasma',        zone:'forest',  w:1, night:1},
  {id:'flam',      ko:'도깨비불', rom:'dokkaebibul', en:'Wisp',        enp:'uisp',       es:'Fuego duende',    zone:'forest',  w:1, night:1},
  {id:'axolot',    ko:'도롱뇽',   rom:'dorongnyong', en:'Salamander',  enp:'sá-la-man-der',es:'Salamandra',    zone:'lake',    w:5},
  {id:'fish',      ko:'물고기',   rom:'mulgogi',     en:'Fishy',       enp:'físhi',      es:'Pez',             zone:'lake',    w:5},
  {id:'mollusc',   ko:'달팽이',   rom:'dalpaengi',   en:'Snail',       enp:'sneil',      es:'Caracol',         zone:'lake',    w:4},
  {id:'lizard',    ko:'도마뱀',   rom:'domabaem',    en:'Lizard',      enp:'lí-zerd',    es:'Lagartija',       zone:'lake',    w:4},
  {id:'octopus',   ko:'문어',     rom:'muneo',       en:'Octopus',     enp:'ók-to-pus',  es:'Pulpo',           zone:'lake',    w:3},
  {id:'kappagreen',ko:'물도깨비', rom:'muldokkaebi', en:'Kappa',       enp:'ká-pa',      es:'Duende del agua', zone:'lake',    w:2},
  {id:'skull',     ko:'해골',     rom:'haegol',      en:'Skull',       enp:'skal',       es:'Calavera',        zone:'lake',    w:1, night:1},
  {id:'cyclope',   ko:'외눈이',   rom:'oenuni',      en:'Cyclops',     enp:'sái-klops',  es:'Cíclope',         zone:'lake',    w:1},
  {id:'bluebat',   ko:'박쥐',     rom:'bakjwi',      en:'Bat',         enp:'bat',        es:'Murciélago',      zone:'cave',    w:6},
  {id:'spiderred', ko:'거미',     rom:'geomi',       en:'Spider',      enp:'spái-der',   es:'Araña',           zone:'cave',    w:5},
  {id:'eye',       ko:'눈알이',   rom:'nunari',      en:'Eyeball',     enp:'ái-bol',     es:'Ojito',           zone:'cave',    w:4},
  {id:'beast',     ko:'괴물',     rom:'goemul',      en:'Beast',       enp:'bist',       es:'Bestia',          zone:'cave',    w:2},
  {id:'dragon',    ko:'용',       rom:'yong',        en:'Dragon',      enp:'drá-gon',    es:'Dragón',          zone:'cave',    w:1},
  // ---- guardianes de las zonas nuevas
  {id:'snowman', ko:'눈사람', rom:'nunsaram', en:'Snowman', enp:'snóu-man', es:'Muñeco de nieve', zone:'snow', w:5},
  {id:'reindeer', ko:'순록', rom:'sullok', en:'Reindeer', enp:'réin-dir', es:'Reno', zone:'snow', w:2},
  {id:'scarab', ko:'풍뎅이', rom:'pungdengi', en:'Beetle', enp:'bí-tel', es:'Escarabajo', zone:'desert', w:5},
  {id:'camel', ko:'낙타', rom:'nakta', en:'Camel', enp:'ká-mel', es:'Camello', zone:'desert', w:4},
  {id:'vulture', ko:'독수리', rom:'doksuri', en:'Vulture', enp:'vól-cher', es:'Buitre', zone:'desert', w:3},
  {id:'mummy', ko:'미라', rom:'mira', en:'Mummy', enp:'má-mi', es:'Momia', zone:'desert', w:2, night:1},
  {id:'devil', ko:'꼬마 악마', rom:'kkoma angma', en:'Little devil', enp:'lí-tel dé-vil', es:'Diablito', zone:'volcano', w:5},
  {id:'skullfly', ko:'해골 불', rom:'haegol bul', en:'Flying skull', enp:'flái-ing skal', es:'Calavera voladora', zone:'volcano', w:4},
  {id:'devilmage', ko:'불 마법사', rom:'bul mabeopsa', en:'Fire mage', enp:'fái-er méich', es:'Mago de fuego', zone:'volcano', w:2},
  {id:'shroomblue', ko:'파란 버섯', rom:'paran beoseot', en:'Blue shroom', enp:'blu shrum', es:'Hongo azul', zone:'shroom', w:5},
  {id:'snailblue', ko:'달팽이', rom:'dalpaengi', en:'Snail', enp:'sneil', es:'Caracol', zone:'shroom', w:4},
  {id:'shroomgold', ko:'황금 버섯', rom:'hwanggeum beoseot', en:'Golden shroom', enp:'góul-den shrum', es:'Hongo dorado', zone:'shroom', w:2},
  {id:'goblin', ko:'고블린', rom:'gobeullin', en:'Goblin', enp:'gó-blin', es:'Duende verde', zone:'camp', w:5},
  {id:'orc', ko:'오크', rom:'okeu', en:'Orc', enp:'ork', es:'Orco', zone:'camp', w:2}
];
const RARE = w => w >= 5 ? 'común' : w >= 3 ? 'normal' : w >= 2 ? 'raro' : 'legendario';

// ---------- Gimnasios ----------
const GYMS = {
  g1: {boss:'racoon', frames:6, size:60, hp:5, es:'Gimnasio 1', medalEs:'Medalla 1',
    ko:{name:'한글 체육관', leader:'너구리 대장', leaderEs:'Capitán Mapache', medal:'한글 배지', pool:()=>WORDS_KO.hangul, mode:'rom',
        hello:['어서 와! 한글을 읽을 수 있어?','eoseo wa! hangeureul ilgeul su isseo?','¡Bienvenida! ¿Sabés leer hangul?'],
        win:['훌륭해! 배지를 줄게.','hullyunghae! baejireul julge.','¡Excelente! Te doy la medalla.']},
    en:{name:'Sounds Gym', leader:'Captain Raccoon', leaderEs:'Capitán Mapache', medal:'Sound Badge', pool:()=>WORDS_EN.hangul, mode:'es',
        hello:['Welcome! Can you hear the sounds?','uélcom! kan iú jir de sáunds?','¡Bienvenida! ¿Sabés reconocer los sonidos?'],
        win:['Excellent! Here is your badge.','ék-se-lent! jir is iór bach.','¡Excelente! Acá tenés tu medalla.']}},
  g2: {boss:'tengu', frames:6, size:82, hp:5, es:'Gimnasio 2', medalEs:'Medalla 2',
    ko:{name:'숫자 사원', leader:'텐구 스승', leaderEs:'Maestro Tengu', medal:'숫자 배지', pool:()=>WORDS_KO.numbers, mode:'es',
        hello:['숫자를 세어 봐!','sutjareul sei bwa!','¡A ver cómo contás!'],
        win:['대단해! 너는 숫자 박사야.','daedanhae! neoneun sutja baksaya.','¡Impresionante! Sos doctora en números.']},
    en:{name:'Number Temple', leader:'Master Tengu', leaderEs:'Maestro Tengu', medal:'Number Badge', pool:()=>WORDS_EN.numbers, mode:'es',
        hello:['Let me see you count!','let mi si iú káunt!','¡A ver cómo contás!'],
        win:['Amazing! You are a number master.','a-méi-sing! iú ar a nám-ber más-ter.','¡Impresionante! Sos maestra de los números.']}},
  g3: {boss:'frog', frames:5, size:40, hp:6, es:'Gimnasio 3', medalEs:'Medalla 3',
    ko:{name:'말 체육관', leader:'개구리 왕', leaderEs:'Rey Rana', medal:'말 배지', pool:()=>WORDS_KO.vocab.concat(WORDS_KO.particles), mode:'es',
        hello:['개굴개굴! 내 질문에 답해 봐!','gaegul-gaegul! nae jilmune dapae bwa!','¡Croac croac! ¡Respondé mis preguntas!'],
        win:['개굴! 네가 이겼어!','gaegul! nega igyeosseo!','¡Croac! ¡Ganaste vos!']},
    en:{name:'Word Gym', leader:'Frog King', leaderEs:'Rey Rana', medal:'Word Badge', pool:()=>WORDS_EN.vocab.concat(WORDS_EN.particles), mode:'es',
        hello:['Ribbit! Answer my questions!','ríbit! án-ser mai kués-chons!','¡Croac! ¡Respondé mis preguntas!'],
        win:['Ribbit! You win!','ríbit! iú uin!','¡Croac! ¡Ganaste!']}},
  g4: {boss:'spirit', frames:5, size:50, hp:10, final:1, es:'Gimnasio final', medalEs:'Medalla Maestra', need:3,
    ko:{name:'수호신의 동굴', leader:'망각의 정령', leaderEs:'Espíritu del Olvido', medal:'마스터 배지', pool:()=>WORDS_KO.vocab.concat(WORDS_KO.numbers,WORDS_KO.particles), mode:'es',
        hello:['나는 망각이다. 모든 말을 먹어 버리겠다!','naneun manggagida. modeun mareul meogeo beorigetda!','Soy el Olvido. ¡Me voy a comer todas las palabras!'],
        win:['고마워… 내 말이 돌아왔어.','gomawo… nae mari dorawasseo.','Gracias… mis palabras volvieron. Vuelvo a ser el Gran Espíritu.']},
    en:{name:'Guardian Cave', leader:'Spirit of Oblivion', leaderEs:'Espíritu del Olvido', medal:'Master Badge', pool:()=>WORDS_EN.vocab.concat(WORDS_EN.numbers,WORDS_EN.particles), mode:'es',
        hello:['I am Oblivion. I will eat every word!','ai am o-blí-vi-on. ai uil it é-vri uerd!','Soy el Olvido. ¡Me voy a comer todas las palabras!'],
        win:['Thank you… my words came back.','zank iú… mai uerds keim bak.','Gracias… mis palabras volvieron. Vuelvo a ser el Gran Espíritu.']}}
};
const G = g => ({...g, ...g[LG]});

// ---------- Tienda ----------
const SHOP = [
  {id:'potion', ko:'회복약',   rom:'hoebogyak',   en:'Potion',          enp:'póu-shon',    es:'Poción: si te quedás sin corazones en batalla, te salva.', price:30, icon:'ui/potion.png'},
  {id:'dict',   ko:'사전',     rom:'sajeon',      en:'Dictionary',      enp:'dík-sho-ne-ri', es:'Diccionario: en batalla tocá 📖 y se borran 2 respuestas falsas.', price:25, icon:'ui/dict.png'},
  {id:'incense',ko:'향',       rom:'hyang',       en:'Incense',         enp:'ín-sens',     es:'Incienso: los próximos 3 guardianes son raros o legendarios.', price:80, icon:'ui/incense.png'},
  {id:'cookie', ko:'포춘쿠키', rom:'pochun kuki', en:'Fortune cookie',  enp:'fór-chun kúki', es:'Galleta de la suerte con un refrán.', price:15, icon:'ui/cookie.png'},
  {id:'seed_dangeun', ko:'당근 씨앗', rom:'dangeun ssiat', en:'Carrot seeds',  enp:'ká-rot sids',  es:'Semillas de zanahoria para tu huerta.', price:15, icon:'item/seed_dangeun.png', seed:'dangeun'},
  {id:'seed_mu',      ko:'무 씨앗',   rom:'mu ssiat',      en:'Radish seeds',  enp:'rá-dish sids', es:'Semillas de rabanito.', price:20, icon:'item/seed_mu.png', seed:'mu'},
  {id:'seed_baechu',  ko:'배추 씨앗', rom:'baechu ssiat',  en:'Cabbage seeds', enp:'ká-bich sids', es:'Semillas de repollo.', price:30, icon:'item/seed_baechu.png', seed:'baechu'},
  {id:'cat',    ko:'고양이',   rom:'goyangi',     en:'Kitten',          enp:'kí-ten',      es:'Mascota gatito: te sigue a todos lados.', price:120, icon:'pet/cat_face.png', pet:1},
  {id:'chick',  ko:'병아리',   rom:'byeongari',   en:'Chick',           enp:'chik',        es:'Mascota pollito.', price:100, icon:'pet/chick_face.png', pet:1},
  {id:'frog',   ko:'개구리',   rom:'gaeguri',     en:'Frog',            enp:'frog',        es:'Mascota ranita.', price:120, icon:'pet/frog_face.png', pet:1},
  {id:'hamster',ko:'햄스터',   rom:'haemseuteo',  en:'Hamster',         enp:'jám-ster',    es:'Mascota hámster.', price:150, icon:'pet/hamster_face.png', pet:1},
  {id:'sell',   ko:'팔기',     rom:'palgi',       en:'Sell',            enp:'sel',         es:'Vender todo tu pescado y tus verduras.', price:0, icon:'item/fishicon.png', sell:1}
];

// ---------- Ropa de Karol (cambia colores de su dibujo) ----------
const KP = {hairD:'7b4b2a', hairL:'c08a4e', shirt:'ffffff', shirtS:'cfd6e0', pants:'3d6fb3', pantsL:'6a9ad6', skin:'f2c39a', skinS:'d8946a'};
const OUTFITS = [
  {id:'classic', ko:'기본',       rom:'gibon',      en:'Classic',      enp:'klá-sik',   es:'Remera blanca y jean.', price:0, map:{}},
  {id:'sakura',  ko:'벚꽃 옷',    rom:'beotkkot ot',en:'Cherry outfit',enp:'ché-ri áut-fit', es:'Remera rosa flor de cerezo.', price:80, map:{shirt:'ffc4d8', shirtS:'e895b5'}},
  {id:'school',  ko:'교복',       rom:'gyobok',     en:'School uniform',enp:'skul iú-ni-form', es:'Uniforme escolar coreano.', price:100, map:{pants:'2b3a67', pantsL:'45568a'}},
  {id:'sailor',  ko:'마린룩',     rom:'marinruk',   en:'Sailor look',  enp:'séi-lor luk', es:'Celeste y blanco, para el lago.', price:120, map:{shirt:'7cc8ff', shirtS:'4a9ad8', pants:'f4f4f4', pantsL:'d6d6d6'}},
  {id:'hanbok',  ko:'한복',       rom:'hanbok',     en:'Hanbok',       enp:'ján-bok',   es:'Traje tradicional coreano.', price:180, map:{shirt:'ffe27a', shirtS:'e8b840', pants:'e5395b', pantsL:'ff6b81'}},
  {id:'black',   ko:'검은 머리',  rom:'geomeun meori', en:'Black hair', enp:'blak jer', es:'Pelo negro.', price:120, map:{hairD:'2a2230', hairL:'4e3f5c'}},
  {id:'pink',    ko:'핑크 머리',  rom:'pingkeu meori', en:'Pink hair',  enp:'pink jer', es:'Pelo rosa estilo K-pop.', price:220, map:{hairD:'d0508a', hairL:'ff9cc8'}},
  {id:'mint',    ko:'민트 머리',  rom:'minteu meori',  en:'Mint hair',  enp:'mint jer', es:'Pelo verde menta.', price:220, map:{hairD:'3a9a88', hairL:'8fe3cf'}}
];

// ---------- Cartas coleccionables (máquina 뽑기) ----------
const CARDS = [
  ...MON.map(m=>({id:'m_'+m.id, img:'mon/'+m.id+'_face.png', ko:m.ko, rom:m.rom, en:m.en, enp:m.enp, es:m.es, r:m.w>=5?1:m.w>=3?2:m.w>=2?3:4})),
  {id:'b_racoon', img:'boss/racoon_face.png', ko:'너구리 대장', rom:'neoguri daejang', en:'Captain Raccoon', enp:'káp-ten ra-kún', es:'Capitán Mapache', r:3},
  {id:'b_tengu',  img:'boss/tengu_face.png',  ko:'텐구 스승',   rom:'tengu seuseung',  en:'Master Tengu',    enp:'más-ter tén-gu', es:'Maestro Tengu', r:3},
  {id:'b_frog',   img:'boss/frog_face.png',   ko:'개구리 왕',   rom:'gaeguri wang',    en:'Frog King',       enp:'frog king',      es:'Rey Rana', r:3},
  {id:'b_spirit', img:'boss/spirit_face.png', ko:'큰 정령',     rom:'keun jeongnyeong', en:'Great Spirit',   enp:'greit spí-rit',  es:'Gran Espíritu', r:4},
  {id:'f_skel',   img:'foe/skeleton_face.png', ko:'해골 병사', rom:'haegol byeongsa', en:'Skeleton', enp:'ské-le-ton', es:'Esqueleto del Olvido', r:2},
  {id:'f_demon',  img:'foe/demonred_face.png', ko:'악마', rom:'angma', en:'Demon', enp:'dí-mon', es:'Demonio del Olvido', r:3},
  {id:'karol',    img:'char/karol_faceset.png', ko:'카롤',      rom:'karol',           en:'Karol',           enp:'ká-rol',         es:'¡Karol!', r:4},
  ...[['oldwoman','할머니','halmeoni','Grandma','grán-ma','Abuela'],['boy','소년','sonyeon','Boy','boi','Chico'],['monk','스님','seunim','Monk','monk','Monje'],
      ['woman','언니','eonni','Big sister','big sís-ter','Hermana mayor'],['hunter','사냥꾼','sanyangkkun','Hunter','ján-ter','Cazador'],['villager','마을 사람','maeul saram','Villager','ví-la-yer','Aldeana'],
      ['eskimo','어부','eobu','Fisherman','físher-man','Pescador'],['master','선생님','seonsaengnim','Teacher','tí-cher','Maestra']]
     .map(([f,ko,rom,en,enp,es])=>({id:'n_'+f, img:'char/'+f+'_face.png', ko, rom, en, enp, es, r:2})),
  ...[['princess','공주','gongju','Princess','prín-ses','Princesa',3],['samurai','사무라이','samurai','Samurai','sá-mu-rai','Samurái',2],['knight','기사','gisa','Knight','nait','Caballero',2],
      ['ninjablue','파란 닌자','paran ninja','Blue ninja','blu nín-ya','Ninja azul',1],['ninjared','빨간 닌자','ppalgan ninja','Red ninja','red nín-ya','Ninja rojo',1],['monk2','도사','dosa','Sage','seich','Sabio',2],
      ['inspector','탐정','tamjeong','Detective','di-ték-tiv','Detective',2],['noble','귀족','gwijok','Noble','nóu-bel','Noble',2],['oldman3','할아버지','harabeoji','Grandpa','gránd-pa','Abuelo',1],
      ['child','아이','ai','Kid','kid','Nene',1],['cavegirl','원시인','wonsiin','Cave girl','keiv guerl','Cavernícola',1],['lion','사자','saja','Lion','lái-on','León',2],
      ['monkey','원숭이','wonsungi','Monkey','mán-ki','Mono',1],['sultan','왕','wang','King','king','Rey',3],['vampire','흡혈귀','heupyeolgwi','Vampire','vám-pai-er','Vampiro',3],
      ['statue','석상','seoksang','Statue','stá-chu','Estatua',1],['goldstatue','황금 석상','hwanggeum seoksang','Golden statue','góul-den stá-chu','Estatua dorada',4],
      ['skeleton','해골 전사','haegol jeonsa','Skeleton','ské-le-ton','Esqueleto',2],['ninjamasked','가면','gamyeon','Mask','mask','Máscara',2],['shaman','무당','mudang','Shaman','shá-man','Chamán',3],
      ['sorcererblack','마법사','mabeopsa','Wizard','uí-zerd','Mago',3],['spirit','정령','jeongnyeong','Spirit','spí-rit','Espíritu',3],['child','어린이','eorini','Child','chaild','Niño',1]]
     .filter((c,i,a)=>a.findIndex(x=>x[0]===c[0])===i)
     .map(([f,ko,rom,en,enp,es,r])=>({id:'c_'+f, img:'card/'+f+'.png', ko, rom, en, enp, es, r}))
];
const RLABEL = ['','Común','Rara','Épica','Legendaria'];
const GACHA_PRICE = 50;

// ---------- Refranes ----------
const FORTUNES = {
  ko:[['가는 말이 고와야 오는 말이 곱다.','ganeun mari gowaya oneun mari gopda.','Si hablás lindo, te hablan lindo.'],
      ['시작이 반이다.','sijagi banida.','Empezar ya es la mitad.'],
      ['천 리 길도 한 걸음부터.','cheon ri gildo han georeumbuteo.','Un camino de mil leguas empieza con un paso.'],
      ['티끌 모아 태산.','tikkeul moa taesan.','Juntando polvo se hace una montaña.'],
      ['고생 끝에 낙이 온다.','gosaeng kkeute nagi onda.','Después del esfuerzo llega la alegría.'],
      ['백지장도 맞들면 낫다.','baekjijangdo matdeulmyeon natda.','Hasta una hoja de papel pesa menos entre dos.']],
  en:[['Practice makes perfect.','prák-tis meiks pér-fekt.','La práctica hace al maestro.'],
      ['Better late than never.','bé-ter leit dan né-ver.','Más vale tarde que nunca.'],
      ['Every cloud has a silver lining.','é-vri klaud jas a síl-ver lái-ning.','No hay mal que por bien no venga.'],
      ['Little by little, one travels far.','lí-tel bai lí-tel, uan trá-vels far.','Poco a poco se llega lejos.'],
      ['Actions speak louder than words.','ák-shons spik láu-der dan uerds.','Los hechos valen más que las palabras.'],
      ['Where there is a will, there is a way.','uer der is a uil, der is a uei.','Querer es poder.']]
};

// ---------- Misiones ----------
const QUESTS = [
  {txt:'Atrapá tu primer guardián en la hierba alta.', done:S=>S.caught.length>=1, coins:50},
  {txt:'Tomá la lección del día con la maestra, en la escuela 🏫 (abajo a la derecha de la plaza).', done:S=>Object.keys(S.lesson||{}).length>=1, coins:60},
  {txt:'Ganá la medalla del Gimnasio 1 (casa roja del pueblo).', done:S=>S.medals.includes('g1'), coins:100},
  {txt:'Conseguí la caña del pescador del lago y pescá algo.', done:S=>Object.keys(S.fishdex).length>=1, coins:80},
  {txt:'Subí al bosque del norte y ganá en el Templo.', done:S=>S.medals.includes('g2'), coins:150},
  {txt:'Vencé al Rey Rana en el gimnasio del lago.', done:S=>S.medals.includes('g3'), coins:200},
  {txt:'Entrá a la cueva (al este del bosque) y vencé al Espíritu del Olvido.', done:S=>S.medals.includes('g4'), coins:400},
  {txt:'Llegá a nivel 10 de estudiante.', done:S=>lvlOf(S.xp)>=10, coins:300},
  {txt:'Completá el libro de guardianes.', done:S=>S.caught.length>=MON.length, coins:500},
  {txt:'¡Sos una maestra guardiana! Juntá todas las cartas y seguí practicando.', done:()=>false, coins:0}
];
const lvlOf = xp => 1 + Math.floor(Math.sqrt((xp||0) / 12));
const xpFor = l => 12 * (l - 1) * (l - 1);

// ---------- Pesca ----------
const FISH = [
  {id:'bungeo',     ko:'붕어',     rom:'bungeo',      en:'Carp',        enp:'karp',       es:'Carpa',      w:30, cm:[10,30], price:15, zone:44, speed:1},
  {id:'saeu',       ko:'새우',     rom:'saeu',        en:'Shrimp',      enp:'shrimp',     es:'Camarón',    w:16, cm:[3,9],   price:20, zone:40, speed:1.2},
  {id:'geumbungeo', ko:'금붕어',   rom:'geumbungeo',  en:'Goldfish',    enp:'góuld-fish', es:'Pez dorado', w:16, cm:[5,15],  price:30, zone:34, speed:1.3},
  {id:'janghwa',    ko:'장화',     rom:'janghwa',     en:'Old boot',    enp:'ould but',   es:'Bota vieja', w:8,  cm:[25,30], price:1,  zone:50, speed:.8},
  {id:'ingeo',      ko:'잉어',     rom:'ingeo',       en:'Koi',         enp:'koi',        es:'Koi',        w:10, cm:[30,80], price:45, zone:28, speed:1.5},
  {id:'ojingeo',    ko:'오징어',   rom:'ojingeo',     en:'Squid',       enp:'skuid',      es:'Calamar',    w:8,  cm:[20,45], price:55, zone:24, speed:1.7},
  {id:'nakji',      ko:'낙지',     rom:'nakji',       en:'Baby octopus',enp:'béi-bi ók-to-pus', es:'Pulpito', w:6, cm:[15,40], price:65, zone:22, speed:1.8},
  {id:'bomul',      ko:'보물상자', rom:'bomul sangja',en:'Treasure chest', enp:'tré-shur chest', es:'¡Cofre!', w:3, cm:[20,30], price:0, zone:20, speed:2, treasure:1}
];

// ---------- Huerta ----------
const CROPS = [
  {id:'dangeun', ko:'당근', rom:'dangeun', en:'Carrot',  enp:'ká-rot',  es:'Zanahoria', seed:15, price:40, min:3},
  {id:'mu',      ko:'무',   rom:'mu',      en:'Radish',  enp:'rá-dish', es:'Rabanito',  seed:20, price:55, min:4},
  {id:'baechu',  ko:'배추', rom:'baechu',  en:'Cabbage', enp:'ká-bich', es:'Repollo',   seed:30, price:80, min:6}
];

// ---------- Pedidos del tablero (uno por día) ----------
function dailyRequest(day){
  let s = day * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const kinds = [
    ...FISH.filter(f=>!f.treasure&&f.id!=='janghwa').map(f=>({type:'fish', it:f, n:f.price>40?1:2, coins:f.price*3})),
    ...CROPS.map(c=>({type:'crop', it:c, n:2, coins:c.price*3}))
  ];
  return kinds[Math.floor(r()*kinds.length)];
}

// ---------- Frases sueltas del juego ----------
const PH = {
  start1:{ko:['좋아! 오늘부터 모험이야!','joa! oneulbuteo moheomiya!','¡Bien! ¡Desde hoy empieza mi aventura!'], en:["Okay! My adventure starts today!",'okéi! mai ad-vén-chur starts tu-déi!','¡Bien! ¡Desde hoy empieza mi aventura!']},
  start2:{ko:['수호신을 찾자!','suhosineul chatja!','¡Busquemos guardianes en la hierba alta!'], en:["Let's find guardians!",'lets faind gár-di-ans!','¡Busquemos guardianes en la hierba alta!']},
  home:{ko:['우리 집이다! 좀 쉬자.','uri jibida! jom swija.','¡Mi casa! A descansar un rato.'], en:['Home sweet home! Time to rest.','joum suit joum! taim tu rest.','¡Mi casa! A descansar un rato.']},
  kimchi1:{ko:['어머, 카롤! 김치 먹을래?','eomeo, karol! gimchi meogeullae?','¡Ay, Karol! ¿Querés kimchi?'], en:['Oh, Karol! Do you want some soup?','ou, károl! du iú uant sam sup?','¡Ay, Karol! ¿Querés sopa?']},
  kimchi2:{ko:['네, 감사합니다!','ne, gamsahamnida!','¡Sí, gracias!'], en:['Yes, thank you!','ies, zank iú!','¡Sí, gracias!']},
  kimchi3:{ko:['맛있게 먹어!','masitge meogeo!','¡Buen provecho!'], en:['Enjoy your meal!','en-yói iór mil!','¡Buen provecho!']},
  shopHi:{ko:['어서 오세요!','eoseo oseyo!','¡Bienvenida!'], en:['Welcome!','uél-com!','¡Bienvenida!']},
  shopBye:{ko:['또 오세요!','tto oseyo!','¡Volvé pronto!'], en:['Come again!','kam a-guén!','¡Volvé pronto!']},
  treasure:{ko:['보물이다!','bomurida!','¡Un tesoro!'], en:["It's a treasure!",'its a tré-shur!','¡Un tesoro!']},
  thanks:{ko:['감사합니다!','gamsahamnida!','¡Muchas gracias!'], en:['Thank you so much!','zank iú sou mach!','¡Muchas gracias!']},
  tomorrow:{ko:['내일 또 오세요!','naeil tto oseyo!','¡Volvé mañana!'], en:['See you tomorrow!','si iú tu-mó-rou!','¡Nos vemos mañana!']},
  oops:{ko:['아이고!','aigo!','¡Ay, no!'], en:['Oh no!','ou nou!','¡Ay, no!']},
  noRod:{ko:['낚싯대가 없어요…','naksitdaega eopseoyo…','No tengo caña… El pescador del lago tiene una.'], en:["I don't have a fishing rod…",'ai dount jav a fí-shing rod…','No tengo caña… El pescador del lago tiene una.']},
  giveRod:{ko:['이 낚싯대를 줄게!','i naksitdaereul julge!','¡Te regalo esta caña de pescar!'], en:["I'll give you this fishing rod!",'ail guiv iú dis fí-shing rod!','¡Te regalo esta caña de pescar!']},
  noSeeds:{ko:['씨앗이 없어요.','ssiasi eopseoyo.','No tengo semillas. En la tienda venden.'], en:["I don't have seeds.",'ai dount jav sids.','No tengo semillas. En la tienda venden.']},
  growing:{ko:['자라고 있어요.','jarago isseoyo.','Está creciendo…'], en:["It's growing.",'its gróu-ing.','Está creciendo…']},
  planted:{ko:['씨앗을 심었어요!','ssiaseul simeosseoyo!','¡Planté las semillas!'], en:['I planted the seeds!','ai plán-ted de sids!','¡Planté las semillas!']},
  quest:{ko:['카롤, 할 일이 있어요.','karol, hal iri isseoyo.',''], en:['Karol, I have a task for you.','károl, ai jav a task for iú.','']},
  fishing:{ko:['낚시하자!','naksihaja!','¡A pescar!'], en:["Let's go fishing!",'lets gou fí-shing!','¡A pescar!']},
  gacha:{ko:['뽑기 한 번!','ppopgi han beon!','¡Una tirada!'], en:["Let's try my luck!",'lets trai mai lak!','¡Probemos suerte!']},
  levelup:{ko:['레벨 업!','rebel eop!','¡Subiste de nivel!'], en:['Level up!','lé-vel ap!','¡Subiste de nivel!']},
  lessonHi:{ko:['오늘의 수업을 시작할게요.','oneurui sueobeul sijakalgeyo.','Empecemos la lección de hoy.'], en:["Let's start today's lesson.",'lets start tu-déis lé-son.','Empecemos la lección de hoy.']},
  lessonDone:{ko:['잘했어요! 내일 또 와요.','jalhaesseoyo! naeil tto wayo.','¡Muy bien! Volvé mañana.'], en:['Well done! Come back tomorrow.','uel dan! kam bak tu-mó-rou.','¡Muy bien! Volvé mañana.']},
  lessonAgain:{ko:['오늘 수업은 끝났어요.','oneul sueobeun kkeunnasseoyo.','La lección de hoy ya terminó. Podés repasar igual.'], en:["Today's lesson is over.",'tu-déis lé-son is óu-ver.','La lección de hoy ya terminó. Podés repasar igual.']}
};

// ---------- Muebles para la casa de Karol ----------
// at: posición de dibujo en casillas dentro del cuarto · foot: casillas que ocupa [x,y,ancho,alto] · wall: va colgado en la pared
const FURN = [
  {id:'bed_y',  slot:'bed', ko:'침대',   rom:'chimdae',   en:'Bed',          enp:'bed',          es:'Cama (la tuya)',        price:0,   at:[1,1.25], foot:[1,2,2,2]},
  {id:'bed_g',  slot:'bed', ko:'초록 침대', rom:'chorok chimdae', en:'Green bed', enp:'grin bed', es:'Cama verde',           price:160, at:[1,1.25], foot:[1,2,2,2]},
  {id:'desk',   ko:'책상',   rom:'chaeksang', en:'Desk',         enp:'desk',         es:'Escritorio: estudiá y repasá palabras', price:90, at:[8,1.6], foot:[8,2,3,1]},
  {id:'chair',  ko:'의자',   rom:'uija',      en:'Chair',        enp:'cher',         es:'Silla',                 price:40,  at:[9,3], foot:[9,4,1,1]},
  {id:'rtable', ko:'탁자',   rom:'takja',     en:'Table',        enp:'téi-bel',      es:'Mesa redonda',          price:70,  at:[5,4], foot:[5,5,2,1]},
  {id:'stool',  ko:'방석 의자', rom:'bangseok uija', en:'Stool', enp:'stul',         es:'Banquito',              price:30,  at:[7,5], foot:[7,5,1,1]},
  {id:'screen', ko:'병풍',   rom:'byeongpung',en:'Folding screen',enp:'fóul-ding skrin', es:'Biombo coreano',   price:120, at:[10,3], foot:[10,4,2,2]},
  {id:'paint',  ko:'그림',   rom:'geurim',    en:'Painting',     enp:'péin-ting',    es:'Cuadro de fresa',       price:50,  at:[4,.55], wall:1},
  {id:'map',    ko:'지도',   rom:'jido',      en:'Map',          enp:'map',          es:'Mapa',                  price:50,  at:[6.5,.55], wall:1},
  {id:'banner', ko:'깃발',   rom:'gitbal',    en:'Banner',       enp:'bá-ner',       es:'Estandarte rojo',       price:80,  at:[3,.1], wall:1},
  {id:'banner2',ko:'초록 깃발', rom:'chorok gitbal', en:'Green banner', enp:'grin bá-ner', es:'Estandarte verde',  price:80,  at:[8.5,.1], wall:1},
  {id:'banner3',ko:'보라 깃발', rom:'bora gitbal', en:'Purple banner', enp:'pér-pel bá-ner', es:'Estandarte violeta', price:80, at:[11,.1], wall:1},
  {id:'jars',   ko:'항아리', rom:'hangari',   en:'Jars',         enp:'yars',         es:'Tinajas para el kimchi',price:60,  at:[1,6], foot:[1,6,2,1]},
  {id:'cushion',ko:'쿠션',   rom:'kusyeon',   en:'Cushion',      enp:'kú-shon',      es:'Almohadón de corazón',  price:35,  at:[4,6.3]},
  {id:'apples', ko:'사과',   rom:'sagwa',     en:'Apples',       enp:'á-pels',       es:'Cajón de manzanas',     price:30,  at:[1,7], foot:[1,7,1,1]},
  {id:'bread',  ko:'빵',     rom:'ppang',     en:'Bread',        enp:'bred',         es:'Canasta de pan',        price:30,  at:[2,7], foot:[2,7,1,1]},
  {id:'barrel', ko:'물통',   rom:'multong',   en:'Water barrel', enp:'uó-ter bá-rel',es:'Barril de agua',        price:40,  at:[11,7], foot:[11,7,1,1]},
  {id:'bench',  ko:'벤치',   rom:'benchi',    en:'Bench',        enp:'bench',        es:'Banco largo',           price:70,  at:[8,6.6], foot:[8,7,3,1]},
  {id:'plant',  ko:'화분',   rom:'hwabun',    en:'Plant pot',    enp:'plant pot',    es:'Planta',                price:45,  at:[11,2], foot:[11,2,1,1]}
];

// ---------- Favores de los vecinos (misiones secundarias) ----------
// need: qué hay que tener · reward: monedas y algo más · req/done: lo que dicen
const SIDEQ = [
  {id:'s_minjun', npc:'Minjun', es:'Mostrale 3 guardianes a Minjun.', need:{t:'caught', n:3}, reward:{coins:80, card:'c_child'},
   req:{ko:['수호신 세 마리 보여 줘!','suhosin se mari boyeo jwo!','¡Mostrame tres guardianes!'], en:['Show me three guardians!','shou mi zri gár-di-ans!','¡Mostrame tres guardianes!']},
   done:{ko:['우와! 멋있다!','uwa! meositda!','¡Guau! ¡Qué genial!'], en:['Wow! So cool!','uáu! sou kul!','¡Guau! ¡Qué genial!']}},
  {id:'s_jiwoo', npc:'Jiwoo', es:'Llevale 1 carpa (붕어 / carp) a Jiwoo.', need:{t:'inv', id:'bungeo', n:1}, reward:{coins:60, furn:'jars'},
   req:{ko:['붕어 한 마리 줄 수 있어?','bungeo han mari jul su isseo?','¿Me das una carpa?'], en:['Can you give me a carp?','kan iú guiv mi a karp?','¿Me das una carpa?']},
   done:{ko:['고마워! 이 항아리 가져가.','gomawo! i hangari gajyeoga.','¡Gracias! Llevate estas tinajas.'], en:['Thanks! Take these jars.','zanks! teik dis yars.','¡Gracias! Llevate estas tinajas.']}},
  {id:'s_sun', npc:'Abuela Sun', es:'Llevale 2 zanahorias de tu huerta a la abuela Sun.', need:{t:'inv', id:'dangeun', n:2}, reward:{coins:90, furn:'cushion', item:'cookie', qty:3},
   req:{ko:['당근 두 개 가져다 줄래요?','dangeun du gae gajyeoda jullaeyo?','¿Me traés dos zanahorias?'], en:['Could you bring me two carrots?','kud iú bring mi tu ká-rots?','¿Me traés dos zanahorias?']},
   done:{ko:['아이고, 착하다!','aigo, chakada!','¡Ay, qué buena chica!'], en:['Oh, what a good girl!','ou, uat a gud guerl!','¡Ay, qué buena chica!']}},
  {id:'s_monk', npc:'Monje', es:'Aprendé 30 palabras y volvé a hablar con el monje.', need:{t:'words', n:30}, reward:{coins:120, furn:'plant', item:'incense', qty:3},
   req:{ko:['단어 서른 개를 배워 오세요.','daneo seoreun gaereul baewo oseyo.','Aprendé treinta palabras y volvé.'], en:['Learn thirty words and come back.','lern zér-ti uerds and kam bak.','Aprendé treinta palabras y volvé.']},
   done:{ko:['훌륭해요. 마음이 맑아요.','hullyunghaeyo. maeumi malgayo.','Excelente. Tu mente está clara.'], en:['Excellent. Your mind is clear.','ék-se-lent. iór maind is klir.','Excelente. Tu mente está clara.']}},
  {id:'s_dae', npc:'Cazador Dae', es:'Atrapá un búho (부엉이 / owl) en el bosque.', need:{t:'catch', id:'owl'}, reward:{coins:100, item:'dict', qty:3},
   req:{ko:['부엉이를 잡아 봐요!','bueongireul jaba bwayo!','¡A ver si atrapás un búho!'], en:['Try to catch an owl!','trai tu kach an aul!','¡A ver si atrapás un búho!']},
   done:{ko:['대단해요!','daedanhaeyo!','¡Increíble!'], en:['Amazing!','a-méi-sing!','¡Increíble!']}},
  {id:'s_sora', npc:'Sora', es:'Ganá la medalla del Templo de los Números.', need:{t:'medal', id:'g2'}, reward:{coins:100, furn:'banner2'},
   req:{ko:['텐구 스승님을 이겨 봐요!','tengu seuseungnimeul igyeo bwayo!','¡Ganale al maestro Tengu!'], en:['Beat Master Tengu!','bit más-ter tén-gu!','¡Ganale al maestro Tengu!']},
   done:{ko:['정말 이겼어요? 축하해요!','jeongmal igyeosseoyo? chukahaeyo!','¿De verdad ganaste? ¡Felicitaciones!'], en:['You really won? Congratulations!','iú rí-li uan? kon-gra-chu-léi-shons!','¿De verdad ganaste? ¡Felicitaciones!']}},
  {id:'s_ho', npc:'Pescador Ho', es:'Pescá 5 peces en total.', need:{t:'fish', n:5}, reward:{coins:120, outfit:'sailor'},
   req:{ko:['물고기 다섯 마리 잡아 봐요.','mulgogi daseot mari jaba bwayo.','Pescá cinco peces.'], en:['Catch five fish.','kach faiv fish.','Pescá cinco peces.']},
   done:{ko:['진짜 어부네요! 이 옷 받아요.','jinjja eobuneyo! i ot badayo.','¡Sos una pescadora de verdad! Tomá esta ropa.'], en:["You're a real fisher! Take these clothes.",'iór aril físher! teik dis klouds.','¡Sos una pescadora de verdad! Tomá esta ropa.']}},
  {id:'s_mina', npc:'Mina', es:'Pescá un koi (잉어 / koi) y llevaselo a Mina.', need:{t:'inv', id:'ingeo', n:1}, reward:{coins:100, furn:'paint'},
   req:{ko:['잉어를 보고 싶어요!','ingeoreul bogo sipeoyo!','¡Quiero ver un koi!'], en:['I want to see a koi!','ai uant tu si a koi!','¡Quiero ver un koi!']},
   done:{ko:['너무 예뻐요! 이 그림 줄게요.','neomu yeppeoyo! i geurim julgeyo.','¡Qué hermoso! Te regalo este cuadro.'], en:["It's so pretty! Here's a painting.",'its sou prí-ti! jirs a péin-ting.','¡Qué hermoso! Te regalo este cuadro.']}},
  {id:'s_mi', npc:'Maestra Mi', es:'Completá 5 lecciones diarias con la maestra.', need:{t:'lessons', n:5}, reward:{coins:150, furn:'desk'},
   req:{ko:['수업 다섯 번 들어 보세요.','sueop daseot beon deureo boseyo.','Tomá cinco lecciones.'], en:['Take five lessons.','teik faiv lé-sons.','Tomá cinco lecciones.']},
   done:{ko:['최고의 학생이에요! 이 책상 받으세요.','choegoui haksaengieyo! i chaeksang badeuseyo.','¡Sos la mejor alumna! Tomá este escritorio.'], en:["You're my best student! Take this desk.",'iór mai best stiú-dent! teik dis desk.','¡Sos la mejor alumna! Tomá este escritorio.']}},
  {id:'s_mom', npc:'Mamá de Jiwoo', es:'Llevale 2 repollos (배추 / cabbage) a la mamá de Jiwoo para el kimchi.', need:{t:'inv', id:'baechu', n:2}, reward:{coins:150, furn:'screen'},
   req:{ko:['김치 만들게 배추 두 개 줄래?','gimchi mandeulge baechu du gae jullae?','¿Me das dos repollos para hacer kimchi?'], en:['Can you bring two cabbages for soup?','kan iú bring tu ká-bi-ches for sup?','¿Me traés dos repollos?']},
   done:{ko:['고마워! 병풍 가져가!','gomawo! byeongpung gajyeoga!','¡Gracias! ¡Llevate este biombo!'], en:['Thank you! Take this screen!','zank iú! teik dis skrin!','¡Gracias! ¡Llevate este biombo!']}}
];

// ---------- Logros ----------
const ACH = [
  {id:'a1',  es:'Primer guardián',              t:S=>S.caught.length>=1,  coins:20},
  {id:'a2',  es:'10 guardianes atrapados',      t:S=>S.caught.length>=10, coins:100},
  {id:'a3',  es:'Todos los guardianes',         t:S=>S.caught.length>=MON.length, coins:500},
  {id:'a4',  es:'Primera medalla',              t:S=>S.medals.length>=1,  coins:50},
  {id:'a5',  es:'Las 4 medallas',               t:S=>S.medals.length>=4,  coins:300},
  {id:'a21', es:'Ver el final del juego',       t:S=>!!S.ended, coins:200},
  {id:'a6',  es:'50 palabras aprendidas',       t:S=>Object.values(S.wordsBy||{}).reduce((a,l)=>a+l.length,0)>=50, coins:100},
  {id:'a7',  es:'150 palabras aprendidas',      t:S=>Object.values(S.wordsBy||{}).reduce((a,l)=>a+l.length,0)>=150, coins:300},
  {id:'a8',  es:'Racha de 5 respuestas',        t:S=>(S.best||0)>=5,  coins:50},
  {id:'a9',  es:'Racha de 10 respuestas',       t:S=>(S.best||0)>=10, coins:150},
  {id:'a10', es:'Primer pez',                   t:S=>Object.keys(S.fishdex||{}).length>=1, coins:20},
  {id:'a11', es:'Todos los peces del libro',    t:S=>Object.keys(S.fishdex||{}).length>=7, coins:200},
  {id:'a12', es:'10 cartas distintas',          t:S=>Object.keys(S.cards||{}).length>=10, coins:80},
  {id:'a13', es:'Una carta legendaria',         t:S=>CARDS.some(c=>c.r===4&&S.cards?.[c.id]), coins:100},
  {id:'a14', es:'Los 6 cofres escondidos',      t:S=>Object.keys(S.chests||{}).length>=6, coins:150},
  {id:'a15', es:'8 muebles en tu casa',         t:S=>(S.furn||[]).length>=8, coins:120},
  {id:'a16', es:'Todos los favores de los vecinos', t:S=>SIDEQ.every(q=>S.side?.[q.id]), coins:400},
  {id:'a17', es:'Nivel 10',                     t:S=>lvlOf(S.xp)>=10, coins:200},
  {id:'a18', es:'7 días seguidos de asistencia',t:S=>(S.att?.streak||0)>=7, coins:150},
  {id:'a19', es:'Primera cosecha',              t:S=>(S.harvests||0)>=1, coins:20},
  {id:'a20', es:'Un guardián brillante',        t:S=>(S.shinies||0)>=1, coins:100}
];

// ---------- Asistencia diaria (출석 체크) ----------
const ATT = [{coins:30},{coins:40},{item:'dict',qty:2},{coins:60},{item:'potion',qty:2},{coins:80},{item:'ticket',qty:1}];

// ---------- Clima del día ----------
const WEATHER = {
  sun:{ko:['맑음','malgeum','Soleado'], en:['Sunny','sá-ni','Soleado']},
  rain:{ko:['비','bi','Lluvia'], en:['Rainy','réi-ni','Lluvia']}
};
const weatherOf = day => { let s=(day*7919)%233280; s=(s*9301+49297)%233280; return s/233280<.3?'rain':'sun'; };


// ---------- Armas de Karol ----------
const WEAPONS = [
  {id:'stick',  ko:'막대기',     rom:'makdaegi',      en:'Stick',      enp:'stik',       es:'Palito: tu primera arma. Pega 1.', price:0,   pow:1},
  {id:'sword',  ko:'검',         rom:'geom',          en:'Sword',      enp:'sord',       es:'Espada: pega 2.', price:150, pow:2},
  {id:'axe',    ko:'도끼',       rom:'dokki',         en:'Axe',        enp:'aks',        es:'Hacha: pega 2 y a veces 4.', price:180, pow:2, crit:.3},
  {id:'bow',    ko:'활',         rom:'hwal',          en:'Bow',        enp:'bou',        es:'Arco: el primer acierto de cada pelea pega 3.', price:160, pow:1, first:3},
  {id:'wand',   ko:'마법 지팡이', rom:'mabeop jipangi', en:'Magic wand', enp:'má-yik uand', es:'Varita: cada 3 aciertos seguidos te cura un corazón.', price:200, pow:1, heal:3},
  {id:'lance',  ko:'창',         rom:'chang',         en:'Spear',      enp:'spir',       es:'Lanza: pega 3.', price:260, pow:3},
  {id:'hammer', ko:'망치',       rom:'mangchi',       en:'Hammer',     enp:'já-mer',     es:'Martillo: pega 4, pero si fallás perdés 2 corazones.', price:300, pow:4, risky:1},
  {id:'brush',  ko:'마법 붓',    rom:'mabeop but',    en:'Magic brush', enp:'má-yik brash', es:'Pincel mágico: tira magia que pega 3. Premio por completar el hangul.', price:0, pow:3, chest:1},
  {id:'katana', ko:'카타나',     rom:'katana',        en:'Katana',     enp:'ka-tá-na',   es:'Katana legendaria: pega 4. Solo en un cofre de mazmorra.', price:0, pow:4, chest:1}
];

// ---------- Monstruos del Olvido (enemigos de las mazmorras) ----------
const FOES = [
  {id:'skeleton',      ko:'해골 병사', rom:'haegol byeongsa', en:'Skeleton',       enp:'ské-le-ton',     es:'Esqueleto del Olvido', hp:3},
  {id:'demongreen',    ko:'도깨비',    rom:'dokkaebi',        en:'Goblin',         enp:'gó-blin',        es:'Duende del Olvido',    hp:3},
  {id:'skeletondemon', ko:'해골 악마', rom:'haegol angma',    en:'Skull demon',    enp:'skal dí-mon',    es:'Demonio calavera',     hp:4},
  {id:'demonred',      ko:'악마',      rom:'angma',           en:'Demon',          enp:'dí-mon',         es:'Demonio del Olvido',   hp:5}
];

// ---------- Poder de cada guardián cuando te acompaña ----------
const SKILL = {heal:'Curar ♥', double:'Golpe doble', hint:'Pista', shield:'Escudo'};
const SKILL_INFO = {heal:'te devuelve un corazón', double:'el próximo acierto pega el doble', hint:'borra 2 respuestas falsas', shield:'el próximo error no te quita corazón'};
const SKILL_OF = {snowman:'shield', reindeer:'double', scarab:'shield', camel:'heal', vulture:'double', mummy:'hint', devil:'double', skullfly:'hint', devilmage:'double', shroomblue:'heal', snailblue:'shield', shroomgold:'heal', goblin:'hint', orc:'double', slime:'heal', mushroom:'heal', butterfly:'heal', fish:'heal', mollusc:'heal', axolot:'heal', bamboo:'heal',
  racoon:'double', snake:'double', beast:'double', dragon:'double', flam:'double', lizard:'double', bluebat:'double', spiderred:'double',
  owl:'hint', eye:'hint', mouse:'hint', larva:'hint', lanternred:'hint', spirit:'hint',
  mole:'shield', panda:'shield', kappagreen:'shield', octopus:'shield', cyclope:'shield', skull:'shield'};
const EVOLVE_AT = 5;

// ---------- Mazmorras de los gimnasios ----------
// cada gimnasio es una mazmorra con monstruos, un cofre grande y el líder al fondo
const DUNGEONS = {
  dg1:{gym:'g1', from:'village', back:[25,7], name:{ko:'한글 던전', en:'Sounds Dungeon', es:'Mazmorra 1'}, seed:101, wall:['#3b2a22','#5a4030','#7a5a40'], floor:['#b98a5c','#a87a4e','#c99a6a'], foes:['skeleton','demongreen'], chest:'sword', stars:1, puzzle:'plates'},
  dg2:{gym:'g2', from:'forest',  back:[15,6],  name:{ko:'숫자 던전', en:'Number Dungeon', es:'Mazmorra 2'}, seed:202, wall:['#1f3328','#2f4d3a','#4a6a50'], floor:['#7a9a6a','#6a8a5a','#8aaa7a'], foes:['demongreen','skeletondemon'], chest:'wand', stars:2, puzzle:'words'},
  dg3:{gym:'g3', from:'lake',    back:[7,7],   name:{ko:'말 던전', en:'Word Dungeon', es:'Mazmorra 3'}, seed:303, wall:['#1c2a44','#2c4066','#45608a'], floor:['#7a9ac0','#6a8ab0','#8aaad0'], foes:['skeletondemon','demonred'], chest:'katana', stars:3, puzzle:'ice'}
};
PH.lore1 = {ko:['망각이 말을 먹고 있대…','manggagi mareul meokgo itdae…','Dicen que el Olvido se está comiendo las palabras…'], en:['They say Oblivion is eating our words…','dei sei o-blí-vi-on is í-ting áu-er uerds…','Dicen que el Olvido se está comiendo las palabras…']};
PH.lore2 = {ko:['수호신들과 함께 막을 거야!','suhosindeulgwa hamkke mageul geoya!','¡Con mis guardianes lo voy a detener!'], en:["With my guardians, I'll stop it!",'uiz mai gár-di-ans, ail stop it!','¡Con mis guardianes lo voy a detener!']};
PH.stolen = {ko:['안 돼! 내 무기가 사라졌어!','an dwae! nae mugiga sarajyeosseo!','¡No! ¡Mi arma desapareció!'], en:['No! My weapon is gone!','nou! mai ué-pon is gon!','¡No! ¡Mi arma desapareció!']};
PH.trust = {ko:['괜찮아. 나에겐 수호신들이 있어!','gwaenchana. naegen suhosindeuri isseo!','Está bien. ¡Tengo a mis guardianes!'], en:["It's okay. I have my guardians!",'its okéi. ai jav mai gár-di-ans!','Está bien. ¡Tengo a mis guardianes!']};
PH.cut = {ko:['싹둑!','ssakduk!','¡Zas!'], en:['Snip!','snip!','¡Zas!']};
