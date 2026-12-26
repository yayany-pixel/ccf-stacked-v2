export function bindGlassblowing(article) {
const cutaways=["Air travels down the hollow blowpipe into the first small bubble. The glass around it is still thick.", "The bubble grows into the body of the cup. The narrow groove on the left marks the line where the blowpipe will come away.", "The blowpipe still holds the neck. The solid punty on the right now holds the base. This is the handoff.", "The glass parts at the groove. The punty supports the cup, and a narrow opening leads into the hollow.", "As the cup turns, the blades of the jacks can ease the hot rim outward from inside. The punty still supports the base.", "The mouth is wide enough to drink from. Follow the blue space from the lip to the bottom of the cup."];

const $=s=>article.querySelector(s),all=s=>[...article.querySelectorAll(s)];
function mark(group,n){all('[data-'+group+']').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset[group])===n)))}
function sphere(d){
 const inside=Math.cbrt(d*d*d-61000),t=(d-inside)/2,dx=d*1.09;
 $('#size').value=d;$('#measure').textContent=d+' mm';
 $('#change .outside').setAttribute('r',d*1.09);$('#change .inside').setAttribute('r',inside*1.09);
 $('#change svg path').setAttribute('d','M'+(120-dx)+' 120H'+(120+dx));$('#change svg text').textContent=d+' mm';
 $('#change .readout b').textContent=t.toFixed(2)+' mm';
 $('#change svg').setAttribute('aria-label','Sphere '+d+' millimeters across with a wall '+t.toFixed(2)+' millimeters thick');
 $('#size').setAttribute('aria-valuetext',d+' millimeters across. Wall thickness '+t.toFixed(2)+' millimeters.');
 mark('size',d);
}
$('#size').oninput=e=>sphere(Number(e.target.value));all('[data-size]').forEach(b=>b.onclick=()=>sphere(+b.dataset.size));sphere(75);
all('[data-step]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.step);mark('step',n);
 all('.stage').forEach((f,i)=>f.hidden=i!==n);
 $('#statement').textContent=cutaways[n];
});
const player=$('#shop');
player.ontimeupdate=()=>$('#progress').setAttribute('width',816*player.currentTime/player.duration||0);
let pendingSeek;
all('[data-listen]').forEach(b=>b.onclick=async()=>{
 const last=Number(b.dataset.listen)>0;
 if(pendingSeek)player.removeEventListener('loadedmetadata',pendingSeek);
 pendingSeek=()=>{player.currentTime=last?Math.max(0,player.duration-15):0};
 if(player.readyState>=1)pendingSeek();
 else player.addEventListener('loadedmetadata',pendingSeek,{once:true});
 try{await player.play()}catch(e){player.focus()}
});
$('#highlight').onclick=()=>{
 const s=$('#ring').hasAttribute('hidden');
 $('#ring').toggleAttribute('hidden',!s);
 $('#highlight').setAttribute('aria-pressed',String(s));
 $('#highlight').textContent=s?'Hide the circle':'Circle the mark';
 if(s&&innerWidth<760)$('.focus').scrollIntoView({block:'center'});
};
all('[data-view]').forEach(b=>b.onclick=()=>{
 const n=+b.dataset.view;mark('view',n);
 all('.views').forEach(card=>[...card.children].forEach((c,i)=>c.hidden=n!==0&&i!==n-1));
 $('#turnstatus').textContent=['Look at the birds from above and the patterned bowl from below. Can you find the red number?', 'Which bowl began as a bubble? Turn the bowls to see the birds from above and the blue bowl from below.', 'Find the red number on the disk. Can you trace the white rings past it?'][n];
});

return () => {
  all("button").forEach(b=>{ b.onclick=null; });
  $("#size").oninput=null;
  player.ontimeupdate=null;
  if(pendingSeek) player.removeEventListener("loadedmetadata",pendingSeek);
  player.pause();
};
}
