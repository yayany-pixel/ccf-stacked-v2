// All selectors are relative to the article on the current page.
export function bindMosaicFish(article) {
const $ = (selector) => article.querySelector(selector);
const $$ = (selector) => [...article.querySelectorAll(selector)];
const FISH='CCCCCCCCCC CBBCCCCBCC CCCCOOCCCC CCCOOOOCCO CCOBOCOOOO COOOOCOOOC CCOOOCOOOO CCCOOOOCCO CCBCCCCBBC CCCCCCCCCC'.replace(/ /g,'').split('');
const frac=['','1/32','1/16','3/32','⅛','5/32','3/16','7/32','¼','9/32','5/16','11/32','⅜','13/32','7/16','15/32','½','17/32','9/16','19/32','⅝','21/32','11/16','23/32','¾','25/32','13/16','27/32','⅞','29/32','15/16','31/32'];
function inches(v){const w=Math.floor(v/32),f=frac[v%32];if(!f)return String(w);if(!w)return f;return w+(f.length>1?' ':'')+f}

/* the six-inch test */
let count=11,gap=2;
function fit(){
 const used=count*16+(count-1)*gap,free=192-used,margin=Math.max(0,free/2),s=3.6,st=35;
 const tail=free<0?'The last tile hangs over by '+inches(-free)+' inch.'+(count===11?(gap===4?' Try ten tiles with 1/16-inch gaps.':' Try ten tiles.'):' Try narrower gaps.'):free===0?'An exact fit.':'It fits. Center the row for '+inches(margin)+' inch of wood at each end.';
 let p='<svg class="rowpic" viewBox="0 0 840 151" role="img" aria-label="Drawing of '+count+' tiles on a six-inch board. '+(free<0?'The last tile overhangs.':'The row fits.')+'"><rect x="35" y="46" width="691.2" height="90" rx="2" fill="#d7b78c"/><path stroke="#80603f" stroke-width="1.2" d="M35 27H726.2 M35 19V35 M726.2 19V35"/><rect x="317" y="6" width="128" height="37" fill="#eeeffb"/><text font-family="Arial,sans-serif" text-anchor="middle" font-weight="bold" x="381" y="34" font-size="25" fill="#142372">6 inches</text>';
 for(let i=0;i<count;i++){const x=st+(margin+i*(16+gap))*s,f=i===count-1?'#ec511f':i%2?'#fff0cf':'#102eb5';p+='<rect x="'+x+'" y="64" rx="3" width="57.6" height="57.6" fill="#6e4a32"/><rect x="'+x+'" y="61" rx="3" stroke="#2c243126" width="57.6" height="57.6" fill="'+f+'"/>'}
 $('#diagram').innerHTML=p+'<path d="M35 41V147 M726.2 41V147" stroke="#21182d" stroke-width="2.1" stroke-dasharray="5 5"/></svg>';
 $('#fit').innerHTML='<strong>'+inches(used)+' inches across.</strong> '+tail;
 $$('[data-gap]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gap===gap));
 $$('[data-number]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.number===count));
}
$$('[data-gap]').forEach(b=>b.onclick=()=>{gap=+b.dataset.gap;fit()});
$$('[data-number]').forEach(b=>b.onclick=()=>{count=+b.dataset.number;fit()});fit();

/* the calculator: n tiles have n-1 gaps */
function calc(){
 const W=parseFloat($('#cw').value),H=parseFloat($('#ch').value),t=+$('#ct').value,g=+$('#cg').value,out=$('#cout');
 if(!(W>0&&H>0)||W>120||H>120){out.textContent='Put in a width and a height, in inches, up to 120.';return}
 const n=B=>Math.floor((B+g)/(t+g)+1e-6),a=n(W),d=n(H);
 if(a<1||d<1){out.textContent='That tile is bigger than the board. Try a smaller one.';return}
 const side=(B,k)=>Math.max(0,Math.round((B-k*t-(k-1)*g)/2*32)),near=v=>v===0?'next to no board':inches(v)+' inch'+(v>32?'es':'')+' of board';
 const s=side(W,a),v=side(H,d),over=Math.max(1,Math.round(((a+1)*t+a*g-W)*32));
 out.innerHTML='<strong>'+a+' across and '+d+' down. That’s '+(a*d).toLocaleString('en-US')+' tiles.</strong> Centered, they leave '+near(s)+(s===v?' on every side.':' at the sides and '+near(v)+' at the top and bottom.')+' One more across would hang over by about '+inches(over)+' inch'+(over>32?'es':'')+'.';
}
['#cw','#ch','#ct','#cg'].forEach(q=>$(q).oninput=calc);calc();

/* the fish, with one shared eye */
let eye=43,landed=false;
const kind=k=>(k===43||k===53)?(k===eye?'B':'O'):FISH[k];
function paint(){
 $$('#fishgrid .tile').forEach((el,k)=>{el.className='tile '+kind(k)});
 $$('#finalgrid .tile').forEach((el,k)=>{el.className='tile '+(k===99&&!landed?'E':kind(k))});
}
$$('[data-eye]').forEach(b=>b.onclick=()=>{
 eye=+b.dataset.eye;paint();
 const line=eye===-1?'One extra orange tile fills the place where the eye was.':'Row '+(eye===43?5:6)+', column 4. Count from the top left.';
 $('#eyeex').textContent=line;$('#fishgrid .grid').setAttribute('aria-label','A ten-by-ten mosaic of an orange fish facing left. '+line);
 $('#counts .B').textContent=(eye===-1?6:7)+' cobalt';$('#counts .O').textContent=(eye===-1?33:32)+' orange';
 $$('[data-eye]').forEach(x=>x.setAttribute('aria-pressed',x===b));
});
$('#drop').onclick=()=>{
 if(landed)return;landed=true;paint();$$('#finalgrid .tile')[99].classList.add('landing');
 const b=$('#drop');b.textContent='No quarter turn needed.';b.disabled=true;
};

/* Roman floor */
const notes={whole:'Start at the lower left. The little fish is swimming in the opposite direction from the long striped one.',mullet:'Follow the dark edge above the eye, then the first row of pale stones just outside it. How far do they travel together?',current:'Look under the striped fish. Follow a line of pale stones until it runs into a row coming from another direction.'};
$$('[data-view]').forEach(b=>b.onclick=()=>{$('.artframe').dataset.current=b.dataset.view;$('#detailnote').textContent=notes[b.dataset.view];$$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b))});

/* bending a row */
const curve=$('#curve');
function bend(){
 const deg=curve.value*.2,phi=deg*Math.PI/180,s=76,g=11-7*deg/20,rad=phi?(s*(Math.cos(phi/2)+Math.sin(phi/2))+g)/(2*Math.sin(phi/2)):0;
 let c='<svg role="img" aria-label="'+(phi?'Seven blue tiles form an arch. The gaps open at the top as their inside corners draw closer.':'A straight row of seven blue tiles with even gaps.')+'" viewBox="0 0 800 286">';
 for(let i=-3;i<=3;i++){const a=i*phi,x=400+(phi?rad*Math.sin(a):i*(s+g)),y=143+rad*((1+Math.cos(3*phi))/2-Math.cos(a));c+='<g transform="translate('+x+' '+y+') rotate('+i*deg+')"><rect x="-38" y="-35" width="76" height="76" rx="3" fill="#96794e"/><rect x="-38" y="-38" width="76" height="76" fill="#132fb6" rx="3"/><path d="M-32-33H31" stroke="#6578d6" stroke-width="2" stroke-linecap="round"/></g>'}
 $('#benddrawing').innerHTML=c+'</svg>';curve.setAttribute('aria-valuetext',deg.toFixed(1)+' degrees of turn between neighbors');
}
curve.oninput=bend;bend();paint();


return () => {
  $$("button").forEach((button) => { button.onclick = null; });
  $$("input, select").forEach((field) => { field.oninput = null; });
};
}
