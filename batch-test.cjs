const fs = require('node:fs');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const source = fs.readFileSync('extension/survey.js','utf8')
  .replace('if (!event.isTrusted) return;', '')
  .replace('location.replace(list);','window.nextPage=list;')
  .replace('location.assign(target);','window.nextPage=target;')
  .replace('setTimeout(resolve, ms)','setTimeout(resolve, 1)');
const list = '/sinh-vien/khao-sat-giang-day';
const path = '/khao-sat/giang-day/123-456';
const storage = 'uit-quick-batch-v111';
function page(url,html,state) {
  const {window:w}=new JSDOM(html,{url:'https://portal.uit.edu.vn'+url,runScripts:'outside-only'});
  w.Element.prototype.getClientRects=()=>[1];
  w.confirm=()=>true;
  if(state) w.sessionStorage.setItem(storage,state);
  w.eval(source);
  w.start=w.document.querySelector('#uit-quick-survey')?.shadowRoot.querySelectorAll('button')[1];
  return w;
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
  let listener;
  const chrome={tabs:{onRemoved:{addListener(){}}},runtime:{onMessage:{addListener(fn){listener=fn}}}};
  require('node:vm').runInNewContext(fs.readFileSync('extension/background.js','utf8'),{chrome});
  const send=(op,state,id=1)=>new Promise(resolve=>listener({op,state},{tab:{id},frameId:0,url:'https://portal.uit.edu.vn/khao-sat'},resolve));
  await send('save',{last:path,time:Date.now()});
  assert.equal(await send('take',null,2),null);
  assert.equal((await send('take')).last,path);
  assert.equal(await send('take'),null);
  const first=page(list,`Cần khảo sát: 1<a href="${path}">Điền khảo sát</a>`);
  first.start.click();
  await delay(20);
  assert.equal(first.nextPage,path);
  const html='<button aria-pressed="true">A</button><button aria-pressed="false">B</button><main></main><div>Đã làm 100 %</div><button id="send">Nộp phiếu</button>';
  const w=page(path,html,first.sessionStorage.getItem(storage));
  first.close();
  const d=w.document;
  const choices=w.start.getRootNode().querySelectorAll('select');
  const render=()=>d.querySelector('main').innerHTML=Array.from(choices,select=>'<div>'+Array.from(select.options).slice(1).map(option=>'<label><input type=radio>'+option.textContent+'</label>').join('')+'</div>').join('')+'<textarea></textarea>'.repeat(3);
  render();
  let sent=0, seen=0, attendanceClicks=0;
  const target=d.querySelector('main div label:last-child input');
  target.onclick=()=>{
    if (++attendanceClicks===1) setTimeout(()=>{target.checked=false;},0);
  };
  function verify(){
    assert.equal(d.querySelectorAll(':checked').length,3);
    assert.deepEqual([...d.querySelectorAll('textarea')].map(t=>t.value),['Giảng viên giảng dạy dễ hiểu.','Không có.','Không có đề xuất thêm.']);
    seen++;
  }
  d.querySelector('[aria-pressed=false]').onclick=e=>{
    verify();
    d.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
    e.target.setAttribute('aria-pressed','true');
    render();
  };
  d.querySelector('#send').onclick=()=>{verify();sent++;d.body.innerText='';};
  await delay(350);
  assert.equal(attendanceClicks,2);
  assert.equal(sent,1);
  assert.equal(seen,2);
  assert.equal(w.nextPage,list);
  const hub=page('/khao-sat','Danh sách khảo sát',w.sessionStorage.getItem(storage));
  await delay(10);
  assert.equal(hub.nextPage,list);
  const second=page(list,'Cần khảo sát: 1<a href="/khao-sat/giang-day/789">Điền khảo sát</a>',
    JSON.stringify({...JSON.parse(hub.sessionStorage.getItem(storage)),before:2}));
  await delay(20);
  assert.equal(second.nextPage,'/khao-sat/giang-day/789');
  assert.deepEqual(JSON.parse(second.sessionStorage.getItem(storage)).done,[path]);
  second.close();
  const idle=page('/khao-sat','Danh sách khảo sát');
  assert.equal(idle.nextPage,undefined);
  idle.close();
  hub.close();
  const last=page(list,'Cần khảo sát: 0',w.sessionStorage.getItem(storage));
  w.close();
  await delay(15);
  assert.match(last.start.getRootNode().querySelector('output').textContent,/Đã hết khảo sát.*1/);
  last.close();
  const stop=page(path,html);
  stop.start.click();stop.start.click();
  await delay(20);
  assert.match(stop.start.getRootNode().querySelector('output').textContent,/Đã dừng/);
  assert.equal(stop.sessionStorage.length,0);
  stop.close();
  console.log('Batch OK');
})().catch(e=>{console.error(e);process.exit(1)});
