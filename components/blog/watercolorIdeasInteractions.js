// Keep the gallery, project picker and diagrams local to this article.
export function bindWatercolorIdeas(article) {
  const events = new AbortController();
  const listen = (target, name, handle) => target.addEventListener(name, handle, { signal: events.signal });
  const views = ["Start at the rocks and look up. Which line can you follow all the way across the painting?", "The opening under the clouds narrows and widens. Little strokes of gray interrupt the light.", "The top of the water makes a much steadier line. Find that same edge in your lake."];
;(()=>{
 const one=s=>article.querySelector(s);
 const tabs=[...article.querySelectorAll('[data-look]')];
 tabs.forEach((e,n)=>listen(e, 'click',()=>{
  for(const t of tabs)t.setAttribute('aria-pressed',String(t===e));
  one('.frame').dataset.region=String(n);one('#detail').textContent=views[n];
 }));
 for(const d of article.querySelectorAll('.diagram')){
  d.querySelectorAll('[data-mode]').forEach(b=>listen(b, 'click',()=>{
   d.dataset.state=b.dataset.mode;
   d.querySelectorAll('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',t===b?'true':'false'));
  }));
 }
 const picker=one('#paintings');
 article.querySelectorAll('.back').forEach(link=>listen(link, 'click',()=>{
   picker.open=true;one('#supplies').open=false;picker.querySelector('summary').focus({preventScroll:true});
 }));
 for(const d of article.querySelectorAll('.tools details')) listen(d, 'toggle',()=>{
  if(d.open){for(const sibling of article.querySelectorAll('.tools details'))if(d!==sibling)sibling.open=false;}
 });
 picker.querySelectorAll('a').forEach(a=>listen(a, 'click',()=>{picker.open=false}));
})();
;(()=>{
  const viewer=article.querySelector('#viewer');
  if(!viewer || typeof viewer.showModal!=='function')return;
  viewer.innerHTML=`
    <div class="viewer-tools" role="group" aria-label="Image controls">
      <button type="button" class="viewer-scale" data-image-action="out" aria-label="Zoom out" aria-keyshortcuts="-">−</button>
      <span class="viewer-level" role="status" aria-live="polite" aria-atomic="true"></span>
      <button type="button" class="viewer-scale" data-image-action="in" aria-label="Zoom in" aria-keyshortcuts="+">+</button>
      <button type="button" data-image-action="fit" aria-label="Fit whole image" aria-keyshortcuts="0">Fit</button>
      <span class="viewer-note">Drag or use arrow keys to explore</span>
      <button type="button" class="viewer-close" data-image-action="close" autofocus>Close ×</button>
    </div>
    <div id="reading" role="region" aria-label="Image detail. Drag or use arrow keys to pan. Use plus and minus to zoom or 0 to fit." tabindex="0">
      <div class="viewer-sheet"></div>
    </div>
    <div class="viewer-credit"></div>`;
  const stage=viewer.querySelector('#reading');
  const sheet=stage.firstElementChild;
  const credit=viewer.querySelector('.viewer-credit');
  const level=viewer.querySelector('.viewer-level');
  const control=n=>viewer.querySelector('[data-image-action="'+n+'"]');
  let picture,opener,ratio,fitWidth,limit,width,drag,session=0,layoutFrame;
  const center=()=>({
    x:stage.scrollWidth>stage.clientWidth?(stage.scrollLeft+stage.clientWidth/2)/width:0.5,
    y:stage.scrollHeight>stage.clientHeight?(stage.scrollTop+stage.clientHeight/2)/(width*ratio):0.5
  });
  function paint(requested,at=center()){
    width=Math.min(limit,Math.max(fitWidth,Math.round(requested)));
    picture.style.width=width+'px';
    picture.style.height=Math.round(width*ratio)+'px';
    stage.scrollLeft=at.x*width-stage.clientWidth/2;
    stage.scrollTop=at.y*width*ratio-stage.clientHeight/2;
    stage.classList.toggle('moveable',stage.scrollWidth>stage.clientWidth || stage.scrollHeight>stage.clientHeight);
    level.textContent=Math.round(100*width/fitWidth)+'%';
    control('out').disabled=width<=fitWidth;
    control('in').disabled=width>=limit;
  }
  function layout(initial){
    if(!viewer.open || !picture)return;
    const anchor=initial?{x:.5,y:.5}:center();
    const {width:boxW,height:boxH}=opener.querySelector('img').getBoundingClientRect();
    const original=Math.min(boxW,boxH/ratio);
    const scale=initial?1:width/fitWidth;
    fitWidth=Math.max(1,Math.floor(Math.min(stage.clientWidth,stage.clientHeight/ratio)));
    const enlarged=Math.max(Math.ceil(original*1.5),Math.min(picture.naturalWidth,fitWidth));
    limit=Math.ceil(Math.max(enlarged*3,fitWidth*4));
    paint(initial?enlarged:scale*fitWidth,anchor);
    credit.tabIndex=credit.scrollHeight>credit.clientHeight?0:-1;
  }
  function action(kind){
    if(!viewer.open || !picture)return;
    if(kind==='close'){viewer.close();return}
    if(kind==='fit'){paint(fitWidth,{x:.5,y:.5});return}
    if(kind==='in'||kind==='out')paint(width*(kind==='in'?1.4:1/1.4));
  }
  async function show(btn){
    const source=btn.querySelector('img');
    if(!source)return;
    const ticket=++session;
    if(!source.naturalWidth){
      try{await source.decode()}catch{return}
      if(session!==ticket)return;
    }
    opener=btn;
    ratio=source.naturalHeight/source.naturalWidth;
    picture=new Image();
    picture.alt=source.alt;
    picture.draggable=false;
    picture.src=source.src || source.currentSrc;
    sheet.replaceChildren(picture);
    const caption=btn.closest('figure')?.querySelector('figcaption');
    credit.replaceChildren();
    if(caption){
      const copy=document.createElement('div');
      for(const child of caption.childNodes)copy.append(child.cloneNode(true));
      for(const node of copy.querySelectorAll('[id]'))node.removeAttribute('id');
      credit.append(copy);
    }
    viewer.showModal();
    control('close').focus({preventScroll:true});
    credit.scrollTop=0;
    layout(true);
  }
  article.querySelectorAll('button.enlarge').forEach(btn=>{
    btn.setAttribute('aria-haspopup','dialog');
    btn.setAttribute('aria-controls','viewer');
    listen(btn, 'click',()=>show(btn));
  });
  listen(viewer, 'close',()=>{
    if(viewer.open)return;
    ++session; cancelAnimationFrame(layoutFrame);
    drag=null;
    stage.classList.remove('dragging');
    sheet.replaceChildren();credit.replaceChildren();
    picture=null;
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  });
  viewer.querySelectorAll('[data-image-action]').forEach(btn=>listen(btn, 'click',()=>action(btn.dataset.imageAction)));
  listen(viewer, 'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key;
    const z={'+':'in','=':'in','-':'out','0':'fit'}[key];
    if(z){e.preventDefault();action(z);return}
    if(credit.contains(e.target))return;
    const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
    if(move){
      e.preventDefault();
      const step=e.shiftKey?160:48;
      stage.scrollBy(move[0]*step,move[1]*step);
    }
  });
  listen(stage, 'pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0||!stage.classList.contains('moveable'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop};
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
  });
  listen(stage, 'pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    stage.scrollLeft=drag.left+drag.x-e.clientX;
    stage.scrollTop=drag.top+drag.y-e.clientY;
  });
  listen(stage, 'lostpointercapture',()=>{drag=null;stage.classList.remove('dragging')});
  listen(window, 'resize',()=>{
    if(!viewer.open)return;
    cancelAnimationFrame(layoutFrame);
    layoutFrame=requestAnimationFrame(()=>layout(false));
  });
})();

  return () => {
    events.abort();
    const dialog = article.querySelector('dialog');
    if (dialog?.open) dialog.close();
  };
}
