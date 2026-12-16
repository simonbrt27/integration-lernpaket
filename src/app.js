(function(){
"use strict";
var nojs=document.getElementById('nojs'); if(nojs) nojs.style.display='none';
function $(id){return document.getElementById(id);}
function css(name){return getComputedStyle(document.documentElement).getPropertyValue(name).trim();}
function fmt(v,d){ if(!isFinite(v)) return '–'; d=d==null?6:d; var s=Number(v).toFixed(d); s=s.replace(/\.?0+$/,''); if(s==='-0') s='0'; return s.replace('.',','); }

/* ---------- Countdown ---------- */
(function(){
  var el=$('countdown'); if(!el) return;
  var now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var target=new Date(2026,11,17);
  var d=Math.round((target-today)/864e5);
  if(d>1) el.textContent='Noch '+d+' Tage bis zur HÜ';
  else if(d===1) el.textContent='Morgen ist die HÜ: Probe-HÜ schreiben!';
  else if(d===0) el.textContent='Heute ist HÜ. Viel Erfolg!';
})();

/* ---------- Ausdrucks-Parser (sicher, ohne eval) ---------- */
var NAMES=['sqrt','sin','cos','tan','exp','abs','log','ln','pi','x','e'];
var FUN={sqrt:Math.sqrt,sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,abs:Math.abs,ln:Math.log,log:Math.log};
function tokenize(s){
  s=String(s).toLowerCase().replace(/[·×]/g,'*').replace(/[−–]/g,'-').replace(/π/g,'pi').replace(/²/g,'^2').replace(/³/g,'^3').replace(/√/g,'sqrt');
  var t=[],i=0;
  while(i<s.length){
    var c=s[i];
    if(/\s/.test(c)){i++;continue;}
    if(/[0-9.,]/.test(c)){var j=i;while(j<s.length&&/[0-9.,]/.test(s[j]))j++;var n=s.slice(i,j).replace(',','.');if(isNaN(parseFloat(n))||(n.split('.').length>2))throw new Error('Zahl „'+s.slice(i,j)+'“ ungültig');t.push({k:'num',v:parseFloat(n)});i=j;continue;}
    if(/[a-z]/.test(c)){var j2=i;while(j2<s.length&&/[a-z]/.test(s[j2]))j2++;var w=s.slice(i,j2),p=0;
      while(p<w.length){var found=null;for(var q=0;q<NAMES.length;q++){if(w.substr(p,NAMES[q].length)===NAMES[q]){found=NAMES[q];break;}}
        if(!found)throw new Error('Unbekannt: „'+w.slice(p)+'“');t.push({k:'name',v:found});p+=found.length;}
      i=j2;continue;}
    if('+-*/^()'.indexOf(c)>=0){t.push({k:c});i++;continue;}
    throw new Error('Zeichen „'+c+'“ nicht erlaubt');
  }
  return t;
}
function compile(src){
  if(!String(src).trim()) throw new Error('Leere Eingabe');
  var t=tokenize(src),p=0;
  function peek(){return t[p];}
  function isAtomStart(k){return k&&(k.k==='num'||k.k==='name'||k.k==='(');}
  function expr(){var a=term();while(peek()&&(peek().k==='+'||peek().k==='-')){var op=t[p++].k,b=term();a=(function(a,b,op){return op==='+'?function(x){return a(x)+b(x);}:function(x){return a(x)-b(x);};})(a,b,op);}return a;}
  function term(){var a=unary();for(;;){var k=peek();
      if(k&&(k.k==='*'||k.k==='/')){p++;var b=unary();a=(function(a,b,op){return op==='*'?function(x){return a(x)*b(x);}:function(x){return a(x)/b(x);};})(a,b,k.k);}
      else if(isAtomStart(k)){var b2=power();a=(function(a,b){return function(x){return a(x)*b(x);};})(a,b2);}
      else break;}return a;}
  function unary(){var k=peek();if(k&&k.k==='-'){p++;var a=unary();return function(x){return -a(x);};}if(k&&k.k==='+'){p++;return unary();}return power();}
  function power(){var b=atom();if(peek()&&peek().k==='^'){p++;var e=unary();return function(x){return Math.pow(b(x),e(x));};}return b;}
  function atom(){var k=t[p++];if(!k)throw new Error('Ausdruck endet zu früh');
    if(k.k==='num'){var v=k.v;return function(){return v;};}
    if(k.k==='('){var a=expr();if(!peek()||peek().k!==')')throw new Error('Klammer „)“ fehlt');p++;return a;}
    if(k.k==='name'){
      if(k.v==='x')return function(x){return x;};
      if(k.v==='e')return function(){return Math.E;};
      if(k.v==='pi')return function(){return Math.PI;};
      var f=FUN[k.v],arg;
      if(peek()&&peek().k==='('){p++;arg=expr();if(!peek()||peek().k!==')')throw new Error('Klammer „)“ fehlt');p++;}
      else arg=power();
      return function(x){return f(arg(x));};}
    throw new Error('Unerwartetes Zeichen „'+k.k+'“');}
  var r=expr(); if(p<t.length) throw new Error('Unerwartet: „'+(t[p].v||t[p].k)+'“');
  return r;
}
function num(src){var f=compile(src),v=f(0);if(!isFinite(v))throw new Error('Grenze „'+src+'“ ist keine Zahl');return v;}

/* ---------- Canvas-Helfer ---------- */
function setupCanvas(cv){
  var dpr=window.devicePixelRatio||1, w=cv.clientWidth||800, h=Math.round(w*440/800);
  cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
  var ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
  return {ctx:ctx,w:w,h:h};
}
function niceStep(range){var r=range/6,p=Math.pow(10,Math.floor(Math.log10(r))),m=r/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
function drawAxes(ctx,W,H,X,Y,x0,x1,y0,y1,lx,ly){
  var fg=css('--muted'),grid=css('--line');
  ctx.lineWidth=1;ctx.font='12px -apple-system,Segoe UI,sans-serif';
  var sx=niceStep(x1-x0),sy=niceStep(y1-y0),v;
  ctx.strokeStyle=grid;ctx.fillStyle=fg;
  for(v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx){ctx.beginPath();ctx.moveTo(X(v),0);ctx.lineTo(X(v),H);ctx.stroke();if(Math.abs(v)>1e-9)ctx.fillText(fmt(v,3),X(v)+3,Math.min(H-4,Math.max(12,Y(0)+14)));}
  for(v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy){ctx.beginPath();ctx.moveTo(0,Y(v));ctx.lineTo(W,Y(v));ctx.stroke();if(Math.abs(v)>1e-9&&Y(v)>24)ctx.fillText(fmt(v,3),Math.min(W-40,Math.max(3,X(0)+4)),Y(v)-3);}
  ctx.strokeStyle=fg;ctx.lineWidth=1.5;
  if(y0<=0&&y1>=0){ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0));ctx.stroke();}
  if(x0<=0&&x1>=0){ctx.beginPath();ctx.moveTo(X(0),0);ctx.lineTo(X(0),H);ctx.stroke();}
  ctx.font='bold 14px -apple-system,Segoe UI,sans-serif';ctx.fillStyle=css('--fg');
  if(lx)ctx.fillText(lx,W-18,Math.min(H-8,Math.max(16,Y(0)-8)));
  if(ly)ctx.fillText(ly,Math.min(W-20,Math.max(6,X(0)+8)),16);
}
function integrate(f,a,b){
  var n=8000,h=(b-a)/n,s=f(a)+f(b),i,ok=isFinite(s);
  if(ok){for(i=1;i<n;i++){var y=f(a+i*h);if(!isFinite(y)){ok=false;break;}s+=(i%2?4:2)*y;}if(ok)return s*h/3;}
  n=20000;h=(b-a)/n;s=0;for(i=0;i<n;i++){s+=f(a+(i+.5)*h);}return s*h;
}

/* ---------- 2.1 Flächenbild u-v ---------- */
(function(){
  var cv=$('uvCanvas'); if(!cv) return;
  var P=[
    {u:function(t){return t;},du:function(){return 1;},v:function(t){return Math.exp(t);},dv:function(t){return Math.exp(t);},a:0,bmax:2,lu:'u = x',lv:'v = eˣ'},
    {u:function(t){return Math.log(t);},du:function(t){return 1/t;},v:function(t){return t;},dv:function(){return 1;},a:1,bmax:Math.E*1.4,lu:'u = ln x',lv:'v = x'},
    {u:function(t){return t;},du:function(){return 1;},v:function(t){return Math.sin(t);},dv:function(t){return Math.cos(t);},a:0,bmax:Math.PI/2,lu:'u = x',lv:'v = sin x'},
    {u:function(t){return t*t;},du:function(t){return 2*t;},v:function(t){return t;},dv:function(){return 1;},a:0,bmax:2,lu:'u = x²',lv:'v = x'}
  ];
  var sel=$('uvPreset'),sl=$('uvB'),out=$('uvOut'),bv=$('uvBval');
  function draw(){
    var p=P[+sel.value],r=setupCanvas(cv),ctx=r.ctx,W=r.w,H=r.h;
    var b=p.a+(p.bmax-p.a)*(0.03+0.97*sl.value/1000);
    bv.textContent=fmt(b,3);
    var vmax=p.v(p.bmax)*1.08,umax=p.u(p.bmax)*1.12,v0=-vmax*0.06,u0=-umax*0.08;
    var pad=6,X=function(v){return pad+(v-v0)/(vmax-v0)*(W-2*pad);},Y=function(u){return H-pad-(u-u0)/(umax-u0)*(H-2*pad);};
    ctx.clearRect(0,0,W,H);
    drawAxes(ctx,W,H,X,Y,v0,vmax,u0,umax,'v','u');
    var N=200,i,t,pts=[];for(i=0;i<=N;i++){t=p.a+(b-p.a)*i/N;pts.push([p.v(t),p.u(t)]);}
    var cA=css('--cA'),cB=css('--cB');
    ctx.globalAlpha=.35;
    ctx.fillStyle=cA;ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(0));pts.forEach(function(q){ctx.lineTo(X(q[0]),Y(q[1]));});ctx.lineTo(X(pts[N][0]),Y(0));ctx.closePath();ctx.fill();
    ctx.fillStyle=cB;ctx.beginPath();ctx.moveTo(X(0),Y(pts[0][1]));pts.forEach(function(q){ctx.lineTo(X(q[0]),Y(q[1]));});ctx.lineTo(X(0),Y(pts[N][1]));ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;
    ctx.strokeStyle=css('--fg');ctx.setLineDash([6,5]);ctx.lineWidth=1.2;ctx.strokeRect(X(0),Y(pts[N][1]),X(pts[N][0])-X(0),Y(0)-Y(pts[N][1]));ctx.setLineDash([]);
    ctx.strokeStyle=css('--fg');ctx.lineWidth=2.5;ctx.beginPath();pts.forEach(function(q,k){k?ctx.lineTo(X(q[0]),Y(q[1])):ctx.moveTo(X(q[0]),Y(q[1]));});ctx.stroke();
    ctx.fillStyle=css('--fg');ctx.beginPath();ctx.arc(X(pts[N][0]),Y(pts[N][1]),5,0,7);ctx.fill();
    ctx.font='13px -apple-system,sans-serif';ctx.fillText('(v(b) | u(b))',Math.min(W-90,X(pts[N][0])+8),Math.max(14,Y(pts[N][1])-8));
    var A=integrate(function(t){return p.u(t)*p.dv(t);},p.a,b),B=integrate(function(t){return p.du(t)*p.v(t);},p.a,b);
    var R=p.u(b)*p.v(b)-p.u(p.a)*p.v(p.a);
    out.innerHTML=p.lu+',  '+p.lv+',  von '+fmt(p.a,3)+' bis b = '+fmt(b,3)+'\n'+
      '<span class="cA">blau   ∫ u·v\' dx = '+fmt(A,4)+'</span>\n'+
      '<span class="cB">orange ∫ u\'·v dx = '+fmt(B,4)+'</span>\n'+
      'Summe            = '+fmt(A+B,4)+'\n'+
      '[u·v] von a bis b = '+fmt(R,4)+'   ✓ gleich';
  }
  sel.addEventListener('change',draw);sl.addEventListener('input',draw);window.addEventListener('resize',draw);draw();
})();

