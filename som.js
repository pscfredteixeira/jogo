// Pequeno sequenciador local. O áudio só é ligado após um gesto do jogador.
export function studio(){
 let ac,master,motor,engine,bus,clock,step=0,buffer;
 let soundOn=true,radio=true,mode=0;
 function note(f,t,d,v,type='sine',slide=0){
   if(!ac||!soundOn)return;
   const o=type==='noise'?ac.createBufferSource():ac.createOscillator();
   if(type==='noise')o.buffer=buffer;
   else{
     o.type=type;o.frequency.setValueAtTime(f,t);
     if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
   }
   const g=ac.createGain();
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.009);
   g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g).connect(master);o.start(t);o.stop(t+d+.01);
 }
 function sequence(){
   if(!ac||ac.state!=='running')return;
   if(clock<ac.currentTime-.2)clock=ac.currentTime;
   while(clock<ac.currentTime+.15){
     const t=clock,i=step%16;
     if(soundOn&&radio){
       const root=[[55,65.41,49,41.2],[55,49,65.41,73.42],[65.41,82.41,73.42,49]][mode][Math.floor(step/16)%4];
       if(i%4===0)note(146,t,.28,.24,'sine',35);
       if(i===4||i===12)note(0,t,.119,.075,'noise');
       if(i%4===2)note(0,t,.057,.045,'noise');
       if([1,3,6,10,11,14].includes(i))note(root*((i===3||i===11)?2:1),t,.235,.109,'triangle');
       if([2,5,8,12,14].includes(i))note(root*[8,9,12,15,12,18,9,6][Math.floor(i/2)],t,.29,.024,'sine');
     }
     step++;clock+=60/[118,127,110][mode]/4;
   }
 }
 function enable(){
   if(!window.AudioContext)return;
   if(!ac){
     try{ac=new AudioContext()}catch{return}
     master=ac.createGain();master.gain.value=soundOn?.49:0;master.connect(ac.destination);
     motor=ac.createOscillator();motor.type='triangle';engine=ac.createGain();engine.gain.value=0;
     motor.connect(engine).connect(master);motor.start();
     buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*.3),ac.sampleRate);
     const data=buffer.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
     clock=ac.currentTime+.06;setInterval(sequence,62);
   }
   ac.resume().catch(()=>{});
 }
 function cue(kind='ok'){
   if(!ac)return;
   const tones={ok:[493,659,988],posto:[440,550,550],terminal:[440,550,330],bad:[294,196],horn:[289,291]};
   (tones[kind]||tones.ok).forEach((hz,i)=>note(hz,ac.currentTime+.03+i*.159,.33,.136,'triangle'));
 }
 function say(line){
   if(!soundOn||!('speechSynthesis' in window))return;
   const v=speechSynthesis.getVoices().find(o=>o.localService&&/pt[-_]BR/i.test(o.lang));
   if(!v)return;
   const msg=new SpeechSynthesisUtterance(line);msg.voice=v;msg.lang='pt-BR';msg.rate=1.04;
   speechSynthesis.cancel();speechSynthesis.speak(msg);
 }
 return {enable,cue,say,track(n){mode=n},toggleRadio(){return radio=!radio},
   mute(on){soundOn=on;if(master)master.gain.value=on?.49:0;if(!on)window.speechSynthesis?.cancel()},
   pause(){ac?.suspend().catch(()=>{});window.speechSynthesis?.cancel()},
   fx(speed,hot,t){
     if(!ac)return;
     engine.gain.setTargetAtTime(speed===null?0:.085,ac.currentTime,.085);
     motor.frequency.setTargetAtTime(47+Math.abs(speed||0)*5.3,ac.currentTime,.1);
     if(hot&&(!bus||t>bus)){bus=t+.69;note(508,ac.currentTime,.31,.08,'sine',815);note(815,ac.currentTime+.32,.32,.079,'sine',508)}
   }
 };
}
