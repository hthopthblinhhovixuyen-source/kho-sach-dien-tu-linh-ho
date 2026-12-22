import {seed,safeURL} from './model.js';
import {connect} from './firebase-store.js';
let books=[],f='Tất cả';
const el=id=>document.getElementById(id);
window.setF=(x,b)=>{f=x;document.querySelectorAll('.nav button').forEach(z=>z.classList.remove('on'));b.classList.add('on');render()};
function add(parent,tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;parent.append(n);return n}
function render(){
  const q=el('q').value.toLocaleLowerCase('vi'),a=books.filter(b=>(f==='Tất cả'||b.grade===f||b.cat===f)&&(!q||(b.title+b.desc+b.cat+b.grade).toLocaleLowerCase('vi').includes(q)));
  el('count').textContent='Hiển thị '+a.length+' đầu mục';
  document.querySelector('.stat b').textContent=books.length;
  el('grid').replaceChildren();
  for(const b of a){
    const card=add(el('grid'),'article','card');add(card,'div','cover',b.icon);add(card,'span','pill',b.grade+' • '+b.cat);add(card,'h3','',b.title);add(card,'p','',b.desc);
    if(b.url==='#')add(card,'span','btn','Chờ bổ sung nguồn');
    else{const link=add(card,'a','btn primary','🔗 Mở nguồn');link.href=safeURL(b.url);link.target='_blank';link.rel='noopener noreferrer'}
  }
}
window.render=render;
try{
  books=await seed();render();
  const service=await connect();
  if(service){const data=await service.read();if(data){books=data.books;render()}else el('count').append(' • Danh mục gốc (chưa khởi tạo dữ liệu trực tuyến)')}
}catch(e){el('count').append(' • Chưa đồng bộ được dữ liệu; '+(books.length?'đang hiển thị danh mục gốc.':'vui lòng tải lại trang.'))}
