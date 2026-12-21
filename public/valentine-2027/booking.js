'use strict';
const events=JSON.parse(document.querySelector('#workshop-data').textContent);
const prompts=[
 'If we put one ordinary object in a museum of us, what would it be?',
 'Which ten minutes of your life would you like to live all over again?',
 'If we had met ten years earlier, where would we have found each other?',
 'What would you put in a time capsule for us to open in ten years?',
 'What tiny thing does someone do that makes you feel loved?',
 'What song would be playing in the opening scene of a movie about tonight?',
 'If we could wake up anywhere tomorrow, where would we have breakfast?'
];
const $ = s=>document.querySelector(s);
const board=$('#board'), modal=$('#modal'),inside=$('#inside'), live=$('#status');
const byId=id=>events.find(e=>e.id===id);
const storeKey='ccf-valentine-2027-picks';
const picks=new Set();
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(Array.isArray(saved)) saved.forEach(id=>{if(byId(id))picks.add(id)})}catch{}
let active='All',lastRandom='',lastNote=-1,view='',returnToPicks=false;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const icon=name=>'<svg aria-hidden="true" class="ic symbol-'+name+'"><use href="#'+name+'"/></svg>';
const unit=e=>e.single?'person':'couple';
const duration=e=>e.mins===90?'90 min':'2 hours';
const price=e=>'<span class="price"><strong>$'+e.cost+'</strong> / '+unit(e)+'</span>';
const savedLabel=e=>picks.has(e.id)?'Remove '+e.title+' from my picks':'Save '+e.title+' to my picks';
const saveBtn=(e,wide=false)=>'<button type="button" class="'+(wide?'pill save-wide':'heart')+'" data-save="'+e.id+'" aria-label="'+savedLabel(e)+'" aria-pressed="'+picks.has(e.id)+'">'+icon('heart')+(wide?'<span>'+(picks.has(e.id)?'Saved':'Save pick')+'</span>':'')+'</button>';
const filtered=()=>events.filter(e=>active==='All'||e.type===active);
const tiles=new Map(events.map(e=>[e.id,board.querySelector('[data-event="'+e.id+'"]').closest('li')]));
const reveal='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const en of entries) if(en.isIntersecting){if(!reduce.matches)en.target.classList.add('appear');reveal.unobserve(en.target)}
},{rootMargin:'0px 0px 38px 0px',threshold:.01}):null;
function render(first=false){
 if(reveal)reveal.disconnect();
 const selection=filtered();
 if(!first)board.replaceChildren(...selection.map(e=>tiles.get(e.id)));
 document.querySelectorAll('.filter').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.type===active)));
 if(reveal)board.querySelectorAll('.slot').forEach(x=>reveal.observe(x));
 update();
 live.textContent=selection.length+' '+(selection.length===1?'workshop':'workshops')+' shown.';
}
function update(){
 $('#count').textContent=picks.size;
 $('#myPicks').classList.toggle('nonempty',picks.size>0);
 document.querySelectorAll('[data-save]').forEach(btn=>{
  const e=byId(btn.dataset.save), chosen=picks.has(e.id);
  btn.setAttribute('aria-pressed',String(chosen));btn.setAttribute('aria-label',savedLabel(e));
  const label=btn.querySelector('span'); if(label)label.textContent=chosen?'Saved':'Save pick';
 });
}
function toggle(btn){
 const id=btn.dataset.save;
 if(picks.has(id))picks.delete(id);else picks.add(id);
 try{localStorage.setItem(storeKey,JSON.stringify([...picks]))}catch{}
 update();
 live.textContent=byId(id).title+(picks.has(id)?' saved.':' removed.');
 if(picks.has(id)){btn.classList.add('pop');setTimeout(()=>btn.classList.remove('pop'),370)}
 if(modal.open&&view==='picks')showPicks();
}
function openPanel(html,kind){
 view=kind;
 inside.innerHTML=html;
 modal.classList.toggle('wide',kind==='event');
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 modal.querySelector('.close').focus({preventScroll:true});
}
function showEvent(e,fromList=false){
 returnToPicks=fromList;
 const flip=e.id==='city'?'<button class="pill flip" data-action="flip" aria-pressed="false">'+icon('flip')+'<span>See the original</span></button>':'';
 openPanel('<div class="modalgrid" style="--mat:'+e.mat+'"><figure class="big-photo"><img id="feature" src="'+e.img+'" alt="'+e.alt+'">'+flip+'</figure>'+
 '<section class="modal-copy"><div class="kicker">'+(e.sub||e.type)+'</div><h2 id="heading">'+e.title+'</h2>'+
 '<div class="when">'+icon('time')+'Feb 14 &nbsp;·&nbsp; '+e.at+' CT &nbsp;·&nbsp; '+duration(e)+'</div>'+
 '<p>'+e.story+'</p><p>'+e.extra+'</p><div class="row">'+price(e)+saveBtn(e,true)+'</div>'+
 bookButton(e)+'<p class="mini">Check availability and complete your booking in Acuity.</p>'+
 (fromList?'<button type="button" class="plain" data-action="picks">Back to my picks</button>':'')+'</section></div>','event');
}
function showPicks(){
 returnToPicks=false;
 const liked=events.filter(e=>picks.has(e.id));
 const rows=liked.map(e=>'<div class="pick"><button class="jump" type="button" data-event="'+e.id+'"><img alt="" src="'+e.img+'"><span><strong>'+e.title+'</strong><small>'+e.at+' · $'+e.cost+' / '+unit(e)+'</small></span></button>'+saveBtn(e)+'</div>').join('');
 openPanel('<section class="panel"><div class="kicker">Sunday, February 14</div><h2 id="heading">My picks ('+picks.size+')</h2>'+
 (liked.length?rows+'<p class="mini">These are your favorites on this device. Saving a workshop doesn’t reserve seats.</p>':'<p>See something you love? Tap the heart on a workshop to tuck it away here.</p>')+
 '<button type="button" class="pill" data-action="browse">Browse workshops</button></section>','picks');
}
function info(){
 openPanel('<section class="panel"><div class="kicker">Pilsen, Chicago</div><h2 id="heading">Color Cocktail Factory</h2>'+
 '<p><strong>Sunday, February 14, 2027</strong><br>1142 W. 18th Street, Chicago, IL 60608<br>All times are Central.</p>'+
 '<p>Picture a studio full of candlelight, sealed notes and clay-stained hands. Bring your date, your best friend or just yourself.</p>'+
 '<p>Eight workshops are priced for two. Love Stinks is priced per person, so you can come solo or with friends.</p>'+
 '<p><strong>How to book</strong><br>Select Book now to check availability in Acuity. Your reservation is complete when you receive confirmation.</p>'+
 '<details><summary>About the artwork</summary><p class="mini">The hand collage and nine workshop images are original AI-generated illustrations of these workshops.</p>'+
 '<p class="mini">Public-domain artwork includes Vincent van Gogh’s <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg">The Starry Night</a> (1889), via Wikimedia Commons, and <a target="_blank" rel="noopener noreferrer" href="https://openclipart.org/detail/171051/valentines-day---love-letter-2-by-gnokii-171051">Valentines Day – Love Letter 2</a> by gnokii, via Openclipart (CC0).</p>'+
 '<p class="mini">Set in Fraunces, DM Sans and Caveat, used under the SIL Open Font License.</p></details></section>','info');
}
function openNote(){
 lastNote=(lastNote+1)%prompts.length;
 openPanel('<section class="panel note"><div class="kicker">For the two of you</div><h2 id="heading">'+prompts[lastNote]+'</h2>'+icon('heart')+
 '<button type="button" class="pill" data-action="note">Open another</button></section>','note');
}
function surprise(){
 const pool=filtered(), opts=pool.length===1?pool:pool.filter(e=>e.id!==lastRandom);
 const pick=opts[Math.floor(Math.random()*opts.length)];
 lastRandom=pick.id;showEvent(pick);
}
function flipArt(btn){
 const img=$('#feature'), original=!img.classList.contains('original');
 img.classList.toggle('original',original);
 img.src=original?'/valentine-2027/images/starry.webp':byId('city').img;
 img.alt=original?'The Starry Night by Vincent van Gogh, 1889':byId('city').alt;
 btn.setAttribute('aria-pressed',String(original));
 btn.querySelector('span').textContent=original?'See the Chicago version':'See the original';
}
// Each submission is for one workshop. Guest information stays out of saved picks.
const bookButton=e=>'<a class="pill join" style="text-decoration:none;text-align:center;box-sizing:border-box" href="https://colorcocktailfactory.as.me/?appointmentType='+e.acuity+'" aria-label="Book '+e.title+'">Book now</a>';

