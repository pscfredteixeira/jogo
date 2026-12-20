import * as T from './vendor/three.module.min.js';
import {city, floorY, slope, names, blockAt} from './cidade.js';
import {person,vehicle} from './modelos.js';
import {distance,at,streets,facing,clamp,turn} from './ruas.js';
import {studio} from './som.js';

const pi=Math.PI;
const missions=['Voz emprestada','Diária vencida','Três notas','Segue o prata','Troca de turno','Ao vivo'];
const club=at(10,8), cine=at(9,-71),shop=at(-82,-70),yard=at(-88,6),gas=at(-56,51),bus=at(83,52),hotel=at(82,-7),market=at(38,39),fm=at(83,-72);
const places=[club,cine,shop,yard,shop,gas,bus,null,hotel,market,shop,fm,null];
const steps=[
 [0,'Encerre o set na cabine do Vão.','Encerrar o set'],
 [0,'Vá ao Cine Farol pela galeria ou contorne de carro.','Falar com a bilheteira'],
 [1,'Leve o comprovante à oficina da Cida.','Conversar com Cida'],
 [1,'Recupere a perua no Pátio Atlas.','Retirar a perua'],
 [1,'Leve a perua de volta à oficina.','Ouvir o gravador'],
 [2,'Confira o aviso sonoro do Posto 24h.','Ouvir o aviso'],
 [2,'Compare com o som do terminal.','Comparar as notas'],
 [3,'Siga o sedã prata até o hotel.','Seguir'],
 [3,'Registre a conversa na porta do hotel.','Gravar a conversa'],
 [4,'Recupere o sedã do mercado.','Pegar o malote'],
 [4,'Leve o malote à Cida na oficina.','Guardar o malote'],
 [5,'Vá ao estúdio da Fuga FM.','Entrar no ar'],
 [6,'Explore o bairro ou abra o menu para jogar uma prova.','']
];
const begins=[at(9,9),at(8,8),at(9,-68),at(-81,-66,pi),at(-88,6,pi),at(-82,-66,pi),at(-54,51),at(78,57),at(81,-6,pi),at(76,23,pi),at(41,39),at(-81,-70),at(82,-73)];
const gates=[at(-141,72),at(-142,35),at(-71,35),at(-71,-104),at(70,-105),at(72,104),at(-142,104),at(-142,72)];
const samples=[['Projetor',9,-87],['Skate',-32,19],['Elevador',83,12],['Ferramentas',-81,-88],['Feira',54,47],['Ônibus',82,90]].map(([name,x,z])=>({name,x,z}));
const trail=[at(75,45),at(76,33),at(105,33),at(140,33),at(140,-32),at(76,-32),at(76,-8)];
const stageTime=i=>i>=9?2:i>=5?1:0;
const compactColors=[0xff462f,0x60d9ce,0xd377ff,0x5774d1,0xffb11c,0xfb658d];
export function build({save,options,backHome,instructions,$}){
 const renderer=new T.WebGLRenderer({canvas:$('#scene'),antialias:true,powerPreference:'high-performance',alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.09,560);
 function resize(){
   const w=innerWidth,h=innerHeight;
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2050000/(w*h))));
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?69:58;camera.updateProjectionMatrix();
 }
 window.addEventListener('resize',resize);resize();
 const town=city(scene),roads=streets(town.boxes),sound=studio();
 const put=o=>{scene.add(o);return o};
 const avatar=put(person(true)),lead=put(vehicle(0xadbcd2));
 const bystanders=[
   [10.85,-71,.9,0xff8c45],[-84,-70,1.25,0x76cfcb],[86,-72,-1.6,0xff6f99],[-96,8,2.4,0xe0ca62],
   [10.6,14,-.7,0xf7bf52],[-25,7,1.6,0xba56f7],[-20,-60,-1.5,0xf3ab88],[83,-10,-.2,0x76c8b3],
   [-44,51,-1.5,0xf8dd59],[84,64,-.8,0xfb709f],[-9,-83,.3,0xb4d962],[-42,12,1.95,0x8387ff],
   [36,46,-1.6,0x64a3fd],[7,20,-1.5,0xee7482],[24,-31,1.57,0x42dd86],[-25,18,2.25,0xFF6754]
 ].map(([x,z,yaw,c],i)=>({x,z,yaw,model:put(person(false,c,[0xe59c67,0x99533d,0xb87955][i%3]))}));
 const carSpecs=[
  ['Fagulha',4,10,pi,0xff442c],['Perua de som',-88,6,0,0xf0b83f,'perua'],['Sedã prata',38,39,-pi/2,0xc8d1db,'sedã'],
  ['Fagulha',-4,-79,0,0x45d6d0],['Fagulha',-76,-63,pi,0xff6b29],['Fagulha',-55,40,-pi/2,0xf6cd38],
  ['Fagulha',76,61,0,0xfc694a],['Fagulha',83,7,pi,0xe670d4],['Fagulha',-114,104,pi/2,0x838bec],
  ['Fagulha',77,-84,pi,0x48c9ca],['Fagulha',-4,61,0,0xf8538b],['Fagulha',-75,-5,pi,0x77ecbf]
 ];
 const cars=carSpecs.map(([label,x,z,yaw,c,type],i)=>({id:i,label,model:put(vehicle(c,type)),home:at(x,z,yaw)}));
 const patrol=[0,1].map(()=>({model:put(vehicle(0xe2e5ed,'viatura'))}));
 const trafficRoutes=[
  [[-141,-105],[141,-105],[141,105],[-141,105]],
  [[-69,33],[69,33],[69,-105],[-69,-105]],
  [[-141,39],[141,39],[141,105],[-141,105]],
  [[-74,-33],[-74,105],[-141,105],[-141,-33]]
 ];
 const traffic=compactColors.map((c,i)=>{
  const pts=trafficRoutes[i%trafficRoutes.length].map(a=>at(...a));
  const k=i%4;
  return {...pts[k],pts,k:(k+1)%4,model:put(vehicle(c))};
 });
 const ring=put(new T.Mesh(new T.RingGeometry(2.13,2.34,44),new T.MeshBasicMaterial({color:0xcdff4e,side:T.DoubleSide})));
 const bead=put(new T.Mesh(new T.OctahedronGeometry(.53),new T.MeshBasicMaterial({color:0xcfff55})));
 const pickups=samples.map(()=>put(new T.Mesh(new T.OctahedronGeometry(.44),new T.MeshBasicMaterial({color:0x69ffef}))));
 let player,car,data,step=0,view=0,pitch=.37,hot=0,search=0,caught=0,safe=0,active=false,playing=false;
 let walkTime=0,air=0,vy=0,moving=0,sim=0,subTime=0,drag=0,route=[],routeDelay=0,parking=0;
 let following=0,lost=0,tour=0,raceTime=0,day=0,menuOpen=false;
 const keys=new Set(),stick={x:0,y:0};
 const touching=()=>matchMedia('(pointer:coarse),(max-width:720px)').matches;
 const hero=()=>car||player;
 const has=i=>(data.discs||0)&(1<<i);
 const count=()=>samples.filter((s,i)=>has(i)).length;
 const mission=()=>steps[step][0];
 function goal(){
   if(tour)return gates[tour-1];
   if(trip)return trip[2];
   if(parking&&car!==cars[1])return cars[1];
   if(parking)return parking===1?at(-96,-16):at(-83,15);
   if(step===7&&!car&&!following)return cars.filter(c=>c.model.visible&&c.id!==1).sort((a,b)=>distance(a,player)-distance(b,player))[0];
   if(step===7)return lead.position;
   if(step===4&&car!==cars[1])return cars[1];
   if(step===12)return samples.filter((s,i)=>!has(i)).sort((a,b)=>distance(hero(),a)-distance(hero(),b))[0];
   return places[step];
 }
 function message(tag,str,seconds=5){
   const el=$('#sub');el.hidden=false;el.replaceChildren();
   const who=document.createElement('strong');who.textContent=tag+'  ·  ';
   el.append(who,str);subTime=seconds;
 }
 const stop=()=>{keys.clear();stick.x=stick.y=0;$('#stick i').style.transform='';drag=0};
 function freeze(){
   playing=false;stop();sound.pause();
 }
 function resume(){
   stop();menuOpen=false;playing=true;sound.enable();last=performance.now();routeDelay=0;
 }
 function dialog(title,who,txt,actions,speech=false){
   freeze();menuOpen=false;
   options(title,who,txt,actions,null);
   if(speech)sound.say(txt);
 }
 function checkpoint(){
   const ok=save({...data,step});if(!ok)message('Memória','O navegador não permitiu salvar esta partida.',6);
 }
 function light(t){day=t;town.time(t);sound.track(t)}
 function advance(i){
   step=i;parking=0;routeDelay=0;
   light(stageTime(step));checkpoint();resume();sound.cue();
 }
 function clean(){
   hot=search=caught=0;for(const p of patrol)p.model.visible=false;
 }
 function reset(i){
   trip=null;paint();if(i===10)i=9;
   player={...begins[i]};car=null;air=vy=0;walkTime=0;moving=0;
   step=i;tour=parking=0;following=lost=0;view=player.yaw;pitch=.37;clean();
   for(const c of cars){
     Object.assign(c,c.home,{speed:0});c.model.visible=c.id!==2||i>=9;
   }
   if(i===4){car=cars[1];view=car.yaw}
   if(i===3){cars[1].yaw=0}
   if(i===7){
     lead.position.set(75,0,45);lead.rotation.y=0;
   }
   lead.visible=i===7;
   subTime=0;$('#sub').hidden=true;light(stageTime(i));routeDelay=0;
 }
 function start(state){
   data={...state};active=true;reset(state.step);party();resume();
   if(step===0)message('Dani','Última faixa da noite. A arrecadação vai salvar o cinema da praça.',7);
   else message('Fuga FM','Partida retomada. Abra o mapa para encontrar a próxima parada.');
 }
 function closeToCar(){
   let spot=null,d=5.4;
   for(const v of cars)if(v.model.visible){
     const delta=distance(v,player);
     if(delta<d&&roads.line(v,player)){spot=v;d=delta}
   }
   return spot;
 }
 function leave(){
   if(!car)return;
   if(Math.abs(car.speed)>3.4)return message('Dani','Freie para sair do carro.',2);
   for(const offset of [-pi/2,pi/2,pi,0])for(const r of [2.51,3.54,4.7]){
     const angle=car.yaw+offset;
     const next=at(car.x+Math.sin(angle)*r,car.z-Math.cos(angle)*r,view);
     if(!roads.hit(next.x,next.z,.54)&&roads.line(car,next)&&!cars.some(c=>c!==car&&c.model.visible&&distance(c,next)<1.9)){
       car.speed=0;player=next;car=null;routeDelay=0;return;
     }
   }
   message('Dani','Sem espaço para abrir a porta. Mude um pouco de posição.');
 }
 function enter(v){
   car=v;view=v.yaw;pitch=.34;air=vy=0;routeDelay=0;sound.cue('horn');
 }
 function vehicleAction(){
   if(car)return leave();
   const v=closeToCar();
   if(!v)return message('Dani','Chegue perto de um carro estacionado.',2);
   if(v.id===1&&step<3)return message('Cida','A perua ainda está retida no pátio.');
   if((step===3&&!parking&&v.id===1)||(step===9&&v.id===2))return interact();
   if(parking&&v.id!==1)return message('Cida','Termine as manobras com a perua.');
   enter(v);
   const authorized=[0,1,2,4,5,6,9].includes(v.id);
   if(!authorized&&bystanders.some(n=>distance(v,n)<33&&roads.line(v,n)))alertPolice(1);
   else message(v.label,'Acelere para sair. Freie antes de descer.',2.6);
 }
 function alertPolice(level){
   hot=Math.min(2,Math.max(level,hot+1));caught=0;search=hot===1?12:20;safe=2;
   const h=hero();
   for(let i=0;i<hot;i++){
     const v=patrol[i],p=roads.drive(at(h.x+(i?35:-35),h.z+(i?30:-30)),h)[0];
     Object.assign(v,p,{speed:0,delay:0,goal:at(h.x,h.z)});v.model.visible=true;
   }
   message('Alerta '+hot,'Saia da vista da polícia. Use esquinas ou atravesse a praça a pé.',5);
 }
 function ai(dt){
   let seen=false,near=false;
   const h=hero();
   for(let i=0;i<hot;i++){
     const v=patrol[i],d=distance(v,h),sight=d<35&&roads.line(v,h);
     if(sight){v.goal=at(h.x,h.z);seen=true}
     if(d<5.8&&sight&&(!car||Math.abs(car.speed)<1.8))near=true;
     v.delay-=dt;
     if(v.delay<=0){
       v.delay=.26;
       const path=roads.drive(v,v.goal);
       v.next=path.find(p=>distance(v,p)>2.7)||path.at(-1);
       if(distance(v,v.goal)<11&&roads.line(v,v.goal,true,1.45))v.next=v.goal;
     }
     if(distance(v,v.next)>.37&&d>3){
       const a=facing(v,v.next);
       v.yaw+=turn(v.yaw,a)*Math.min(1,6*dt);
       const speed=(car?13.8:6.7)+i*.75;
       const nx=v.x+Math.sin(a)*dt*speed,nz=v.z-Math.cos(a)*dt*speed;
       if(!roads.hit(nx,nz,1.39,true)){v.x=nx;v.z=nz}
     }
     moveModel(v.model,v);
     v.model.getObjectByName('red').visible=sim%1>.5;
     v.model.getObjectByName('blue').visible=sim%1<=.5;
   }
   if(!hot)return;
   safe-=dt;
   search=seen||safe>0?(hot===1?12:20):search-dt;
   caught=near?caught+dt:0;
   if(search<=0){clean();message('Fuga FM','Tudo limpo. A patrulha perdeu sua pista.');sound.cue()}
   if(caught>=4){
     clean();dialog('Polícia · Baixo Farol','Você foi detida','Você pode tentar de novo a partir da última etapa segura.',[
       ['Tentar de novo',()=>{reset(step===10?9:step===4?3:step);resume()}]
     ]);
   }
 }

 function announce(txt){message('Fuga FM',txt,6);sound.say(txt)}
 function investigate(){
  dialog('03   /   Três notas','Qual dos dois?','O áudio da perua acaba com uma nota mais grave. O posto repete a última nota e o terminal desce.',[
   ['Terminal',()=>{advance(7);lead.position.set(75,0,45);lead.visible=true;following=0;lost=0;announce('É o terminal! Há um carro emprestado perto da saída. Siga o sedã prata.')}],
   ['Posto',()=>{resume();sound.cue('posto');message('Cida','A nota do posto se repete. Ouça a do terminal de novo.')}]
  ]);
 }
 function choose(){
  const ending=expose=>{
    data.ending=expose?'praça':'clube';
    dialog('Fim da transmissão','O letreiro acendeu',expose?
     'Você mostrou a conversa. Nilo saiu da produção. A festa mudou para a Praça do Disco e o Cine Farol recebeu o dinheiro.':
     'Você desmentiu a gravação e omitiu o nome de Nilo. O cinema recebeu o dinheiro. A festa continua no Vão, mas Cida quer saber quem vai cuidar do caixa.',[
       ['Explorar o bairro',()=>{advance(12);party();message('Fuga FM','Procure os seis sons em azul ou inicie uma volta cronometrada pelo menu.')}],
       ['Rever a decisão',choose]
     ]);
  };
  dialog('06   /   Ao vivo','No ar em três, dois…','A gravação completa prova a sua inocência. Lia pergunta se você também quer divulgar a conversa em que Nilo admite o desvio.',[
    ['Expor Nilo',()=>ending(true)],['Tocar só a frase',()=>ending(false)]
  ]);
 }
 function arrange(order=[]){
  const parts=['Eu peguei','o microfone só pra avisar que','o dinheiro da festa vai todo pro Cine Farol.'];
  if(order.length===3){
    if(order.join('')==='012')return choose();
    return dialog('Fuga FM   /   Estúdio','Ficou fora de ordem',order.map(i=>parts[i]).join(' '),[
      ['Tentar de novo',()=>arrange()],['Usar a gravação original',choose]
    ]);
  }
  const txt=order.length?order.map(i=>parts[i]).join(' ')+' …':'Reconstrua a frase que Dani disse no clube. Selecione os trechos na ordem original.';
  dialog('06   /   Ao vivo','Monte a gravação',txt,[2,0,1].filter(n=>!order.includes(n)).map(i=>[parts[i],()=>arrange([...order,i])]));
 }
 function interact(){
   const h=hero();
   if(tour||trip)return;
   if(hot)return message('Dani','Preciso despistar a polícia antes de continuar.',2.5);
   if(car&&Math.abs(car.speed)>4)return message('Dani','Freie para interagir.',2);
   const g=goal(),near=g&&distance(h,g)<(car?9:5.4);
   if(!near||step===12){
     const idx=samples.findIndex((s,i)=>!has(i)&&distance(s,h)<6);
     if(idx>=0){
       data.discs=(data.discs||0)|(1<<idx);checkpoint();sound.cue(idx%2?'terminal':'posto');routeDelay=0;
       if(count()===6){sound.track(2);message('Faixa completa','Os seis sons foram gravados. A rádio está tocando sua nova faixa.')}
       else message('Gravado · '+count()+'/6',samples[idx].name);
     }else if(step===12&&distance(h,fm)<10)choose();
     else message('Dani','Aproxime-se do marcador ou abra o mapa para ver a rota.',2.5);
     return;
   }
   if(parking)return;
   switch(step){
    case 0:
      dialog('Clube Vão   /   Última faixa','Dani no microfone','“Eu peguei o microfone só pra avisar que o dinheiro da festa vai todo pro Cine Farol.”',[
       ['Sair do clube',()=>{advance(1);announce('Quarenta minutos depois, sua voz no rádio diz “Eu peguei o dinheiro da festa”. O malote sumiu. Vá ao cinema!')}]
      ],true);break;
    case 1:
      dialog('Cine Farol   /   Bilheteria','Sumiu tudo','O dinheiro não chegou aqui, Dani. O gravador ficou na perua que o guincho levou. Entrega esse comprovante pra Cida. Ela conhece o pátio.',[
        ['Pegar comprovante',()=>{advance(2);message('Etapa salva','Siga para a oficina a oeste. Há um compacto perto do cinema.')}]
      ]);break;
    case 2:
      dialog('Oficina   /   Cida','A perua amarela','Encontrei a perua no Pátio Atlas. O encarregado libera o carro se você fizer duas manobras. A chave já está no contato.',[
        ['Ir ao pátio',()=>advance(3)]
      ]);break;
    case 3:
      dialog('Pátio Atlas   /   Cida','Como vai sair?','Passe por duas vagas com a perua ou saia pelo portão sem autorização. O vigia está olhando.',[
       ['Manobrar',()=>{enter(cars[1]);parking=1;resume();message('Pátio','Leve a perua aos dois pontos verdes. Vá devagar.')}],
       ['Sair em fuga',()=>{enter(cars[1]);advance(4);alertPolice(1)}]
      ]);break;
    case 4:
      if(car!==cars[1])return message('Cida','Pegue a perua amarela com F ou Carro.');
      dialog('Oficina   /   Gravação','O malote vai no prata','A frase original está intacta. Depois se ouve a voz de Nilo, o produtor da festa, e três notas. A última é mais grave. Compare os avisos do posto e do terminal.',[
        ['Investigar',()=>{advance(5);sound.cue('terminal')}]
      ]);break;
    case 5:advance(6);sound.cue('posto');message('Posto 24h','Dois tons seguidos da mesma nota. Agora compare com o terminal.');break;
    case 6:investigate();break;
    case 7:message('Lia','Acompanhe o sedã na rua, sem encostar nele.');break;
    case 8:
      dialog('Hotel Garça   /   Celular gravando','A voz de Nilo','“Cortei a fala da Dani e mandei pra rádio. Ninguém vai desconfiar. Entrego a grana nas docas do mercado de manhã. Assim quito o aluguel do Vão.”',[
        ['Salvar a gravação',()=>{advance(9);cars[2].model.visible=true;message('Lia','A feira começou! Pegue o sedã com o malote na rua ao lado das bancas.')}]
      ]);break;
    case 9:
      enter(cars[2]);advance(10);alertPolice(2);break;
    case 10:
      dialog('Oficina   /   Cida','Malote recuperado','Levo o dinheiro até a bilheteira. O microfone da rádio é seu agora. Vai contar quem foi?',[
        ['Ir à rádio',()=>advance(11)]
      ]);break;
    case 11:arrange();break;
   }
 }
 function tail(dt){
   if(!car){if(distance(player,lead.position)>48)lost+=dt;return}
   const d=distance(car,lead.position);
   if(following===0&&d<20){following=1;message('Lia','Siga o prata. Fique a menos de 55 m dele.')}
   if(!following)return;
   if(d>55){
     lost+=dt;
     if(lost>6){
       following=0;lost=0;lead.position.set(75,0,45);message('Lia','Perdi o sinal. Reencontre o carro no terminal.');
     }
     return;
   }
   lost=0;
   const target=trail[following];
   const a=facing(lead.position,target);
   lead.rotation.y=-a;
   lead.position.x+=Math.sin(a)*dt*7.25;lead.position.z-=Math.cos(a)*dt*7.25;
   if(distance(lead.position,target)<.45)following++;
   if(following===trail.length){
     lead.visible=false;advance(8);message('Lia','É ali no hotel. Grave a conversa de Nilo com o cobrador.');
   }
 }
 function party(){
   if(!data.ending||step!==12)return;
   for(let i=0;i<5;i++){
     const p=bystanders[i+7];
     p.x=(data.ending==='praça'?-19:7)+Math.sin(i*1.25)*3.9;p.z=3+Math.cos(i*1.25)*4;
     p.yaw=-i*1.25;
   }
 }
 const trips=[
   [at(76,7,pi),'Cine Farol',at(2,-69)],
   [at(73,52,0),'Oficina da Cida',at(-73,-68)],
   [at(2,2,pi),'Hotel Garça',at(73,0)]
 ];
 let trip=null,flawless=true;
 function earn(value){
   data.cash=(data.cash||0)+value;checkpoint();
 }
 function jobs(){
   options('Fuga FM   /   R$ '+(data.cash||0),'Trabalhos e oficina','Ganhe dinheiro dirigindo ou tocando. A pintura e as rodas ficam no seu compacto. A campanha continua a partir da última etapa salva.',[
     ['Última corrida',pickup],['Cabine aberta',()=>dj([])],['Oficina',garage],['Voltar',pause]
   ],pause);
 }
 function pickup(){
   reset(step);trip=trips[(data.rides||0)%trips.length];flawless=true;
   car=cars[0];Object.assign(car,trip[0]);view=car.yaw;resume();
   message('Passageiro','Me deixa no destino marcado. Se chegar sem bater, tem gorjeta!');
 }
 function taxi(){
   if(distance(car,trip[2])<7.8&&Math.abs(car.speed)<1.6){
     const value=flawless?80:60;
     data.rides=(data.rides||0)+1;earn(value);
     dialog('Última corrida','Passageiro entregue','Você recebeu R$ '+value+(flawless?', incluindo R$ 20 de gorjeta.':'.')+' Saldo de R$ '+data.cash+'.',[
       ['Voltar à história',()=>{reset(step);resume()}],['Outra viagem',pickup]
     ]);
   }
 }
 const tunes=['Neon lento · 110 BPM','Vão · 118 BPM','Sinal aberto · 127 BPM'];
 function dj(order){
   if(!order.length)order.push({round:Math.floor(Math.random()*3)});
   const idx=order.length-1,offset=order[0].round;
   if(idx===3){
     const correct=order.slice(1).filter((v,i)=>v===(i+offset)%3).length,reward=correct===3?100:50;
     earn(reward);sound.pause();
     dialog('Clube Vão','Fim do set','Você acertou '+correct+' de 3 pedidos e ganhou R$ '+reward+'. Seu saldo é de R$ '+data.cash+'.',[
       ['Voltar ao bairro',resume],['Novo set',()=>dj([])],['Oficina',garage]
     ]);return;
   }
   const wanted=(idx+offset)%3;
   const request=['Quero a faixa mais lenta, pra respirar um pouco.','Nem a mais rápida nem a mais lenta. Quero o meio-termo!','Acelera! Manda a mais rápida da seleção.'][wanted];
   const list=tunes.map((name,i)=>[name,()=>{
     sound.track([2,0,1][i]);sound.enable();sound.fx(null,false,sim);
     order.push(i);dj(order);
   }]);
   list.push(['Sair da cabine',()=>{sound.pause();pause()}]);
   options('Cabine aberta   /   '+(idx+1)+' de 3','Pedido da pista',request,list,()=>{sound.pause();pause()});
 }
 function paint(){
   cars[0].model.userData.paint(compactColors[data.color||0],data.gold);
 }
 function garage(){
   const price=120,cash=data.cash||0;
   function buy(cost,fn){
     if(cash<cost)return;
     fn();earn(-cost);paint();garage();
   }
   const names=['Vermelho','Turquesa','Violeta','Azul','Amarelo','Rosa'];
   const list=names.map((name,i)=>[name,()=>buy(price,()=>data.color=i)]).filter((v,i)=>i!==(data.color||0));
   if(!data.gold)list.push(['Rodas douradas',()=>buy(240,()=>data.gold=true)]);
   list.push(['Voltar',jobs]);
   options('Oficina da Cida   /   R$ '+cash,'Fagulha','Seu compacto está em '+names[data.color||0].toLowerCase()+'. Cada pintura custa R$ 120. Rodas douradas custam R$ 240. As alterações ficam salvas no carro vermelho da saída do clube.',list,jobs);
   [...$('#choices').children].forEach((btn,i)=>{if(i<list.length-1)btn.disabled=cash<(i===5?240:120)});
 }

 function startTour(){
   reset(step);tour=1;raceTime=0;car=cars[8];Object.assign(car,at(-142,83,0));view=0;resume();
   message('Volta do Viaduto','Passe pelos oito portões verdes. O relógio começa na primeira passagem.');
 }
 function billboard(){
   const [chapter,title]=[mission(),missions[mission()]||'Mundo livre'];
   $('#chapter').textContent=(tour?'Prova':step===12?'Baixo Farol':'Missão 0'+(chapter+1))+'   /   '+['23h','02h','05h'][day];
   $('#mission').textContent=tour?'Volta do Viaduto':title;
   let todo=steps[step][1];
   if(step===3&&parking)todo=car===cars[1]?'Manobre a perua até a vaga '+parking+' de 2.':'Volte à perua para terminar as manobras.';
   if(step===4&&car!==cars[1])todo='Volte à perua amarela.';
   if(step===7)todo=!car?'Pegue um carro para seguir o prata.':lost?'Aproxime-se do sedã.':!following?'Aproxime-se do sedã prata.':'Acompanhe o prata, sem perdê-lo de vista.';
   if(step===12)todo=count()<6?'Grave os sons do bairro.  '+count()+' / 6':'Faixa completa! Explore o bairro.';
   $('#todo').textContent=tour?'Portão '+tour+'/8  ·  '+raceTime.toFixed(1)+' s':hot?'Despiste a polícia.':todo;
   if(trip){
     $('#chapter').textContent='Trabalho   /   R$ '+(data.cash||0);
     $('#mission').textContent='Última corrida';
     $('#todo').textContent='Destino: '+trip[1]+'. Pare no círculo verde.';
   }
   $('#alert').hidden=!hot;
   if(hot)$('#alert').textContent=caught?'Captura em '+Math.ceil(4-caught)+' s':'Alerta '+hot+'  •  Busca '+Math.ceil(search)+' s';
   $('#where').textContent=names[blockAt(hero().x,hero().z)];
   $('#speed').hidden=!car;$('#speed strong').textContent=car?Math.round(Math.abs(car.speed)*3.6):'';
   $('#keys').textContent=car?'WASD  Dirigir   ·   F  Sair   ·   M  Mapa':'WASD  Andar   ·   Shift  Correr   ·   M  Mapa';
   $('#jump').textContent=car?'Frear':'Pular';$('#getin').textContent=car?'Sair':'Carro';
   let hint='';
   if(!tour&&!trip){
     const target=goal(),g=hero(),area=target&&distance(g,target)<(car?9:5.4);
     if(!hot&&area&&step!==7&&!parking&&step<12&&!(step===4&&car!==cars[1]))hint=(touching()?'Ação':'E')+'   ·   '+steps[step][2];
     else if(!hot&&samples.some((s,i)=>!has(i)&&distance(s,g)<6))hint=(touching()?'Ação':'E')+'   ·   Gravar som';
     else if(!car&&closeToCar())hint=(touching()?'Carro':'F')+'   ·   Entrar no veículo';
     else if(step===12&&distance(fm,g)<10)hint=(touching()?'Ação':'E')+'   ·   Rever final';
   }
   $('#prompt').textContent=hint;
 }

 function drawMap(big=false){
   const c=big?$('#map'):$('#mini'),ctx=c.getContext('2d'),w=c.width,h=c.height,p=hero(),t=goal();
   const k=big?2.93:3.25;
   const ox=w/2-(big?0:p.x*k),oy=h/2-(big?0:p.z*k),X=x=>ox+x*k,Y=z=>oy+z*k;
   ctx.fillStyle='#18172c';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#41415f';ctx.fillRect(X(-150),Y(-114),300*k,228*k);
   for(let j=0;j<12;j++){
     const x=-108+j%4*72,z=-72+Math.floor(j/4)*72;
     ctx.fillStyle=j===5?'#246058':'#24243e';ctx.fillRect(X(x-29),Y(z-29),58*k,58*k);
     if(j===1||j===5){ctx.fillStyle='#515277';ctx.fillRect(X(-26),Y(z-29),8*k,58*k)}
   }
   function line(path,c,width){
     ctx.beginPath();ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=c;
     for(const node of path)ctx.lineTo(X(node.x),Y(node.z));ctx.stroke();
   }
   function circle(pos,r,col){
     ctx.beginPath();ctx.arc(X(pos.x),Y(pos.z),r,0,2*pi);ctx.fillStyle=col;ctx.fill();ctx.strokeStyle='#121224';ctx.lineWidth=2;ctx.stroke();
   }
   ctx.textAlign='center';ctx.font='700 23px Barlow, Arial';ctx.fillStyle='#c6c4da';
   if(big){
     for(let j=0;j<12;j++){
       const x=-108+j%4*72,z=-72+Math.floor(j/4)*72;
       ctx.fillText(names[j],X(x),Y(z),144);
     }
   }
   for(const z of [-23,-49]){ctx.fillStyle='#8f789a';ctx.fillRect(X(-14),Y(z-1),28*k,2*k)}
   if(t){line([p,...route,t],hot?'#ff9069':'#caff51',5);circle(t,11,'#d4ff60')}
   cars.forEach(c=>{if(c.model.visible&&c!==car)circle(c,6,'#fff7e0')});
   samples.forEach((s,i)=>{if(!has(i))circle(s,7,'#71eafa')});
   for(let i=0;i<hot;i++)circle(patrol[i],10,'#ff415c');
   ctx.save();ctx.translate(X(p.x),Y(p.z));ctx.rotate(car?car.yaw:view);ctx.fillStyle='#fff';ctx.strokeStyle='#111027';ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(15,15);ctx.lineTo(0,9);ctx.lineTo(-15,15);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#fff';ctx.font='bold 25px Barlow, Arial';ctx.fillText('N',w-26,33);
 }
 function mapMenu(){
   freeze();menuOpen=true;
   options('Baixo Farol  /  '+names[blockAt(hero().x,hero().z)],'Mapa do bairro','Verde indica a rota. Branco marca os carros e azul, os sons para gravar.',[['Voltar ao jogo',resume],['Pausa',pause]],resume,true);
   drawMap(true);
 }
 function pause(){
   if(!active)return;
   freeze();menuOpen=true;
   const text=(tour?'Volta do Viaduto':missions[mission()]||'Mundo livre')+'   ·   R$ '+(data.cash||0)+'   ·   '+count()+'/6 sons'+(data.best?'   ·   Recorde '+data.best.toFixed(1)+' s':'');
   const buttons=[['Continuar',resume],['Mapa',mapMenu],['Como jogar',()=>instructions(pause)]];
   if(trip||tour)buttons.push([trip?'Sair da viagem':'Sair da prova',()=>{reset(step);resume()}]);
   else{
     buttons.push(['Reiniciar etapa',()=>{reset(step===10?9:step===4?3:step);resume()}]);
     if(step!==7&&!hot&&!parking)buttons.push(['Volta do Viaduto',startTour],['Trabalhos e oficina',jobs]);
     if(step===12&&!hot)buttons.push(['Mudar horário',()=>{light((day+1)%3);resume()}],['Rever final',choose]);
   }
   buttons.push(['Novo jogo',()=>options('Reiniciar campanha','Recomeçar?','O progresso desta campanha será substituído. Os sons encontrados e o melhor tempo ficam salvos.',[
     ['Cancelar',pause],['Recomeçar',()=>{data={step:0,discs:data.discs||0,best:data.best||0};reset(0);checkpoint();resume()}]
   ],pause)],['Menu inicial',()=>{active=false;backHome()}]);
   options('Fuga FM  /  99,5 MHz','Pausa',text,buttons,resume);
 }
 $('#pause').onclick=pause;$('#radar').onclick=mapMenu;
 function action(code){
   if(!playing)return;
   if(code==='KeyE')interact();
   if(code==='KeyF'&&!tour&&!trip)vehicleAction();
   if(code==='Space'&&!car&&air===0)vy=6.8;
   if(code==='Escape'||code==='KeyP')pause();
   if(code==='KeyM')mapMenu();
   if(code==='KeyR')message('99,5 MHz',sound.toggleRadio()?'Rádio ligada.':'Rádio desligada.',2);
   if(code==='KeyH'&&car)sound.cue('horn');
 }
 window.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
   if(!playing){
     if(menuOpen&&e.code==='KeyM'&&!$('#map').hidden){$('#modal').hidden=true;resume()}
     return;
   }
   if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyM','KeyF','KeyE'].includes(e.code))e.preventDefault();
   if(!e.repeat){keys.add(e.code);action(e.code)}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{if(playing)pause()});
 document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden)pause()});
 for(const b of document.querySelectorAll('[data-action]')){
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.action);action(b.dataset.action)};
   b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>keys.delete(b.dataset.action);
 }
 const area=$('#stick');
 function joy(e){
   const r=area.getBoundingClientRect();
   const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),len=Math.max(36,Math.hypot(x,y));
   stick.x=x/len;stick.y=y/len;
   $('#stick i').style.transform='translate('+stick.x*36+'px,'+stick.y*36+'px)';
 }
 area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);joy(e)};
 area.onpointermove=e=>{if(area.hasPointerCapture(e.pointerId))joy(e)};
 area.onpointerup=area.onpointercancel=area.onlostpointercapture=()=>{stick.x=stick.y=0;$('#stick i').style.transform=''};
 const el=$('#scene');let px=0,py=0;
 el.onpointerdown=e=>{if(playing){drag=e.pointerId;px=e.clientX;py=e.clientY;el.setPointerCapture(drag)}};
 el.onpointermove=e=>{
   if(playing&&drag===e.pointerId){
     view+=(e.clientX-px)*.006;pitch=clamp(pitch+(e.clientY-py)*.004,.115,.99);px=e.clientX;py=e.clientY;
   }
 };
 el.onpointerup=el.onlostpointercapture=()=>{drag=0};
 el.oncontextmenu=e=>e.preventDefault();
 function moveModel(m,v){
   m.position.set(v.x,floorY(v.z)+.087,v.z);
   m.rotation.set(slope(v.z),-v.yaw,0,'XYZ');
 }
 function collision(x,z,r,driving){
   if(roads.hit(x,z,r,driving,driving?0:air))return true;
   for(const c of cars){
     if(!c.model.visible||c===car)continue;
     const dx=x-c.x,dz=z-c.z;
     const a=Math.cos(c.yaw),b=Math.sin(c.yaw);
     if(Math.abs(dx*a+dz*b)<1.24+r&&Math.abs(-dx*b+dz*a)<2.47+r)return true;
   }
   return false;
 }
 function move(dt){
   const key=k=>Number(keys.has(k));
   let f=clamp(key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-stick.y,-1,1);
   let s=clamp(key('KeyD')-key('KeyA')+stick.x,-1,1);
   let a=key('ArrowRight')-key('ArrowLeft');
   if(car){
     s=clamp(s+a,-1,1);
     const brake=key('Space');
     const accel=f*car.speed<0?21:car.id===1?8.5:12.8;
     const limit=car.id===1?15:car.id===2?23:19.44;
     car.speed=clamp(car.speed+accel*f*dt,-8.4,limit);
     let slow=brake?31:Math.abs(f)<.09?6:1.8;
     car.speed-=Math.sign(car.speed)*Math.min(Math.abs(car.speed),dt*slow);
     const angle=car.yaw+s*dt*(brake?3.25:2.17)*clamp(car.speed/3,-1,1);
     const test=(x,z,theta)=>{
       for(const dir of [-1.14,0,1.14])
         if(collision(x+Math.sin(theta)*dir,z-Math.cos(theta)*dir,1.37,true))return true;
       return false;
     };
     if(!test(car.x,car.z,angle))car.yaw=angle;
     let nx=car.x+Math.sin(car.yaw)*dt*car.speed,nz=car.z-Math.cos(car.yaw)*dt*car.speed;
     if(test(nx,nz,car.yaw)){
       if(trip&&Math.abs(car.speed)>2)flawless=false;
       if(Math.abs(car.speed)>12)sound.cue('bad');
       car.speed*=-.18;
     }else{car.x=nx;car.z=nz}
     if(!drag)view+=turn(view,car.yaw)*Math.min(1,5*dt);
   }else{
     view+=dt*2.65*a;
     const norm=Math.max(1,Math.hypot(f,s));
     f/=norm;s/=norm;
     const run=key('ShiftLeft')||key('ShiftRight')||Math.hypot(stick.x,stick.y)>.85;
     const speed=(run?9.35:5.55)*dt;
     const dx=(Math.sin(view)*f+Math.cos(view)*s)*speed,dz=(Math.sin(view)*s-Math.cos(view)*f)*speed;
     moving=Math.hypot(f,s);
     if(moving>.05){
       player.yaw+=turn(player.yaw,view+Math.atan2(s,f))*Math.min(1,16*dt);
       if(!collision(player.x+dx,player.z,.51,false))player.x+=dx;
       if(!collision(player.x,player.z+dz,.51,false))player.z+=dz;
       walkTime+=dt*(run?13:9);
     }
     vy-=18*dt;air=Math.max(0,air+vy*dt);
     if(!air)vy=0;
   }
 }
 function update(dt){
   sim+=dt;subTime-=dt;routeDelay-=dt;
   if(subTime<=0)$('#sub').hidden=true;
   move(dt);ai(dt);if(!playing)return;
   if(trip)taxi();
   if(step===7&&!tour&&!trip)tail(dt);
   if(parking&&car===cars[1]&&distance(car,goal())<4){
     if(parking===1){parking=2;sound.cue();routeDelay=0}
     else {advance(4);message('Cida','Está liberada! Volte com a perua para a oficina.')}
   }
   if(tour){
     if(tour>1)raceTime+=dt;
     if(distance(car,goal())<6.1){
       tour++;routeDelay=0;sound.cue();
       if(tour>gates.length){
         const prize=raceTime<70?120:80;data.best=Math.min(data.best||Infinity,raceTime);earn(prize);
         dialog('Volta do Viaduto','Linha de chegada',raceTime.toFixed(1)+' segundos. Melhor tempo de '+data.best.toFixed(1)+' s. Prêmio de R$ '+prize+'.',[
           ['Voltar à história',()=>{reset(step);resume()}],['Correr de novo',startTour]
         ]);
       }
     }
   }
   for(const t of traffic){
     const b=t.pts[t.k],a=facing(t,b);
     if(distance(t,hero())>5.6){
       const nx=t.x+Math.sin(a)*dt*7,nz=t.z-Math.cos(a)*dt*7;
       if(!cars.some(c=>c.model.visible&&distance(c,at(nx,nz))<4.3)){t.x=nx;t.z=nz}
     }
     t.yaw+=turn(t.yaw,a)*Math.min(1,dt*7);
     if(distance(t,b)<.5)t.k=(t.k+1)%t.pts.length;
   }
 }
 const projected=new T.Vector3();
 function render(){
   const h=hero();
   avatar.visible=!car;
   if(!car){
     avatar.position.set(h.x,floorY(h.z)+.09+air,h.z);avatar.rotation.y=-player.yaw;
     avatar.userData.pose(walkTime,moving,air>.04);
   }
   for(const v of [...cars,...traffic])moveModel(v.model,v);
   bystanders.forEach((p,i)=>{
     const k=i>8?Math.sin(sim*.49+i)*2:0;
     p.model.position.set(p.x+k,floorY(p.z)+.081,p.z);
     p.model.rotation.y=i>8?Math.cos(sim*.49+i)>0?-pi/2:pi/2:-p.yaw;
     p.model.userData.pose(sim*4+i,i>8?.42:.034);
   });
   const follow=car?12.4:7.3,base=floorY(h.z)+(car?2.2:1.62+air*.58);
   let dist=follow;
   for(let r=.6;r<follow;r+=.36){
     const x=h.x-Math.sin(view)*r,z=h.z+Math.cos(view)*r;
     if(roads.hit(x,z,.23,false,base-floorY(z)+r*pitch)){dist=Math.max(.6,r-.13);break}
   }
   const x=h.x-Math.sin(view)*dist,z=h.z+Math.cos(view)*dist;
   camera.position.set(x,Math.max(floorY(z)+.84,base+dist*pitch),z);
   camera.lookAt(h.x+Math.sin(view)*dist*.45,base+.12,h.z-Math.cos(view)*dist*.45);
   town.sky.position.copy(camera.position);
   const target=goal();
   ring.visible=bead.visible=!!target;
   $('#bearing').hidden=!target||distance(h,target)<5;
   if(target){
     const y=floorY(target.z);
     ring.position.set(target.x,y+.147,target.z);ring.rotation.x=-pi/2+slope(target.z);
     ring.scale.setScalar(tour?2.2:1);
     bead.position.set(target.x,y+3.1+.24*Math.sin(sim*3),target.z);bead.rotation.y=sim*1.5;
     camera.updateMatrixWorld();
     projected.copy(bead.position).project(camera);
     const el=$('#bearing');
     const delta=turn(view,facing(h,target));
     const sx=projected.z>1?(delta>0?.94:.06):clamp(.5+projected.x*.5,.068,.93);
     const sy=projected.z>1?.58:clamp(.47-projected.y*.5,.266,.78);
     el.style.left=sx*100+'%';el.style.top=sy*100+'%';
     el.querySelector('span').textContent=(projected.z>1?(delta>0?'↻ ':'↺ '):'')+Math.ceil(distance(h,target))+' m';
   }
   pickups.forEach((m,i)=>{const s=samples[i];m.visible=!has(i);m.position.set(s.x,floorY(s.z)+1.4+.21*Math.cos(sim*2+i),s.z);m.rotation.y=sim});
   if(routeDelay<=0){
     route=target?(car?roads.drive:roads.walk)(h,target):[];routeDelay=.28;
   }
   billboard();drawMap();sound.fx(car?.speed??null,hot,sim);
   renderer.render(scene,camera);
 }
 let last=performance.now();
 function tick(now){
   requestAnimationFrame(tick);
   if(!playing)return;
   let dt=Math.min(.1,(now-last)/1000);last=now;
   while(dt>0&&playing){const t=Math.min(dt,1/60);update(t);dt-=t}
   if(playing)render();
 }
 requestAnimationFrame(tick);
 return {start,sound};
}
