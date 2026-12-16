const $=s=>document.querySelector(s);
const snow=$('#snow');
function toggle(on){
 if(!snow)return;
 document.body.classList.toggle('snowing',on);
 snow.setAttribute('aria-pressed',on);
}
toggle(!matchMedia('(prefers-reduced-motion: reduce)').matches);
if(snow)snow.onclick=()=>toggle(snow.getAttribute('aria-pressed')!=='true');
const notes=[
'Merry Christmas!|I hope you get the corner piece with the extra icing, a seat by the lights, and a laugh so good you forget what started it.',
'Believe in yourself|Remember something you can do now that once seemed impossible? That was you, learning a little at a time. Give yourself that same chance again.',
'You look awesome|Yes, even in mismatched socks. And that smile you get when you’re talking about something you love? That’s the best part.',
'You’re doing a great job|Think of one thing you handled this week that took real effort. Even if nobody else saw it, you know what it took. Give yourself some credit.',
'A wish for you|May someone remember your favorite song, save you the last cookie, and ask how you are with plenty of time to hear the answer.',
'You can start small|A whole blank page can be scary. One wonderfully messy sentence is enough for today. I’m cheering for that sentence.',
'Your kindness travels|A simple “come sit with us” can turn a lonely lunch into the best part of someone’s day. Keep making room for people.',
'Rest easy|Even the elves put their feet up. Leave a little space in your day for a warm blanket and absolutely nothing on the schedule.',
'Stay wonderfully you|The songs you play on repeat, the odd facts you remember, the jokes that make you laugh first. Those are the details worth keeping.',
'A little Christmas magic|I hope you catch the lights coming on just as the sky turns blue. For one minute, let the whole evening belong to you.',
'You’re allowed to learn|If today was your first try, be as kind to yourself as you would be to a friend on theirs.',
'Make a wish|Pick one wish you’ve been too shy to say out loud. Write it somewhere safe. It deserves a place outside your head.',
'Your pace is fine|December can feel like a race. You can walk, stop to admire the lights, and still get where you’re going.',
'Here’s to your courage|Sometimes brave sounds like a quiet “Can you help me?” If those are the words you need today, they’re good ones.',
'Keep that laugh|I hope something so silly happens today that you start laughing all over again when you try to explain it.',
'You deserve a little joy|Use the fancy mug on an ordinary morning. Put on your favorite song twice. You’re a good enough reason to make today special.',
'A fresh start|One awkward moment doesn’t get to write the rest of your story. Turn the page whenever you’re ready.',
'Your ideas matter|That idea you almost kept to yourself might be the one that gets everyone excited. I hope you give it a voice.',
'A quiet Christmas wish|If the holidays feel a little heavy, I hope you find a quiet corner, a familiar voice, and room to feel exactly how you feel.',
'Look how far you’ve come|Think back to last December. What feels a little easier now? That’s a piece of your progress worth celebrating.',
'You belong here|You can be the quiet one at the table and still be a lovely part of the evening. There’s no performance required.',
'Keep being curious|Follow one of those little “I wonder…” thoughts today. It might lead to a new favorite thing.',
'Three cheers for you|For showing up. For trying again. And for every time you made someone’s day a little easier without making a fuss about it.',
'With love from the North Pole|May the new year bring you a friend who gets your jokes, a hobby that makes time fly, and a hundred little reasons to smile.'
];
if($('#grid')){
 const clock=$('#clock'),grid=$('#grid'),dialog=$('dialog');
 function tick(){
 if(!clock)return;
 const now=new Date(),year=now.getFullYear()+Number(now.getMonth()===11&&now.getDate()>25);
 const t=Math.ceil((new Date(year,11,25)-now)/1000);
 clock.textContent=t<=0?'Merry Christmas':Math.floor(t/86400)+'d '+[3600,60,1].map((n,i)=>String(Math.floor(t/n)%(i?60:24)).padStart(2,'0')).join(':')+' until Christmas';
 }
 tick();setInterval(tick,1000);
 const key='north-pole-greetings-v1';
 const opened=Array(notes.length).fill(null),buttons=[];
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved))opened.forEach((_,i)=>{
   const id=saved[i];
   if(Number.isInteger(id)&&notes[id]&&!opened.includes(id))opened[i]=id;
  });
 }catch{}
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 let last=-1;
 function label(i){
  const read=opened[i]!==null;
  buttons[i].classList.toggle('read',read);
  buttons[i].setAttribute('aria-label',(read?'Reopen':'Open')+' letter '+(i+1));
 }
 function reveal(i){
  if(!Number.isInteger(i))return;
  if(opened[i]===null){
   opened[i]=pick(notes.map((_,id)=>id).filter(id=>!opened.includes(id)));
   try{localStorage.setItem(key,JSON.stringify(opened))}catch{}
   label(i);
  }
  last=i;
  const [title,message]=notes[opened[i]].split('|');
  const day=$('#day'),h=dialog&&dialog.querySelector('h2'),p=dialog&&dialog.querySelector('p');
  if(day)day.textContent='✦  Letter '+(i+1)+' of '+notes.length+'  ✦';
  if(h)h.textContent=title;
  if(p)p.textContent=message;
  if(dialog&&!dialog.open)dialog.showModal();
 }
 notes.forEach((_,i)=>{
  const b=document.createElement('button');
  buttons.push(b);b.textContent=i+1;label(i);
  b.onclick=()=>reveal(i);
  grid.append(b);
 });
 function surprise(){
  const all=opened.map((_,i)=>i);
  const fresh=all.filter(i=>opened[i]===null);
  const pool=fresh.length?fresh:all.filter(i=>i!==last);
  reveal(pick(pool.length?pool:all));
 }
 const surpriseBtn=$('#surprise'),anotherBtn=$('#another');
 if(surpriseBtn)surpriseBtn.addEventListener('click',surprise);
 if(anotherBtn)anotherBtn.addEventListener('click',surprise);
}
