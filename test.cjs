const {JSDOM} = require('jsdom');
const assert = require('node:assert/strict');
const {window:w} = new JSDOM('<form><textarea>Ý kiến</textarea><button>Nộp</button></form>',{
  url:'https://portal.uit.edu.vn/khao-sat/giang-day/23421',runScripts:'outside-only'
});
w.Element.prototype.getClientRects = () => [{}];
const d = w.document;
const form = d.querySelector('form');
const rows = [
  ['Dưới 50%', '50 - 80%', 'Trên 80%'],
  ['Không biết chuẩn đầu ra là gì', 'Dưới 50%', 'Từ 50 đến dưới 70%', 'Từ 70 đến dưới 90%', 'Trên 90%'],
  ...Array(19).fill(['Hoàn toàn không tốt/Không hài lòng','Chưa tốt/Chưa hài lòng','Tốt/Hài lòng','Rất tốt/Rất hài lòng'])
];
form.insertAdjacentHTML('beforeend',rows.map((row,i)=>i<2?
  '<div>'+row.map(t=>`<label><input type=radio name=q${i}>${t}</label>`).join('')+'</div>':
  '<table><tr>'+row.map(t=>`<td><input type=radio name=q${i} aria-label="Câu hỏi — ${t}"></td>`).join('')+'</tr></table>').join(''));
let submits=0;
form.onsubmit=e=>{e.preventDefault();submits++};
form.elements.q3[1].checked=true;
w.eval(require('fs').readFileSync('extension/survey.js','utf8'));
const panel=d.getElementById('uit-quick-survey').shadowRoot;
const fill=()=>panel.querySelector('button').click();
fill();
assert.equal(form.querySelectorAll(':checked').length,1);
panel.querySelectorAll('select').forEach((el,i)=>el.value=[0,3,2][i]);
fill();
fill();
rows.forEach((_,i)=>assert.ok(form.elements['q'+i][[0,3,2,1][i]??2].checked,'q'+i));
assert.equal(form.querySelector('textarea').value,'Ý kiến');
assert.equal(submits,0);
w.close();
console.log('OK');
