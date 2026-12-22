export const grades=['Lớp 1','Lớp 2','Lớp 3','Lớp 4','Lớp 5','Chung','Giáo viên'];
export const categories=['SGK Kết nối tri thức','Góc đọc','Kỹ năng sống','Tin học & STEM','Giáo viên'];
export const keys=['id','grade','cat','title','icon','desc','url'];
export function safeURL(value) {
  if(value==='#')return '#';
  const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error('Chỉ chấp nhận liên kết HTTPS hoặc # (chờ bổ sung).');
  return u.href;
}
export function validateBook(b){
  if(!b||typeof b!=='object'||Array.isArray(b))throw Error('Dữ liệu sách không hợp lệ.');
  const out={};const limits={id:100,grade:30,cat:100,title:200,icon:24,desc:1200,url:2000};
  for(const k of keys){
    if(typeof b[k]!=='string'||b[k].length>limits[k])throw Error('Trường không hợp lệ: '+k);
    out[k]=b[k];
  }
  if(!/^[a-zA-Z0-9_-]+$/.test(out.id)||!grades.includes(out.grade)||!out.cat.trim()||!out.title.trim()||!out.icon.trim())throw Error('Thiếu thông tin hoặc khối lớp không hợp lệ.');
  safeURL(out.url);
  return out;
}
export function validateCatalog(rows){
  if(!Array.isArray(rows)||rows.length>300)throw Error('Danh mục tối đa 300 đầu mục.');
  const result=rows.map(validateBook);
  if(new Set(result.map(b=>b.id)).size!==result.length)throw Error('Mã sách bị trùng.');
  if(new TextEncoder().encode(JSON.stringify(result)).length>700000)throw Error('Dung lượng danh mục vượt giới hạn.');
  return result;
}
export function backup(rows){return {format:'linh-ho-catalog-v1',createdAt:new Date().toISOString(),books:validateCatalog(rows)}}
export function parseBackup(text){if(text.length>1200000)throw Error('Tệp quá lớn.');const x=JSON.parse(text);if(x.format!=='linh-ho-catalog-v1')throw Error('Sai định dạng bản sao lưu.');return validateCatalog(x.books)}
export async function seed(){const r=await fetch('./books.json');if(!r.ok)throw Error('Không đọc được danh mục ban đầu.');return validateCatalog(await r.json())}
export function filter(rows,q='',grade='',cat=''){const s=q.trim().toLocaleLowerCase('vi');return rows.filter(b=>(!grade||b.grade===grade)&&(!cat||b.cat===cat)&&(!s||[b.grade,b.cat,b.title,b.desc].join(' ').toLocaleLowerCase('vi').includes(s)))}
