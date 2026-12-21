const STORAGE_KEY='ansor-html-content';
const defaultContent={berita:[],kegiatan:[],galeri:[]};

function loadContent(){
  let content;
  try{
    content={...defaultContent,...JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}')};
  }catch(e){
    content={...defaultContent};
  }
  if(Array.isArray(content.galeri)){
    const before=content.galeri.length;
    content.galeri=content.galeri.filter(item=>{
      const caption=String(item.caption||'').trim();
      return !/^Image\s+from\s+URL(?:\s*\d*)?$/i.test(caption);
    });
    if(content.galeri.length!==before)saveContent(content);
  }
  return content;
}
function saveContent(content){localStorage.setItem(STORAGE_KEY,JSON.stringify(content))}
function esc(value){const el=document.createElement('div');el.textContent=value??'';return el.innerHTML}
function fileData(file){
  return new Promise((resolve,reject)=>{
    if(file.size>1800000)return reject(new Error('Ukuran gambar maksimal sekitar 1.8 MB.'));
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
  });
}
