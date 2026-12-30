(() => {
  const box = document.querySelector('.viewer');
  if (!box?.showModal) return;
  const pane = box.querySelector('.viewer-pane');
  const img = pane.querySelector('img');
  const title = box.querySelector('#viewer-label');
  const link = box.querySelector('.viewer-source');
  const zoom = box.querySelector('.zoom');
  function scale(on, x=.5, y=.5) {
    zoom.setAttribute('aria-pressed',String(on));
    pane.classList.toggle('magnified',on);
    pane.scrollTo(img.clientWidth*x-pane.clientWidth/2,img.clientHeight*y-pane.clientHeight/2);
  }
  zoom.onclick = () => scale(!pane.classList.contains('magnified'));
  img.onclick = e => {
    const rect = img.getBoundingClientRect();
    scale(!pane.classList.contains('magnified'), (e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height);
  };
  box.querySelector('.close').onclick = () => box.close();
  box.onclick = e => { if (e.target===box || e.target===pane) box.close(); };
  box.onclose = () => img.removeAttribute('src');
  for(const a of document.querySelectorAll('a[data-preview]')){
    a.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
      event.preventDefault();
      title.textContent = img.alt = a.dataset.label;
      link.href = a.href;
      link.hidden = !a.href.endsWith('.pdf');
      img.src = a.dataset.preview;
      box.showModal();
      scale(false);
    });
  }
})();
