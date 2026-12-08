(() => {
 const storage = document.documentElement;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 if (!reduced.matches && typeof IntersectionObserver === 'function' && !location.hash) {
   const observer = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
     if (!isIntersecting) return;
     observer.unobserve(target);
     if (!reduced.matches && !target.contains(document.activeElement)) target.animate(
       [{opacity:.65, transform:'translateY(10px)'},{opacity:1, transform:'none'}],
       {duration:440,easing:'cubic-bezier(.2,.7,.2,1)'}
     );
   }), {threshold:0.08});
   document.querySelectorAll('.folio-cover-copy,.folio-index,.feature,.visual-card,.course-card,.chapter-title,.folio-rail-main > section > :is(h2,.section-tag)').forEach(el => observer.observe(el));
 }
 const links=[...document.querySelectorAll('.case-toc a[href^="#"]')].map(link=>[link,document.getElementById(link.hash.slice(1))]).filter(pair=>pair[1]);
 const toc=document.querySelector('.folio-side-toc');
 if(toc){
   const button=toc.querySelector('.folio-toc-toggle'), narrow=matchMedia('(max-width:959px)');
   const folded=value=>{toc.dataset.collapsed=String(value);button.setAttribute('aria-expanded',String(!value));};
   const reset=()=>{button.hidden=!narrow.matches;folded(narrow.matches);};
   reset();narrow.addEventListener('change',reset);
   button.addEventListener('click',()=>folded(toc.dataset.collapsed!=='true'));
   toc.addEventListener('click',e=>{if(narrow.matches&&e.target.closest('a[href^="#"]'))folded(true);});
 }
 if (toc || document.body.classList.contains('project-light')) {
   const bar=document.createElement('div');bar.className='folio-meter';bar.setAttribute('aria-hidden','true');document.body.append(bar);
   let queued=false;
   function update(){
     queued=false;
     const max=storage.scrollHeight-innerHeight;
     bar.style.transform='scaleX('+(max>0 ? Math.max(0,Math.min(1,scrollY/max)) : 0)+')';
     let current,best=-Infinity;
     for(const [link,target] of links){
       const top=target.getBoundingClientRect().top;
       if(top>Math.min(128,innerHeight*.3))continue;
       if(top>best+2 || (Math.abs(top-best)<=2 && link.hash===location.hash)){best=top;current=link;}
     }
     links.forEach(([link])=>link===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
   }
   const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
   addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule,{once:true});addEventListener('hashchange',schedule);schedule();
 }
 if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 const ease='cubic-bezier(.2,.7,.2,1)';
 const animate=(el,a,b,duration=230)=>{if(!reduced.matches)el.animate([a,b],{duration,easing:ease});};
 const outside=(e,d)=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 const spotlight=matchMedia('(hover:hover) and (pointer:fine)');
 if(spotlight.matches)document.querySelectorAll('.visual-card,.feature,.folio-accordion').forEach(card=>{
   let frame=0,last;
   card.addEventListener('pointermove',e=>{
     if(reduced.matches||e.pointerType!=='mouse')return;
     last=e;if(frame)return;frame=requestAnimationFrame(()=>{
       const b=card.getBoundingClientRect();
       card.style.setProperty('--spot-x',(last.clientX-b.left)+'px');
       card.style.setProperty('--spot-y',(last.clientY-b.top)+'px');
       card.classList.add('folio-spotlit');frame=0;
     });
   },{passive:true});
   card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;card.classList.remove('folio-spotlit');});
 });
 const accordions=[...document.querySelectorAll('.folio-accordion')];
 accordions.forEach(el=>el.addEventListener('toggle',()=>{if(el.open){
   accordions.forEach(other=>{if(other!==el)other.open=false;});
   animate(el.querySelector('.folio-accordion-body'),{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'},200);
 }}));
 document.querySelectorAll('[data-carousel]').forEach(group=>{
   const track=group.querySelector('.folio-carousel-track'), slides=[...track.children], controls=group.querySelector('.folio-carousel-controls');
   const [prev,next]=controls.querySelectorAll('button'), count=controls.querySelector('output');
   let index=0,frame=0;
   const offsets=()=>slides.map(s=>s.offsetLeft-slides[0].offsetLeft);
   function sync(){
     frame=0;
     const pos=track.scrollLeft, max=track.scrollWidth-track.clientWidth;
     const choices=offsets();
     index=pos>=max-3?slides.length-1:choices.reduce((best,x,i)=>Math.abs(x-pos)<Math.abs(choices[best]-pos)?i:best,0);
     const value=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
     if(count.textContent!==value)count.textContent=value;
     prev.disabled=index===0;next.disabled=index===slides.length-1;
   }
   function step(delta){const n=Math.min(slides.length-1,Math.max(0,index+delta));track.scrollTo({left:offsets()[n],behavior:reduced.matches?'instant':'smooth'});}
   prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
   track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(sync);},{passive:true});
   track.addEventListener('keydown',e=>{if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
   if(typeof ResizeObserver==='function')new ResizeObserver(sync).observe(track);
   controls.hidden=false;sync();
 });
 function media(link){
   const href=new URL(link.href,location.href), figure=link.closest('figure'), img=link.querySelector('img')||figure?.querySelector('img');
   if(!img||href.origin!==location.origin||!href.pathname.includes('/assets/')||!/[.](jpe?g|png|webp|svg)$/i.test(href.pathname))return null;
   return {href:href.href,alt:img.alt||'项目图片'};
 }
 let dialog,photo,caption,number,lprev,lnext,original,trigger,list=[],at=0;
 function see(i){
   at=Math.max(0,Math.min(list.length-1,i));
   const entry=list[at];photo.src=entry.href;photo.alt=entry.alt;caption.textContent=entry.alt;original.href=entry.href;
   number.textContent=(at+1)+' / '+list.length;
   lprev.disabled=at===0;lnext.disabled=at===list.length-1;lprev.hidden=lnext.hidden=list.length===1;
 }
 document.addEventListener('click',ev=>{
   const link=ev.target.closest('a[href]');
   if(!link||ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||link.hasAttribute('download')||link.closest('dialog'))return;
   const item=media(link);if(!item)return;
   const group=link.closest('.folio-carousel-track,.fpga-lab4-grid,.fpga-gallery,.app-gallery,.road-photos,.course-run,section');
   list=[...new Map([...(group?.querySelectorAll('a[href]')||[]),link].map(media).filter(Boolean).map(x=>[x.href,x])).values()];
   if(!dialog){
     dialog=document.createElement('dialog');dialog.className='folio-lightbox folio-lightbox-v2';dialog.setAttribute('aria-labelledby','folio-image-title');
     dialog.innerHTML='<div class="folio-lightbox-bar"><p id="folio-image-title" aria-live="polite"></p><button type="button" autofocus>关闭 ×</button></div><img class="folio-lightbox-img" alt=""><div class="folio-gallery-tools"><button type="button" aria-label="上一张图">←</button><output></output><button type="button" aria-label="下一张图">→</button><a target="_blank" rel="noopener">打开原图 ↗</a></div>';
     document.body.append(dialog);
     photo=dialog.querySelector('img');caption=dialog.querySelector('p');number=dialog.querySelector('output');original=dialog.querySelector('a');
     const [close,before,after]=dialog.querySelectorAll('button');lprev=before;lnext=after;
     close.addEventListener('click',()=>dialog.close());before.addEventListener('click',()=>see(at-1));after.addEventListener('click',()=>see(at+1));
     dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();see(at+(e.key==='ArrowLeft'?-1:1));}});
     dialog.addEventListener('click',e=>{if(outside(e,dialog))dialog.close();});
     dialog.addEventListener('close',()=>{photo.removeAttribute('src');trigger?.focus({preventScroll:true});});
   }
   ev.preventDefault();trigger=link;see(list.findIndex(x=>x.href===item.href));dialog.showModal();animate(dialog,{opacity:.45,transform:'scale(.985)'},{opacity:1,transform:'none'},210);
 });
})();

