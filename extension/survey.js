(() => {
  const choices = [
    ['Dưới 50%', '50 - 80%', 'Trên 80%'],
    ['Không biết chuẩn đầu ra là gì', 'Dưới 50%', 'Từ 50 đến dưới 70%', 'Từ 70 đến dưới 90%', 'Trên 90%'],
    ['Hoàn toàn không tốt/Không hài lòng', 'Chưa tốt/Chưa hài lòng', 'Tốt/Hài lòng', 'Rất tốt/Rất hài lòng']
  ];
  const normalize = value => value.toLowerCase().replace(/\s+/g, '');
  const selector = 'input[type=radio], [role=radio]:not(:has(input[type=radio]))';
  function scan() {
    const radios = [...document.querySelectorAll(selector)].filter(el =>
      !el.closest('[hidden],[inert],[aria-hidden=true]') &&
      (el.getClientRects().length || el.labels?.[0]?.getClientRects().length));
    const groups = [];
    const seen = new Set();
    for (const radio of radios) {
      if (seen.has(radio)) continue;
      let parent = radio.parentElement;
      let items;
      while (parent) {
        items = radios.filter(item => parent.contains(item));
        if (items.length > 1) break;
        parent = parent.parentElement;
      }
      if (!parent) continue;
      const kind = choices.findIndex(list => list.length === items.length);
      if (kind < 0) continue;
      const labels = items.map(el => normalize(el.getAttribute('aria-label') ||
        el.labels?.[0]?.textContent || el.closest('label')?.textContent ||
        el.textContent.trim() || el.parentElement.textContent));
      const matches = choices[kind].every((text,i) => labels[i].endsWith(normalize(text)));
      const headers = parent.closest('table')?.querySelectorAll('th');
      const columns = Array.from(headers || [], th => normalize(th.textContent)).slice(-4);
      if (!matches && !(kind === 2 && choices[2].every((text,i) => columns[i] === normalize(text)))) continue;
      items.forEach(item => seen.add(item));
      groups.push({kind, items});
    }
    return groups;
  }

  const host = document.createElement('div');
  host.id = 'uit-quick-survey';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
    <style>
      :host{all:initial;position:fixed;right:16px;bottom:76px;z-index:2147483646;
        font:14px/1.45 system-ui;color:#16324c;color-scheme:light}
      details{background:white;border-radius:16px;box-shadow:0 6px 32px #00193738;overflow:auto;
        max-height:75vh;max-width:calc(100vw - 32px)}
      summary,button{cursor:pointer;background:#075b68;color:white;font:600 14px system-ui;padding:13px 18px}
      section{padding:16px;width:310px;max-width:100%;box-sizing:border-box}
      label{display:block;font-weight:600}
      select{display:block;width:100%;margin:5px 0 14px;padding:9px;border:1px solid #bccdd6;
        border-radius:8px;font:13px system-ui;background:white;color:#16324c}
      button{border:0;border-radius:10px;width:100%}
      output{display:block;margin-top:10px;font-size:13px}
    </style>
    <details><summary>UIT · Điền nhanh 1.1.3</summary><section>
      <label>Tỷ lệ lên lớp<select></select></label>
      <label>Mức đạt chuẩn đầu ra<select></select></label>
      <label>Đánh giá chung cho các tiêu chí<select></select></label>
      <button type="button">Điền câu còn trống</button>
      <output role="status"></output>
    </section></details>`;
  const fields = [...root.querySelectorAll('select')];
  const status = root.querySelector('output');
  fields.forEach((field,i) => {
    field.add(new Option('Bỏ qua', ''));
    choices[i].forEach((text,j) => field.add(new Option(text, String(j))));
  });
  const checked = item => item.checked || item.getAttribute('aria-checked') === 'true';
  root.querySelector('button').onclick = () => {
    const groups = scan();
    const targets = [];
    for (const {kind,items} of groups) {
      const index = fields[kind].value;
      if (!index || items.some(checked)) continue;
      const target = items[index];
      if (!target.isConnected || target.matches(':disabled,[aria-disabled=true]')) continue;
      target.click();
      targets.push(target);
    }
    setTimeout(() => {
      const count = targets.filter(el => el.isConnected && checked(el)).length;
      status.textContent = !groups.length ? 'Chưa nhận diện được câu hỏi. Hãy đợi phiếu tải xong rồi thử lại.' :
        `Đã xác nhận điền thêm ${count} câu. Nhận diện ${groups.length} câu. Kiểm tra lại trước khi nộp.`;
    }, 200);
  };

  const feedback = ['Giảng viên giảng dạy dễ hiểu.', 'Không có.', 'Không có đề xuất thêm.'];
  const list = '/sinh-vien/khao-sat-giang-day';
  const form = /^\/khao-sat\/giang-day\/\d+(-\d+)*\/?$/;
  const key = 'uit-quick-batch-v111';
  const hub = '/khao-sat';
  const panel = root.querySelector('details');
  const manual = root.querySelector('button');
  const batch = document.createElement('div');
  batch.innerHTML = `<hr><strong>Tự nộp tất cả môn còn lại</strong>
    <p>Trên 80% · Trên 90% · Rất tốt/Rất hài lòng</p>
    <ol>${feedback.map(t => '<li>'+t+'</li>').join('')}</ol>
    <small>Áp dụng cho mọi giảng viên. Chế độ này dùng các mức ghi trên, độc lập với menu điền nhanh.</small>
    <button style="margin-top:10px;background:#a13520" type="button">Bắt đầu tự nộp</button>`;
  status.before(batch);
  const start = batch.querySelector('button');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const visible = el => el.getClientRects().length && !el.closest('[hidden],[inert],[aria-hidden=true]');
  const all = query => [...document.querySelectorAll(query)].filter(visible);
  const tabs = () => all('button[aria-pressed]');
  const boxes = () => all('textarea');
  const transfer = (op,state) => {
    if (globalThis.chrome?.runtime?.sendMessage) {
      return new Promise((resolve,reject)=>chrome.runtime.sendMessage({op,state}, result=>{
        if (chrome.runtime.lastError) reject(Error('Mất kết nối tiện ích. Hãy tải lại trang.'));
        else resolve(result);
      }));
    }
    const previous = JSON.parse(sessionStorage.getItem(key));
    if (op==='save') sessionStorage.setItem(key,JSON.stringify(state));
    else sessionStorage.removeItem(key);
    return previous;
  };
  const save = state => transfer('save',{...state,time:Date.now()});
  let active, path;
  function finish(message) {
    active = null;
    transfer("clear");
    start.textContent = 'Bắt đầu tự nộp';
    manual.disabled = false;
    status.textContent = message;
    panel.open = true;
  }
  function guard(state) {
    if (state !== active || location.pathname !== path) throw Error('Đã đổi trang.');
  }
  async function until(state, check, message, attempts=40) {
    for (let i=0; i<attempts; i++) {
      guard(state);
      const result = check();
      if (result) return result;
      await wait(300);
    }
    throw Error(message);
  }
  async function go(state, target) {
    guard(state);
    await save(state);
    guard(state);
    location.assign(target);
  }
  async function next(state) {
    const remaining = await until(state, () => {
      const match = (document.body.innerText || document.body.textContent).match(/Cần khảo sát\s*:\s*(\d+)/i);
      const links = [...new Set(all('a[href]').filter(a => a.origin === location.origin &&
        form.test(a.pathname) && /Điền khảo sát/i.test(a.textContent)).map(a=>a.pathname))];
      if (!match || (+match[1] && !links.length)) return;
      if (state.last && (links.includes(state.last) || state.before && +match[1]>=state.before)) return;
      return {count:+match[1],links};
    }, 'Chưa xác minh được danh sách sau khi nộp. Hãy kiểm tra trên UIT.');
    if (state.last) state.done.push(state.last);
    if (!remaining.count) return finish('Đã hết khảo sát. Số phiếu đã xác minh: '+state.done.length);
    const target = remaining.links[0];
    if (state.done.includes(target)) throw Error('Phiếu đã xử lý xuất hiện lại.');
    Object.assign(state,{last:null,before:remaining.count,target});
    return go(state,target);
  }
  async function repair(state, index, count) {
    let stable = 0;
    let missing = '';
    for (let attempt=0; attempt<9; attempt++) {
      guard(state);
      if (count>1 && tabs()[index]?.getAttribute('aria-pressed')!=='true')
        throw Error('Thẻ giảng viên đã thay đổi.');
      const groups = scan();
      const comments = boxes();
      if (comments.length!==3 || ![0,1,2].every(k=>groups.some(g=>g.kind===k))) {
        stable = 0;
        missing = 'Chưa nhận diện đủ các phần của phiếu.';
      } else {
        if (groups.some(g=>g.items.slice(0,-1).some(checked)) ||
            comments.some((el,j)=>el.value.trim() && el.value!==feedback[j]))
          throw Error('Có câu trả lời khác mẫu. Đã giữ nguyên để bạn kiểm tra.');
        const empty = groups.filter(g=>!g.items.some(checked));
        const blank = comments.filter(el=>!el.value.trim());
        if (!empty.length && !blank.length) {
          if (++stable===2) return;
        } else {
          stable = 0;
          const names = [...new Set(empty.map(g=>['tỷ lệ lên lớp','chuẩn đầu ra','đánh giá'][g.kind]))];
          if (blank.length) names.push('góp ý');
          missing = 'Chưa lưu được '+names.join(', ')+'.';
          if (attempt) status.textContent = 'Đang điền bù '+names.join(', ')+'…';
          for (const {items} of empty) {
            guard(state);
            const target = items.at(-1);
            if (!target.isConnected) break;
            if (!items.some(checked)) target.click();
            await wait(55);
          }
          guard(state);
          comments.forEach((el,j)=>{
            if (!el.isConnected || el.value.trim()) return;
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(el,feedback[j]);
            for (const type of ['input','change']) el.dispatchEvent(new Event(type,{bubbles:true}));
          });
        }
      }
      await wait(500);
    }
    throw Error(missing || 'Phiếu chưa ổn định.');
  }
  async function fillSections(state) {
    const count = path.split('/').filter(Boolean).pop().split('-').length;
    await until(state,()=>boxes().length===3 && scan().length>=3 &&
      (count===1 || tabs().length===count),'Không nhận diện đủ các phần của phiếu.');
    await wait(650);
    for (let i=0;i<count;i++) {
      guard(state);
      status.textContent = 'Đang điền giảng viên '+(i+1)+'/'+count+' · Đã nộp '+state.done.length;
      if (count>1) {
        if (tabs()[i].getAttribute('aria-pressed')!=='true') tabs()[i].click();
        await until(state,()=>tabs()[i]?.getAttribute('aria-pressed')==='true','Không chuyển được giảng viên.');
        await wait(400);
      }
      await repair(state,i,count);
    }
  }
  async function fill(state) {
    const ready = () => /Đã làm\s*100\s*%/i.test(document.body.textContent) &&
      all('button:enabled').find(b=>b.textContent.trim()==='Nộp phiếu');
    let submit;
    for (let pass=0;pass<3;pass++) {
      await fillSections(state);
      status.textContent = ready() ? 'Sẽ nộp sau 3 giây. Bấm Dừng để hủy.' : 'Đang kiểm tra câu còn trống…';
      await wait(3000);
      guard(state);
      const groups = scan();
      if (groups.length>=3 && groups.every(g=>checked(g.items.at(-1))) &&
          feedback.every((t,j)=>boxes()[j]?.value===t) && (submit=ready())) break;
    }
    if (!submit) throw Error('Phiếu chưa đạt 100% hoặc chưa thể nộp.');
    state.last = path;
    state.target = list;
    await save(state);
    guard(state);
    status.textContent = 'Đang kiểm tra kết quả nộp…';
    submit.click();
    let confirmed = false, polls = 0;
    await until(state,()=>{
      const dialog = all('dialog[open],[role=dialog],[role=alertdialog]').find(el=>/nộp (phiếu|khảo sát)/i.test(el.textContent));
      if (dialog && !confirmed) {
        const ok = [...dialog.querySelectorAll('button:enabled')].find(el=>/^(Xác nhận|Nộp phiếu|Nộp|Đồng ý|Xác nhận nộp)$/i.test(el.textContent.trim()));
        if (ok) {confirmed=true;ok.click();}
        return false;
      }
      if (!dialog && ++polls >= 28 && !all('[role=alert]').length) {
        status.textContent = 'Đang đối chiếu danh sách môn…';
        return true;
      }
      return !dialog && /(?:nộp|gửi|hoàn thành)[^.!?]{0,50}(?:thành công|phiếu khảo sát đã được ghi nhận)|cảm ơn bạn đã (?:tham gia|hoàn thành)/i.test(document.body.innerText);
    },'Chưa xác nhận được kết quả. Kiểm tra thông báo của UIT trước khi tiếp tục.',70);
    return go(state,list);
  }
  function run(state) {
    active = state;
    fields.forEach((field,i)=>field.value=String(choices[i].length-1));
    panel.open = true;
    manual.disabled = true;
    start.textContent = 'Dừng tự nộp';
    status.textContent = 'Đang kiểm tra phiếu…';
    (path===list ? next(state) : fill(state)).catch(error=>{
      if (active===state && location.pathname===path) finish('Đã dừng. '+error.message);
    });
  }
  start.onclick = event => {
    if (!event.isTrusted) return;
    if (active) return finish('Đã dừng. Phiếu đã gửi không thể thu hồi từ đây.');
    if (confirm('Nộp thật tất cả phiếu giảng dạy còn lại cho mọi giảng viên?\nTrên 80% · Trên 90% · Rất tốt/Rất hài lòng\n'+feedback.join('\n'))) {
      run({done:[],target:path});
    }
  };
  async function update() {
    if (path === location.pathname) return;
    path = location.pathname;
    active = null;
    host.remove();
    const current = path;
    if (!form.test(path) && ![hub,hub+'/',list,list+'/'].includes(path)) return;
    const state = globalThis.chrome?.runtime?.sendMessage ? await transfer('take') : transfer('take');
    if (current!==location.pathname) {
      if (state) await save(state);
      return;
    }
    const resume = state && Date.now()-state.time<120000 && Array.isArray(state.done);
    // UIT redirects to the general survey hub, including via client-side navigation.
    if (path===hub || path===hub+'/' || path===list+'/') {
      if (resume && state.target===list && state.last && form.test(state.last)) {
        await save(state);
        location.replace(list);
      }
      return;
    }
    if (!form.test(path) && path!==list) return;
    fields.forEach((field,i) => {
      const pref = 'uit-manual-choice-'+i;
      field.value = sessionStorage.getItem(pref) || '';
      field.onchange = () => sessionStorage.setItem(pref,field.value);
    });
    root.querySelectorAll('label,section>button').forEach(el=>el.hidden=path===list);
    panel.open = false;
    status.textContent = 'Điền nhanh chỉ chọn câu trống. Tự nộp sẽ gửi phiếu thật.';
    document.body.append(host);
    if (resume && state.target===path) run(state);
    else if (state) finish('Đã dừng do đổi trang hoặc quá thời gian.');
  }
  let updating = false;
  async function tick() {
    if (updating) return;
    updating = true;
    try { await update(); }
    finally { updating = false; }
  }
  tick();
  setInterval(tick, 400);
})();
