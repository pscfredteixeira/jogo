const $=s=>document.querySelector(s);
const start=$('#start'), modal=$('#modal'),home=$('#home');
let game,dialogBack,enabled=true,starting=false;
const memory='fuga-fm.bf.v1';
let record;
try{record=JSON.parse(localStorage.getItem(memory))}catch{}
if(!record||!Number.isInteger(record.step)||record.step<0||record.step>12)record={step:0};
function save(state){
 record={...state};
 try{localStorage.setItem(memory,JSON.stringify(record));return true}catch{return false}
}
function menu(label){
 start.disabled=false;start.querySelector('span').textContent=label||(record.step?'Continuar':'Jogar');
}
function options(kicker,title,copy,rows,back,map=false){
 dialogBack=back;
 $('#kicker').textContent=kicker;$('#heading').textContent=title;
 $('#body').textContent=copy;
 $('#map').hidden=!map;
 const root=$('#choices');root.replaceChildren();
 rows.forEach(([label,cmd])=>{
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{modal.hidden=true;dialogBack=null;cmd()};root.append(b);
 });
 modal.hidden=false;root.firstChild.focus({preventScroll:true});
}
function instructions(back){
 options('Controles','Como jogar','', [['Voltar',back]],back);
 const dl=document.createElement('dl');
 const entries=matchMedia('(pointer:coarse),(max-width:720px)').matches?[
 ['Disco esquerdo','Arraste para caminhar. Ao dirigir, suba para acelerar e mova para os lados para virar.'],
 ['Câmera','Arraste o cenário com o outro dedo.'],
 ['Ação','Fale com as pessoas e use o marcador verde.'],
 ['Carro','Entre e saia perto de um veículo parado.'],
 ['Radar','Toque para ver o bairro e a rota.']]:[
 ['W A S D','Andar ou dirigir. S freia e dá ré.'],['Mouse','Arraste para olhar ao redor. Use também as setas laterais.'],
 ['Shift / Espaço','Correr e pular. Espaço freia o carro.'],['E','Interagir no marcador verde.'],['F','Entrar ou sair de um veículo parado.'],
 ['M / Esc','Ver o mapa ou pausar a partida.'],['R / H','Ligar a rádio ou buzinar.']];
 for(const [key,desc] of entries){
   for(const [tag,value] of [['dt',key],['dd',desc]]){
     const el=document.createElement(tag);el.textContent=value;dl.append(el);
   }
 }
 $('#body').append(dl,'A linha verde do mapa indica um caminho. Você pode escolher outra rota.');
}
function error(e){
 console.error(e);starting=false;home.hidden=false;$('#hud').hidden=true;menu('Tentar de novo');
 $('#loaderror').textContent='Não foi possível iniciar o 3D. Confira a conexão e a aceleração gráfica do navegador e tente novamente.';
}
$('#sound').onclick=()=>{
 enabled=!enabled;$('#sound').classList.toggle('mute',!enabled);
 $('#sound').setAttribute('aria-label',enabled?'Desligar som':'Ligar som');
 game?.sound.mute(enabled);
};
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true;
$('#fullscreen').onclick=()=>{
 (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
};
function backHome(){
 home.hidden=false;$('#hud').hidden=true;$('#pause').hidden=true;modal.hidden=true;menu();start.focus();
}
$('#controls').onclick=()=>instructions(backHome);
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(!modal.hidden){
   if(e.key==='Escape'&&dialogBack){e.preventDefault();const back=dialogBack;modal.hidden=true;dialogBack=null;back()}
   return;
 }
 if(!home.hidden&&e.key==='Enter'&&document.activeElement===document.body)start.click();
});
async function launch(){
 if(starting)return;
 starting=true;start.disabled=true;start.querySelector('span').textContent='Entrando…';
 try{
   if(!game){
     const mod=await import('./jogo.js');
     await document.fonts.load('italic 700 24px Barlow');
     game=mod.build({save,options,backHome,instructions,$});
   }
   game.sound.mute(enabled);game.sound.enable();
   game.start(record);home.hidden=true;$('#hud').hidden=false;$('#pause').hidden=false;
   starting=false;menu();
 }catch(e){error(e)}
}
start.onclick=launch;
menu();
