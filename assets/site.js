const savedTheme=localStorage.getItem('ansor-theme');
    const preferredTheme=savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    document.documentElement.dataset.theme=preferredTheme;

    const nav=document.querySelector('.nav');
    const themeBtn=document.createElement('button');
    themeBtn.className='theme-toggle';
    themeBtn.type='button';
    themeBtn.setAttribute('aria-label','Ganti mode gelap atau terang');
    themeBtn.innerHTML=document.documentElement.dataset.theme==='dark'
      ? '<i class="fa-solid fa-sun"></i><span>Terang</span>'
      : '<i class="fa-solid fa-moon"></i><span>Gelap</span>';
    function applyTheme(theme){
      document.documentElement.dataset.theme=theme;
      localStorage.setItem('ansor-theme',theme);
      themeBtn.innerHTML=theme==='dark'
        ? '<i class="fa-solid fa-sun"></i><span>Terang</span>'
        : '<i class="fa-solid fa-moon"></i><span>Gelap</span>';
    }
    const themeWash=document.createElement('div');
    themeWash.className='theme-wash';
    document.body.appendChild(themeWash);
    themeBtn.addEventListener('click',()=>{
      const rect=themeBtn.getBoundingClientRect();
      themeWash.style.setProperty('--theme-x',`${rect.left+rect.width/2}px`);
      themeWash.style.setProperty('--theme-y',`${rect.top+rect.height/2}px`);
      themeBtn.classList.add('theme-changing');
      themeWash.classList.remove('active');
      void themeWash.offsetWidth;
      themeWash.classList.add('active');
      setTimeout(()=>{
        applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
      },180);
      setTimeout(()=>themeBtn.classList.remove('theme-changing'),650);
    });
    nav?.appendChild(themeBtn);

    window.addEventListener('storage',(event)=>{
      if(event.key==='ansor-theme' && (event.newValue==='dark'||event.newValue==='light')){
        applyTheme(event.newValue);
      }
    });
    window.addEventListener('pageshow',()=>{
      const activeTheme=localStorage.getItem('ansor-theme');
      if(activeTheme==='dark'||activeTheme==='light')applyTheme(activeTheme);
    });

    const menuBtn=document.querySelector('.menu-btn'),navLinks=document.querySelector('.nav-links');
    menuBtn?.addEventListener('click',()=>navLinks.classList.toggle('open'));
    navLinks?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));

    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

    document.querySelectorAll('.filter-btn').forEach(btn=>btn.addEventListener('click',()=>{
      document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
      const f=btn.dataset.filter;
      document.querySelectorAll('.person-card').forEach(card=>card.hidden=f==='all'?false:(card.dataset.group!==f));
    }));

    const search=document.querySelector('#searchNews'),category=document.querySelector('#categoryNews');
    function filterNews(){const q=search.value.toLowerCase(),c=category.value;document.querySelectorAll('.archive-card').forEach(card=>{const okT=(card.dataset.title+card.textContent).toLowerCase().includes(q),okC=c==='all'||card.dataset.category===c;card.style.display=okT&&okC?'block':'none'})}
    search?.addEventListener('input',filterNews);category?.addEventListener('change',filterNews);

    const lightbox=document.querySelector('#lightbox'),lightboxImg=lightbox.querySelector('img');
    document.querySelectorAll('.gallery-item').forEach(item=>item.addEventListener('click',()=>{if(!lightbox||!lightboxImg)return;lightboxImg.src=item.querySelector('img').src;lightbox.classList.add('open')}));
    function closeLightbox(){lightbox?.classList.remove('open')}document.querySelector('.lightbox-close')?.addEventListener('click',closeLightbox);lightbox?.addEventListener('click',e=>{if(e.target===lightbox)closeLightbox()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox()});

    const contactForm=document.querySelector('#contactForm');
    contactForm?.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!contactForm.reportValidity())return;

      const submitButton=contactForm.querySelector('button[type="submit"]');
      const submitLabel=submitButton?.querySelector('span');
      submitButton.disabled=true;
      if(submitLabel)submitLabel.textContent='Mengirim...';

      const formData=new FormData(contactForm);
      const payload=Object.fromEntries([...formData.entries()].filter(([key])=>key!=='_gotcha'));
      const toast=document.querySelector('.send-toast') || document.createElement('div');
      if(!toast.classList.contains('send-toast')){
        toast.className='send-toast';
        document.body.appendChild(toast);
      }
      const showToast=(title,message,icon='fa-check')=>{
        toast.innerHTML=`<div class="send-check"><i class="fa-solid ${icon}"></i></div><div><strong>${title}</strong><span>${message}</span></div>`;
        toast.classList.remove('show');
        void toast.offsetWidth;
        toast.classList.add('show');
        setTimeout(()=>toast.classList.remove('show'),6000);
      };

      try{
        const response=await fetch(contactForm.action,{
          method:'POST',
          headers:{'Accept':'application/json'},
          body:new URLSearchParams(payload)
        });
        const result=await response.json().catch(()=>({}));
        if(response.ok){
          contactForm.reset();
          setTimeout(()=>{
            window.location.href='kontak.html?status=sent';
          },450);
        }else{
          const fieldError=result.errors?.map(error=>error.message).filter(Boolean).join(', ');
          const message=fieldError||String(result.error||result.message||'Periksa konfigurasi endpoint dan email penerima di Formspree.');
          showToast('Belum dapat dikirim',message,'fa-triangle-exclamation');
        }
      }catch(error){
        showToast('Koneksi gagal','Periksa jaringan lalu coba kirim kembali.','fa-triangle-exclamation');
      }finally{
        submitButton.disabled=false;
        if(submitLabel)submitLabel.textContent='Kirim Pesan';
      }
    });

    if(contactForm && new URLSearchParams(window.location.search).get('status')==='sent'){
      const toast=document.querySelector('.send-toast') || document.createElement('div');
      toast.className='send-toast';
      toast.innerHTML='<div class="send-check"><i class="fa-solid fa-check"></i></div><div><strong>Pesan berhasil dikirim</strong><span>Pesan telah diteruskan ke Gmail penerima melalui Formspree.</span></div>';
      document.body.appendChild(toast);
      void toast.offsetWidth;
      toast.classList.add('show');
      setTimeout(()=>{
        toast.classList.remove('show');
        const cleanUrl=new URL(window.location.href);
        cleanUrl.searchParams.delete('status');
        history.replaceState({},'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash);
      },6000);
    }

    const sections=[...document.querySelectorAll('main section[id]')];
    window.addEventListener('scroll',()=>{let current='';sections.forEach(s=>{if(scrollY>=s.offsetTop-130)current=s.id});document.querySelectorAll('.nav-links a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${current}`))},{passive:true});