/* ---------- 2.2 Plotter / Flächenrechner ---------- */
(function(){
  var cv=$('arCanvas'); if(!cv) return;
  var PR=[
    ['Sa 5: x·eˣ auf [0; 1]','x*e^x','0','1','(x-1)*e^x'],
    ['Sa 6: x·cos x auf [0; π]','x*cos(x)','0','pi','x*sin(x)+cos(x)'],
    ['Sa 7: (x+1)·sin x auf [0; π/2]','(x+1)*sin(x)','0','pi/2','-(x+1)*cos(x)+sin(x)'],
    ['Beispiel 2: x·ln x auf [1; e]','x*ln(x)','1','e','x^2/2*ln(x)-x^2/4'],
    ['So 6: ln x auf [1; e]','ln(x)','1','e','x*ln(x)-x'],
    ['So 7: x²·ln x auf [1; e]','x^2*ln(x)','1','e','x^3/3*ln(x)-x^3/9'],
    ['Mo 5: x²·eˣ auf [0; 1]','x^2*e^x','0','1','e^x*(x^2-2x+2)'],
    ['Mo 7: eˣ·sin x auf [0; π]','e^x*sin(x)','0','pi','0.5*e^x*(sin(x)-cos(x))'],
    ['Di 6: sin(√x) auf [0; π²]','sin(sqrt(x))','0','pi^2','2*sin(sqrt(x))-2*sqrt(x)*cos(sqrt(x))'],
    ['G12: x/(x²+1) auf [0; 1]','x/(x^2+1)','0','1','0.5*ln(x^2+1)'],
    ['G13: x·e^(−x) auf [0; 1]','x*e^(-x)','0','1','-(x+1)*e^(-x)'],
    ['S1 Beispiel: x·(1−x²)³ auf [0; 1]','x*(1-x^2)^3','0','1','-(1-x^2)^4/8'],
    ['S-Mo 2: x·e^(x²) auf [0; 2]','x*e^(x^2)','0','2','0.5*e^(x^2)'],
    ['S-Mo 5: x/√(x²+16) auf [0; 3]','x/sqrt(x^2+16)','0','3','sqrt(x^2+16)'],
    ['S-Mo 6: x·(x²+1)³ auf [−1; 1]','x*(x^2+1)^3','-1','1','(x^2+1)^4/8'],
    ['S-Mo 8: tan x auf [0; π/4]','tan(x)','0','pi/4','-ln(cos(x))'],
    ['S-Di 4: e^√x/√x auf [1; 4]','e^(sqrt(x))/sqrt(x)','1','4','2*e^(sqrt(x))'],
    ['S-Di 5: sin³x auf [0; π]','sin(x)^3','0','pi','-cos(x)+cos(x)^3/3'],
    ['Probe-HÜ 3 (deine F eintragen)','x^3*ln(x)','1','e',''],
    ['Probe-HÜ 4 (deine F eintragen)','x^2*cos(x)','0','pi/2',''],
    ['Probe-HÜ 6 (deine F eintragen)','e^(sqrt(x))','0','4','']
  ];
  var sel=$('arPreset'),out=$('arOut');
  PR.forEach(function(p,i){var o=document.createElement('option');o.value=i;o.textContent=p[0];sel.appendChild(o);});
  function load(){var p=PR[+sel.value];$('arF').value=p[1];$('arA').value=p[2];$('arB').value=p[3];$('arSF').value=p[4];draw();}
  function draw(){
    var r=setupCanvas(cv),ctx=r.ctx,W=r.w,H=r.h;ctx.clearRect(0,0,W,H);
    var f,a,b;
    try{f=compile($('arF').value);a=num($('arA').value);b=num($('arB').value);}catch(e){out.innerHTML='<span class="no">'+e.message+'</span>';return;}
    if(!(b>a)){out.innerHTML='<span class="no">Bitte a &lt; b wählen.</span>';return;}
    var span=b-a,x0=a-0.15*span,x1=b+0.15*span,N=700,i,x,y,ys=[];
    if(a>=0&&x0<0&&a<0.3*span)x0=-0.05*span;
    for(i=0;i<=N;i++){x=x0+(x1-x0)*i/N;y=f(x);ys.push(isFinite(y)?y:NaN);}
    var fin=ys.filter(isFinite);if(!fin.length){out.innerHTML='<span class="no">Funktion auf diesem Bereich nicht definiert.</span>';return;}
    var lo=Math.min(0,Math.min.apply(null,fin)),hi=Math.max(0,Math.max.apply(null,fin));if(hi-lo<1e-9){hi+=1;lo-=1;}
    var m=(hi-lo)*0.1;lo-=m;hi+=m;
    var X=function(v){return (v-x0)/(x1-x0)*W;},Y=function(v){return H-(v-lo)/(hi-lo)*H;};
    drawAxes(ctx,W,H,X,Y,x0,x1,lo,hi,'x','y');
    var M=400,pos=css('--pos'),neg=css('--neg');ctx.globalAlpha=.35;
    [[pos,function(v){return Math.max(v,0);}],[neg,function(v){return Math.min(v,0);}]].forEach(function(pc){
      ctx.fillStyle=pc[0];ctx.beginPath();ctx.moveTo(X(a),Y(0));
      for(i=0;i<=M;i++){var xx=a+span*i/M,yy=f(xx);if(!isFinite(yy))yy=0;ctx.lineTo(X(xx),Y(pc[1](yy)));}
      ctx.lineTo(X(b),Y(0));ctx.closePath();ctx.fill();});
    ctx.globalAlpha=1;ctx.strokeStyle=css('--accent');ctx.lineWidth=2.5;ctx.beginPath();var pen=false;
    for(i=0;i<=N;i++){x=x0+(x1-x0)*i/N;y=ys[i];if(!isFinite(y)||y>hi+10*(hi-lo)||y<lo-10*(hi-lo)){pen=false;continue;}if(pen)ctx.lineTo(X(x),Y(y));else{ctx.moveTo(X(x),Y(y));pen=true;}}
    ctx.stroke();
    ctx.strokeStyle=css('--muted');ctx.setLineDash([4,4]);ctx.lineWidth=1;[a,b].forEach(function(v){ctx.beginPath();ctx.moveTo(X(v),0);ctx.lineTo(X(v),H);ctx.stroke();});ctx.setLineDash([]);
    var I=integrate(f,a,b),s='Numerisch:  ∫ f(x) dx von '+fmt(a,4)+' bis '+fmt(b,4)+'  ≈  '+fmt(I,6);
    var sf=$('arSF').value.trim();
    if(sf){try{var F=compile(sf),D=F(b)-F(a);s+='\nMit F:      F(b) − F(a)  =  '+fmt(D,6)+'\n'+(Math.abs(D-I)<1e-5*Math.max(1,Math.abs(I))?'<span class="ok">✓ Stimmt überein.</span>':'<span class="no">✗ Weicht ab. Stammfunktion oder Grenzen prüfen.</span>');}catch(e){s+='\n<span class="no">F: '+e.message+'</span>';}}
    out.innerHTML=s;
  }
  sel.addEventListener('change',load);$('arGo').addEventListener('click',draw);
  ['arF','arA','arB','arSF'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter')draw();});});
  window.addEventListener('resize',draw);load();
})();

/* ---------- 2.3 Ableitungs-Probe ---------- */
(function(){
  var btn=$('prGo'); if(!btn) return;
  function run(){
    var out=$('prOut'),f,F,A,B;
    try{f=compile($('prF').value);F=compile($('prSF').value);A=num($('prA').value);B=num($('prB').value);}catch(e){out.innerHTML='<span class="no">'+e.message+'</span>';return;}
    if(!(B>A)){out.innerHTML='<span class="no">Bitte einen Bereich mit „von“ &lt; „bis“ angeben.</span>';return;}
    var rows='',bad=0,cnt=0;
    for(var i=0;i<8;i++){var x=A+(B-A)*(i+0.37)/8,h=1e-5*Math.max(1,Math.abs(x)),d=(F(x+h)-F(x-h))/(2*h),y=f(x);
      if(!isFinite(d)||!isFinite(y)){rows+='<tr><td>'+fmt(x,4)+'</td><td colspan="3">nicht definiert</td></tr>';continue;}
      cnt++;var ok=Math.abs(d-y)<=1e-5*Math.max(1,Math.abs(y));if(!ok)bad++;
      rows+='<tr><td>'+fmt(x,4)+'</td><td>'+fmt(y,6)+'</td><td>'+fmt(d,6)+'</td><td>'+(ok?'<span class="ok">✓</span>':'<span class="no">✗</span>')+'</td></tr>';}
    var verdict=cnt===0?'<span class="no">Im Testbereich nirgends definiert. Bereich ändern.</span>':
      bad===0?'<span class="ok">✓ F\'(x) = f(x) an allen Teststellen. F ist (bis auf +C) eine Stammfunktion.</span>':
      '<span class="no">✗ An '+bad+' von '+cnt+' Stellen ist F\'(x) ≠ f(x). Typisch: Vorzeichen, Faktor ½ oder Klammer.</span>';
    out.innerHTML=verdict+'<table class="ptab"><tr><th>x</th><th>f(x)</th><th>F\'(x)</th><th></th></tr>'+rows+'</table>';
  }
  btn.addEventListener('click',run);
  ['prF','prSF','prA','prB'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter')run();});});
})();

/* ---------- 2.4 LIATE-Trainer ---------- */
(function(){
  var items=[].slice.call(document.querySelectorAll('.liate-item')); if(!items.length) return;
  var fb=$('liateFb'),sc=$('liateScore'),order=[],pos=0,right=0,done=0,answered=false;
  function shuffle(){order=items.map(function(_,i){return i;});for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=order[i];order[i]=order[j];order[j]=t;}}
  function show(){items.forEach(function(it){it.classList.remove('active');[].forEach.call(it.querySelectorAll('button'),function(b){b.classList.remove('right','wrong');b.disabled=false;});});
    items[order[pos]].classList.add('active');fb.textContent='';answered=false;}
  items.forEach(function(it){var u=+it.getAttribute('data-u'),bs=it.querySelectorAll('button');
    [].forEach.call(bs,function(b,k){b.addEventListener('click',function(){if(answered)return;answered=true;done++;
      var ok=(u===0)||(k+1===u);if(ok)right++;
      [].forEach.call(bs,function(bb,kk){if(u===0||kk+1===u)bb.classList.add('right');else if(bb===b)bb.classList.add('wrong');bb.disabled=true;});
      fb.innerHTML=(ok?'<b style="color:var(--good)">Richtig!</b> ':'<b style="color:var(--bad)">Nicht ganz.</b> ')+it.getAttribute('data-why');
      sc.textContent=right+' von '+done+' richtig';});});});
  $('liateNext').addEventListener('click',function(){pos++;if(pos>=order.length){shuffle();pos=0;}show();});
  shuffle();show();
})();

/* ---------- Lernplan-Häkchen ---------- */
[].forEach.call(document.querySelectorAll('ul.check input[data-k]'),function(cb){
  var key='pi-plan-'+cb.getAttribute('data-k');
  try{cb.checked=localStorage.getItem(key)==='1';}catch(e){}
  cb.addEventListener('change',function(){try{localStorage.setItem(key,cb.checked?'1':'0');}catch(e){}});
});

/* ---------- Alle Lösungen auf-/zuklappen ---------- */
[].forEach.call(document.querySelectorAll('.set, #gemischt, #probe'),function(sec){
  var first=sec.querySelector('.task'); if(!first) return;
  var bar=document.createElement('div');bar.className='setbar';
  var b=document.createElement('button');b.className='btn ghost';b.textContent='Alle Lösungen aufklappen';var open=false;
  b.addEventListener('click',function(){open=!open;[].forEach.call(sec.querySelectorAll('details.sol'),function(d){d.open=open;});b.textContent=open?'Alle Lösungen zuklappen':'Alle Lösungen aufklappen';});
  bar.appendChild(b);first.parentNode.insertBefore(bar,first);
});

/* ---------- Timer Probe-HÜ ---------- */
(function(){
  var disp=$('timerDisplay'),st=$('timerStart'),rs=$('timerReset'); if(!disp) return;
  var total=30*60,left=total,endAt=null,iv=null;
  function render(){var s=Math.max(0,Math.round(left));disp.textContent=(s<=0?'Zeit um!':String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'));disp.classList.toggle('low',s<=300);}
  function tick(){left=(endAt-Date.now())/1000;if(left<=0){left=0;clearInterval(iv);iv=null;endAt=null;st.textContent='Start';if(navigator.vibrate)navigator.vibrate([300,150,300]);}render();}
  st.addEventListener('click',function(){if(iv){clearInterval(iv);iv=null;left=(endAt-Date.now())/1000;endAt=null;st.textContent='Weiter';}else{if(left<=0)left=total;endAt=Date.now()+left*1000;iv=setInterval(tick,250);st.textContent='Pause';}render();});
  rs.addEventListener('click',function(){if(iv)clearInterval(iv);iv=null;endAt=null;left=total;st.textContent='Start';render();});
  render();
})();
})();
/* ---------- Schnelltrainer ---------- */
(function(){
  var box=document.querySelector('.drill'); if(!box) return;
  box.classList.add('js');
  var cards=[].slice.call(box.querySelectorAll('.dcard')),wrap=box.querySelector('.drill-cards');
  var sc=document.getElementById('drillScore'),filter='all',queue=[],cur=-1,first=0,total=0,tried={};
  var done=document.createElement('div');done.className='drill-done';done.style.display='none';wrap.appendChild(done);
  function start(){
    queue=cards.map(function(c,i){return i;}).filter(function(i){return filter==='all'||cards[i].getAttribute('data-c')===filter;});
    for(var i=queue.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=queue[i];queue[i]=queue[j];queue[j]=t;}
    total=queue.length;first=0;tried={};show();
  }
  function show(){
    cards.forEach(function(c){c.classList.remove('active');var d=c.querySelector('details');if(d)d.open=false;});
    if(!queue.length){cur=-1;done.style.display='block';done.innerHTML='<b>Alle Karten geschafft!</b> '+first+' von '+total+' beim ersten Versuch gewusst. <button class="btn ghost" id="drillRestart">Neu mischen</button>';
      document.getElementById('drillRestart').addEventListener('click',start);sc.textContent='';return;}
    done.style.display='none';cur=queue[0];cards[cur].classList.add('active');
    sc.textContent='Noch '+queue.length+' von '+total+' Karten';
  }
  document.getElementById('drillShow').addEventListener('click',function(){if(cur<0)return;var d=cards[cur].querySelector('details');if(d)d.open=true;});
  document.getElementById('drillOk').addEventListener('click',function(){if(cur<0)return;if(!tried[cur])first++;queue.shift();show();});
  document.getElementById('drillAgain').addEventListener('click',function(){if(cur<0)return;tried[cur]=true;queue.shift();queue.splice(Math.min(3,queue.length),0,cur);show();});
  [].forEach.call(box.querySelectorAll('.drill-filter button'),function(b){b.addEventListener('click',function(){
    filter=b.getAttribute('data-f');[].forEach.call(box.querySelectorAll('.drill-filter button'),function(x){x.className='btn'+(x===b?'':' ghost');});start();});});
  start();
})();
