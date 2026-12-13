(function(){
const get=id=>document.getElementById(id);
function tick(){
 const now=new Date(), year=now.getFullYear()+(now.getMonth()===11&&now.getDate()>25?1:0);
 const left=Math.max(0,Math.ceil((new Date(year,11,25)-now)/1000));
 get('date').textContent='December 25, '+year;
 if(!left)get('title').textContent='Merry Christmas!';
}
tick();setInterval(tick,1000);
function tree(layer,x,y,k){
 const t=document.createElementNS('http://www.w3.org/2000/svg','use');
 t.setAttribute('href','#fir');t.setAttribute('transform','translate('+x+' '+(y-150*k)+') scale('+k+')');get(layer).append(t);
}
for(let x=0;x<1480;x+=23)tree('far',x,255-Math.abs(720-x)*.09,.26+.28*Math.abs(Math.sin(x)));
for(let x of [5,105,202,306,380,455,503,720,970,1060,1140,1250,1350,1430])tree('near',x,284+18*Math.sin(x),x===720?.37:.55+Math.abs(720-x)/670+.33*Math.cos(x));
for(let i=0;i<85;i++){
 const f=document.createElement('i');
 f.style.cssText='left:'+Math.random()*100+'%;width:'+(2+Math.random()*4)+'px;animation-duration:'+(8+Math.random()*14)+'s;animation-delay:-'+Math.random()*24+'s';
 get('flakes').append(f);
}
function snow(on){
 get('flakes').hidden=!on;get('snowToggle').setAttribute('aria-pressed',String(on));get('snowToggle').textContent='❄  Snow '+(on?'on':'off');
}
snow(!matchMedia('(prefers-reduced-motion: reduce)').matches);
get('snowToggle').onclick=()=>snow(get('flakes').hidden);
})();
