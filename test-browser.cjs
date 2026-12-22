const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try {
await new Promise(r=>setTimeout(r,500));
browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const p=await browser.newPage({acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>document.querySelectorAll('#grid .card').length===107);
await p.getByRole('button',{name:'📔 Lớp 5'}).click();assert.equal(await p.locator('#grid .card').count(),13);
await p.goto('http://127.0.0.1:8765/admin.html');await p.waitForSelector('#workspace:visible');
assert.equal(await p.locator('#total').textContent(),'107');assert.equal(await p.locator('#pending').textContent(),'28');
const d=p.waitForEvent('download');await p.locator('#export').click();const download=await d;await download.saveAs('/tmp/linh-ho-test-backup.json');
await p.locator('#add').click();await p.locator('#title').fill('Test học liệu');await p.locator('#cat').fill('Tiếng Anh');await p.locator('#url').fill('javascript:alert(1)');await p.locator('#saveEdit').click();await p.waitForFunction(()=>document.querySelector('#editError').textContent.length>0);
await p.locator('#url').fill('https://example.org/');await p.locator('#saveEdit').click();await p.waitForFunction(()=>document.querySelector('#total').textContent==='108');
await p.locator('#search').fill('Test học liệu');assert.equal(await p.locator('#rows tr').count(),1);await p.getByRole('button',{name:'Sửa',exact:true}).click();await p.locator('#title').fill('Test đã sửa');await p.locator('#saveEdit').click();await p.locator('#search').fill('Test đã sửa');assert.equal(await p.locator('#rows tr').count(),1);
p.once('dialog',dialog=>dialog.accept());await p.getByRole('button',{name:'Xóa',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#total').textContent==='107');
await p.locator('#search').fill('');await p.locator('#gradeFilter').selectOption('Lớp 5');assert.equal(await p.locator('#rows tr').count(),13);
await p.locator('#gradeFilter').selectOption('');await p.locator('#add').click();await p.locator('#title').fill('Test phục hồi');await p.locator('#cat').fill('Tiếng Anh');await p.locator('#saveEdit').click();await p.waitForFunction(()=>document.querySelector('#total').textContent==='108');
p.once('dialog',dialog=>dialog.accept());await p.locator('#restore').setInputFiles('/tmp/linh-ho-test-backup.json');await p.waitForFunction(()=>document.querySelector('#total').textContent==='107');
await p.locator('#history').click();assert.ok(await p.locator('#events li').count()>=4);
await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>document.querySelectorAll('#grid .card').length===107);
assert.deepEqual(errors,[]);console.log('PASS: public catalog, grade filter, admin preview, add/edit/delete, unsafe URL rejected, search/filter, export/restore, history; no browser errors.');
}finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exit(1)})