document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 const {type,save,event,action}=btn.dataset;
 if(type){active=type;render();return}
 if(save){toggle(btn);return}
 if(event){showEvent(byId(event),modal.open&&view==='picks');return}
 switch(action){
  case 'close':modal.close();break;
  case 'browse':modal.close();$('#browse').scrollIntoView({block:'start'});break;
  case 'picks':showPicks();break;
  case 'note':openNote();break;
  case 'info':info();break;
  case 'shuffle':surprise();break;
  case 'flip':flipArt(btn);break;
 }
});
modal.addEventListener('click',ev=>{
 if(ev.target!==modal)return;
 const r=modal.getBoundingClientRect();
 if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close();
});
modal.addEventListener('cancel',ev=>{if(view==='event'&&returnToPicks){ev.preventDefault();showPicks()}});
modal.addEventListener('close',()=>{view='';returnToPicks=false;inside.replaceChildren()});
render(true);
const left=$('.hand.left'),right=$('.hand.right');
let waiting=false;
function moveHands(){
 waiting=false;
 const progress=Math.max(0,Math.min(window.scrollY/480,1));
 left.style.transform='rotate('+(progress*6)+'deg) translateY('+(progress*18)+'px)';
 right.style.transform='rotate('+(-progress*7)+'deg) translateY('+(progress*14)+'px)';
}
window.addEventListener('scroll',()=>{
 if(!waiting&&!reduce.matches&&window.innerWidth>560&&window.scrollY<900){waiting=true;requestAnimationFrame(moveHands)}
},{passive:true});
