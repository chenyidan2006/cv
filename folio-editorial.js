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
   document.querySelectorAll('.folio-cover-copy,.folio-index,.feature,.visual-card,.course-card,.chapter-title,.case-toc + section > :is(h2,.section-tag)').forEach(el => observer.observe(el));
 }
 const links=[...document.querySelectorAll('.case-toc a[href^="#"]')].map(link=>[link,document.getElementById(link.hash.slice(1))]).filter(pair=>pair[1]);
 if (document.body.classList.contains('project-light')) {
   const bar=document.createElement('div');bar.className='folio-meter';bar.setAttribute('aria-hidden','true');document.body.append(bar);
   let queued=false;
   function update(){
     queued=false;
     const max=storage.scrollHeight-innerHeight;
     bar.style.transform='scaleX('+(max>0 ? Math.max(0,Math.min(1,scrollY/max)) : 0)+')';
     let current;
     for(const [link,target] of links){if(target.getBoundingClientRect().top<=Math.min(235,innerHeight*.35))current=link;}
     links.forEach(([link])=>link===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
   }
   const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
   addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule,{once:true});schedule();
 }
 if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 let dialog, photo, label, trigger;
 document.addEventListener('click',ev=>{
   const link=ev.target.closest('a[href]');
   if(!link||ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.altKey||ev.shiftKey||link.hasAttribute('download'))return;
   const href=new URL(link.href,location.href);
   if(href.origin!==location.origin||!href.pathname.includes('/assets/')||!/[.](jpe?g|png|webp|svg)$/i.test(href.pathname))return;
   const figure=link.closest('figure');
   if(!figure && !link.querySelector('img'))return;
   const alt=(link.querySelector('img')||figure?.querySelector('img'))?.alt||'项目图片';
   if(!dialog){
     dialog=document.createElement('dialog');dialog.className='folio-lightbox';dialog.setAttribute('aria-labelledby','folio-image-title');
     dialog.innerHTML='<div class="folio-lightbox-bar"><p id="folio-image-title"></p><button type="button" autofocus>关闭 ×</button></div><img class="folio-lightbox-img" alt="">';
     document.body.append(dialog);
     photo=dialog.querySelector('img');label=dialog.querySelector('p');
     dialog.querySelector('button').addEventListener('click',()=>dialog.close());
     dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
     dialog.addEventListener('close',()=>{photo.removeAttribute('src');trigger?.focus({preventScroll:true});});
   }
   ev.preventDefault();trigger=link;label.textContent=alt;photo.alt=alt;photo.src=href.href;dialog.showModal();
 });
})();

