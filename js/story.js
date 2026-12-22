// ================= Historia: «El chico sin nombre» =================
// Cada renglón: [quién, [coreano, lectura], [inglés, lectura], español]
const NAME={ko:'하루', en:'Hope'}, NAME_ES={ko:'Haru', en:'Hope'};
const STORY={
  sun:[
    ['sun',['카롤, 큰일 났어요!','karol, keunil nasseoyo!'],['Karol, something is wrong!','károl, sám-zing is rong!'],'¡Karol, pasó algo grave!'],
    ['sun',['말이 사라지고 있어요.','mari sarajigo isseoyo.'],['Words are disappearing.','uerds ar di-sa-pí-ring.'],'Las palabras están desapareciendo.'],
    ['sun',['오늘 빵집 이름을 잊었어요…','oneul ppangjip ireumeul ijeosseoyo…'],['Today I forgot the name of the bakery…','tu-déi ai for-gót de neim of de béi-ke-ri…'],'Hoy me olvidé del nombre de la panadería…'],
    ['karol',['제가 도와줄게요!','jega dowajulgeyo!'],["I'll help you!",'ail jelp iú!'],'¡Yo te ayudo!'],
    ['sun',['먼저 수호신을 찾으세요.','meonjeo suhosineul chajeuseyo.'],['First, find a guardian.','ferst, faind a gár-di-an.'],'Primero, buscá un guardián.']],
  boy1:[
    ['boy',['…안녕. 내가 보여?','…annyeong. naega boyeo?'],['…Hi. Can you see me?','…jai. kan iú si mi?'],'…Hola. ¿Vos me ves?'],
    ['karol',['응! 너는 누구야?','eung! neoneun nuguya?'],['Yes! Who are you?','ies! ju ar iú?'],'¡Sí! ¿Quién sos?'],
    ['boy',['몰라. 이름이 없어.','molla. ireumi eopseo.'],["I don't know. I have no name.",'ai dont nou. ai jav nou neim.'],'No sé. No tengo nombre.'],
    ['boy',['금색 종이를 찾아 줘.','geumsaek jongireul chaja jwo.'],['Please find the golden pages.','plis faind de góul-den péi-ches.'],'Buscá las páginas doradas, por favor.'],
    [null,null,null,'Es un chico sin colores, como un dibujo sin pintar. Cuando parpadeás, ya no está.']],
  boy2:[
    ['boy',['이 숲을 기억해.','i supeul gieokhae.'],['I remember this forest.','ai ri-mém-ber dis fó-rest.'],'Me acuerdo de este bosque.'],
    ['boy',['여기서 책을 읽었어.','yeogiseo chaegeul ilgeosseo.'],['I read books here.','ai red buks jir.'],'Acá leía libros.'],
    ['karol',['책? 무슨 책?','chaek? museun chaek?'],['Books? What books?','buks? uát buks?'],'¿Libros? ¿Qué libros?'],
    ['boy',['그림자가 와… 가야 해!','geurimjaga wa… gaya hae!'],['The shadow is coming… I must go!','de shá-dou is ká-ming… ai mast gou!'],'Viene la sombra… ¡me tengo que ir!']],
  boy3:[
    ['boy',['여기는 너무 뜨거워.','yeogineun neomu tteugeowo.'],["It's too hot here.",'its tu jot jir.'],'Acá hace demasiado calor.'],
    ['boy',['나도 화가 난 적이 있어.','nado hwaga nan jeogi isseo.'],['I was angry once, too.','ai uós án-gri uáns, tu.'],'Yo también me enojé una vez.'],
    ['karol',['왜 화가 났어?','wae hwaga nasseo?'],['Why were you angry?','uái uer iú án-gri?'],'¿Por qué te enojaste?'],
    ['boy',['모두 나를 잊었어.','modu nareul ijeosseo.'],['Everybody forgot me.','é-vri-ba-di for-gót mi.'],'Todos se olvidaron de mí.']],
  wit1:[
    ['wit',['히히! 손님이다!','hihi! sonnimida!'],['Hee hee! A visitor!','ji ji! a ví-si-tor!'],'¡Ji, ji! ¡Una visita!'],
    ['wit',['나는 마녀 모라야.','naneun manyeo moraya.'],["I'm Mora the witch.",'aim mó-ra de uích.'],'Soy la bruja Mora.'],
    ['wit',['기억의 물약이 필요해?','gieogui mulyagi piryohae?'],['Do you need a memory potion?','du iú nid a mé-mo-ri póu-shon?'],'¿Necesitás una poción de los recuerdos?'],
    ['wit',['재료를 가마솥에 넣어!','jaeryoreul gamasote neoeo!'],['Put the ingredients in the cauldron!','put di in-grí-dients in de kól-dron!'],'¡Poné los ingredientes en el caldero!']],
  wit2:[
    ['wit',['완벽해! 냄새가 나빠!','wanbyeokhae! naemsaega nappa!'],['Perfect! It smells awful!','pér-fekt! it smels ó-ful!'],'¡Perfecta! ¡Huele horrible!'],
    ['wit',['이 물약은 잊은 것을 보여 줘.','i mulyageun ijeun geoseul boyeo jwo.'],['This potion shows forgotten things.','dis póu-shon shous for-gó-ten zings.'],'Esta poción muestra las cosas olvidadas.'],
    [null,null,null,'🧪 Recibiste la Poción de los Recuerdos. Con ella vas a poder ver qué hay adentro de la sombra.']],
  boy4:[
    ['boy',['저 집은… 내 도서관이야!','jeo jibeun… nae doseogwaniya!'],["That house… it's my library!",'dat jáus… its mai lái-bre-ri!'],'Esa casa… ¡es mi biblioteca!'],
    ['boy',['그림자는 동굴에 살아.','geurimjaneun donggure sara.'],['The shadow lives in the cave.','de shá-dou livs in de keiv.'],'La sombra vive en la cueva.'],
    ['boy',['무서워. 하지만 너를 믿어.','museowo. hajiman neoreul mideo.'],["I'm scared. But I trust you.",'aim skerd. bat ai trast iú.'],'Tengo miedo. Pero confío en vos.']],
  olv:[
    [null,null,null,'La sombra se achica, se achica… La poción brilla y te deja ver lo que hay adentro.'],
    ['olv',['그만… 나는 슬퍼.','geuman… naneun seulpeo.'],["Stop… I'm sad.",'stop… aim sad.'],'Basta… estoy triste.'],
    ['karol',['너는… 그 아이야!','neoneun… geu aiya!'],["You're… the boy!",'iór… de boi!'],'Vos sos… ¡el chico!'],
    ['olv',['아무도 내 이름을 안 불러.','amudo nae ireumeul an bulleo.'],['Nobody says my name.','nóu-ba-di ses mai neim.'],'Nadie dice mi nombre.'],
    ['karol',['내가 네 이름을 찾을게!','naega ne ireumeul chajeulge!'],["I'll find your name!",'ail faind ior neim!'],'¡Yo voy a encontrar tu nombre!'],
    [null,null,null,'El Olvido no era un monstruo: era la tristeza de un chico al que todos olvidaron. Juntá las páginas que falten y andá a la Biblioteca Perdida.']],
  wait:[
    ['boy',['아직 기억이 안 나…','ajik gieogi an na…'],["I still can't remember…",'ai stil kant ri-mém-ber…'],'Todavía no me acuerdo…']],
  name0:[
    ['boy',['모든 종이를 찾았구나!','modeun jongireul chajatguna!'],['You found all the pages!','iú fáund ol de péi-ches!'],'¡Encontraste todas las páginas!'],
    ['boy',['내 이름을 불러 줄래?','nae ireumeul bulleo jullae?'],['Will you say my name?','uil iú sei mai neim?'],'¿Me decís cómo me llamo?']],
  name1:[
    ['karol',['네 이름은 하루야!','ne ireumeun haruya!'],['Your name is Hope!','ior neim is jóup!'],'¡Te llamás {N}!'],
    ['haru',['하루… 맞아! 나는 하루야!','haru… maja! naneun haruya!'],["Hope… Yes! I'm Hope!",'jóup… ies! aim jóup!'],'{N}… ¡Sí! ¡Soy {N}!'],
    [null,null,null,'Los colores vuelven a su cara, a su ropa, a los libros. En todos los pueblos, las palabras despiertan.'],
    ['haru',['고마워, 카롤. 우리는 친구야.','gomawo, karol. urineun chinguya.'],["Thank you, Karol. We're friends.",'zank iú, károl. uír frends.'],'Gracias, Karol. Somos amigos.'],
    ['karol',['다시는 너를 잊지 않을게.','dasineun neoreul itji aneulge.'],["I'll never forget you again.",'ail né-ver for-guét iú a-guén.'],'No te voy a olvidar nunca más.']],
  haru:[
    ['haru',['안녕, 카롤! 좋은 아침이야!','annyeong, karol! joeun achimiya!'],['Hi, Karol! Good morning!','jai, károl! gud mór-ning!'],'¡Hola, Karol! ¡Buen día!'],
    ['haru',['오늘도 새 말을 배우자!','oneuldo sae mareul baeuja!'],["Let's learn new words today!",'lets lern niú uerds tu-déi!'],'¡Aprendamos palabras nuevas hoy!']]
};
// ---------- Páginas doradas: una por zona ----------
// l: dos renglones · q: [coreano, inglés, bien, mal, mal]
const PAGES=[
  {z:'village', at:[6,9], l:[[['옛날에 작은 도서관이 있었어요.','yennare jageun doseogwani isseosseoyo.'],['Once there was a small library.','uáns der uós a smol lái-bre-ri.'],'Había una vez una pequeña biblioteca.'],[['모든 말이 거기에 살았어요.','modeun mari geogie sarasseoyo.'],['All the words lived there.','ol de uerds livd der.'],'Ahí vivían todas las palabras.']], q:['도서관','library','biblioteca','escuela','mercado']},
  {z:'lake', at:[9,14], l:[[['한 아이가 책을 지켰어요.','han aiga chaegeul jikyeosseoyo.'],['A child took care of the books.','a cháild tuk ker of de buks.'],'Un chico cuidaba los libros.'],[['그 아이는 책을 사랑했어요.','geu aineun chaegeul saranghaesseoyo.'],['He loved the books.','ji lovd de buks.'],'Amaba los libros.']], q:['책','books','libros','peces','flores']},
  {z:'forest', at:[9,14], l:[[['매일 밤 이야기를 읽었어요.','maeil bam iyagireul ilgeosseoyo.'],['Every night he read stories.','é-vri nait ji red stó-ris.'],'Todas las noches leía cuentos.'],[['숲의 동물들도 들었어요.','supui dongmuldeuldo deureosseoyo.'],['The forest animals listened too.','de fó-rest á-ni-mals lí-send tu.'],'Los animales del bosque también escuchaban.']], q:['이야기','stories','cuentos','cartas','canciones']},
  {z:'beach', at:[24,9], l:[[['사람들이 바다를 건너 떠났어요.','saramdeuri badareul geonneo tteonasseoyo.'],['The people left across the sea.','de pí-pol left a-krós de si.'],'La gente se fue cruzando el mar.'],[['아무도 돌아오지 않았어요.','amudo doraoji anasseoyo.'],['Nobody came back.','nóu-ba-di keim bak.'],'Nadie volvió.']], q:['바다','sea','mar','cielo','montaña']},
  {z:'desert', at:[18,14], l:[[['아이는 오래 기다렸어요.','aineun orae gidaryeosseoyo.'],['The child waited a long time.','de cháild uéi-ted a long táim.'],'El chico esperó mucho tiempo.'],[['시간은 모래처럼 지나갔어요.','siganeun moraecheoreom jinagasseoyo.'],['Time passed like sand.','táim past láik sand.'],'El tiempo pasó como arena.']], q:['시간','time','tiempo','agua','camino']},
  {z:'volcano', at:[24,18], l:[[['아이는 화가 났어요.','aineun hwaga nasseoyo.'],['The child got angry.','de cháild got án-gri.'],'El chico se enojó.'],[['마음이 불처럼 뜨거웠어요.','maeumi bulcheoreom tteugeowosseoyo.'],['His heart was hot like fire.','jis jart uós jot láik fáier.'],'Su corazón ardía como el fuego.']], q:['마음','heart','corazón','mano','ojo']},
  {z:'shroom', at:[12,19], l:[[['슬픔이 그림자가 됐어요.','seulpeumi geurimjaga dwaesseoyo.'],['His sadness became a shadow.','jis sád-nes bi-kéim a shá-dou.'],'Su tristeza se volvió una sombra.'],[['그림자는 말을 먹었어요.','geurimjaneun mareul meogeosseoyo.'],['The shadow ate words.','de shá-dou eit uerds.'],'La sombra comía palabras.']], q:['그림자','shadow','sombra','luz','estrella']},
  {z:'camp', at:[22,16], l:[[['용사들은 그림자와 싸웠어요.','yongsadeureun geurimjawa ssawosseoyo.'],['The heroes fought the shadow.','de jí-rous fot de shá-dou.'],'Los héroes pelearon contra la sombra.'],[['하지만 이길 수 없었어요.','hajiman igil su eopseosseoyo.'],['But they could not win.','bat dei kud not uin.'],'Pero no pudieron ganar.']], q:['용사','heroes','héroes','amigos','reyes']},
  {z:'market', at:[16,18], l:[[['사람들은 아이의 이름을 잊었어요.','saramdeureun aiui ireumeul ijeosseoyo.'],["People forgot the child's name.",'pí-pol for-gót de cháilds neim.'],'La gente olvidó el nombre del chico.'],[['아이도 이름을 잊었어요.','aido ireumeul ijeosseoyo.'],['He forgot it, too.','ji for-gót it, tu.'],'Él también lo olvidó.']], q:['이름','name','nombre','casa','sombrero']},
  {z:'snow', at:[14,17], l:[[['눈 속에 편지가 있었어요.','nun soge pyeonjiga isseosseoyo.'],['There was a letter in the snow.','der uós a lé-ter in de snóu.'],'Había una carta en la nieve.'],[['내 이름은 ‘한 날’이라는 뜻이야.','nae ireumeun han naliraneun tteusiya.'],['My name is a wish for tomorrow.','mai neim is a uísh for tu-mó-rrou.'],['«Mi nombre quiere decir “un día”.»','«Mi nombre es un deseo para mañana.»']]], q:['편지','letter','carta','regalo','llave']},
  {z:'haunt', at:[6,18], l:[[['이름을 불러 주세요.','ireumeul bulleo juseyo.'],['Please say my name.','plis sei mai neim.'],'Por favor, decí mi nombre.'],[['그러면 집에 갈 수 있어요.','geureomyeon jibe gal su isseoyo.'],['Then I can go home.','den ai kan gou jóum.'],'Así voy a poder volver a casa.']], q:['집','home','casa','barco','pueblo']}
];
// ---------- Misiones por capítulos ----------
const CAPS=[['Capítulo 1','Las palabras se borran'],['Capítulo 2','El chico sin nombre'],['Capítulo 3','Ecos del bosque'],['Capítulo 4','Más allá del mar'],['Capítulo 5','El Rey Rana'],['Capítulo 6','El Bosque Embrujado'],['Capítulo 7','El Olvido'],['Capítulo 8','El nombre perdido'],['Epílogo','Maestra guardiana']];
const FL=(S,k)=>!!S.fl?.[k], PG=(S,z)=>!!S.pages?.[z], NP=S=>PAGES.filter(p=>PG(S,p.z)).length;
const nextPage=S=>{ const p=PAGES.find(p=>!PG(S,p.z)&&S.visited?.[p.z])||PAGES.find(p=>!PG(S,p.z)); return p?{page:p.z}:null; };
const QUESTS=[
  {c:0,txt:'Hablá con la Abuela Sun en el pueblo.', done:S=>FL(S,'sun'), coins:20, g:()=>({z:'village',npc:'Abuela Sun'})},
  {c:0,txt:'Atrapá tu primer guardián en la hierba alta.', done:S=>S.caught.length>=1, coins:50, g:()=>({z:'village',at:[27,17]})},
  {c:0,txt:'Tomá la lección del día con la maestra, en la escuela 🏫.', done:S=>Object.keys(S.lesson||{}).length>=1, coins:60, g:()=>({z:'in_school',npc:'Maestra Mi'})},
  {c:0,txt:'Algo brilla en el pueblo… Buscá la página dorada 📜.', done:S=>PG(S,'village'), coins:40, g:()=>({page:'village'})},
  {c:1,txt:'Hay un chico raro en la plaza. Hablale.', done:S=>FL(S,'boy1'), coins:40, g:()=>({z:'village',npc:'???'})},
  {c:1,txt:'Ganá la medalla del Gimnasio 1 (torre de piedra del pueblo).', done:S=>S.medals.includes('g1'), coins:100, g:()=>({z:'dg1',boss:1})},
  {c:1,txt:'Andá al lago, pedile la caña al pescador y pescá algo.', done:S=>Object.keys(S.fishdex).length>=1, coins:80, g:()=>({z:'lake',npc:'Pescador Ho'})},
  {c:1,txt:'Encontrá la página dorada del lago 📜.', done:S=>PG(S,'lake'), coins:60, g:()=>({page:'lake'})},
  {c:2,txt:'Subí al bosque del norte y ganá en el Templo.', done:S=>S.medals.includes('g2'), coins:150, g:()=>({z:'dg2',boss:1})},
  {c:2,txt:'El chico está en el bosque. Hablá con él.', done:S=>FL(S,'boy2'), coins:60, g:()=>({z:'forest',npc:'???'})},
  {c:2,txt:'Encontrá la página dorada del bosque 📜.', done:S=>PG(S,'forest'), coins:60, g:()=>({page:'forest'})},
  {c:3,txt:'Bajá a la playa y encontrá la página dorada 📜.', done:S=>PG(S,'beach'), coins:60, g:()=>({page:'beach'})},
  {c:3,txt:'Resolvé el desafío del Faraón, en la pirámide del desierto.', done:S=>!!S.seals?.desert, coins:150, g:()=>({z:'in_temple',npc:'Faraón'})},
  {c:3,txt:'Buscá al chico en el volcán, al este del desierto.', done:S=>FL(S,'boy3'), coins:80, g:()=>({z:'volcano',npc:'???'})},
  {c:4,txt:'Vencé al Rey Rana en el gimnasio del lago.', done:S=>S.medals.includes('g3'), coins:200, g:()=>({z:'dg3',boss:1})},
  {c:4,txt:'Juntá 6 páginas doradas en total 📜.', done:S=>NP(S)>=6, coins:120, g:nextPage},
  {c:5,txt:'Entrá al Bosque Embrujado, al oeste del País de los Hongos.', done:S=>!!S.visited?.haunt, coins:100, g:()=>({z:'haunt',at:[26,10]})},
  {c:5,txt:'Prepará la poción de los recuerdos con la bruja Mora.', done:S=>FL(S,'brew'), coins:200, g:()=>({z:'haunt',npc:'Bruja Mora'})},
  {c:5,txt:'Hablá con el chico frente a la biblioteca.', done:S=>FL(S,'boy4'), coins:80, g:()=>({z:'haunt',npc:'???'})},
  {c:6,txt:'Entrá a la cueva (al este del bosque) y enfrentá al Olvido.', done:S=>FL(S,'olv'), coins:400, g:()=>({z:'cave',boss:1})},
  {c:7,txt:'Juntá las 11 páginas doradas 📜.', done:S=>NP(S)>=PAGES.length, coins:300, g:nextPage},
  {c:7,txt:'Andá a la Biblioteca Perdida y decile su nombre al chico.', done:S=>FL(S,'name'), coins:500, g:()=>({z:'in_library',npc:'???'})},
  {c:8,txt:'Llegá a nivel 10 de estudiante.', done:S=>lvlOf(S.xp)>=10, coins:300},
  {c:8,txt:'Completá el libro de guardianes.', done:S=>S.caught.length>=MON.length, coins:500},
  {c:8,txt:'¡Sos una maestra guardiana! Juntá todas las cartas y seguí practicando.', done:()=>false, coins:0}
];
