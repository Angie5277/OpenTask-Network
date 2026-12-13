'use strict';
const el = id => document.getElementById(id);
const pane = el('dialog');
const engine = window.OpenTaskEngine;
const money = n => '¥' + n.toLocaleString('en-US');
const icons = {
  arrow:'M4 12h16m-6-6 6 6-6 6', right:'m9 6 6 6-6 6',
  user:'M14 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m11-3v8m-4-4h8',
  timeline:'M3 12a9 9 0 1 0 2.7-6.4L3 8m0-5v5h5m4-1v5l4 2',
  reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6', close:'M6 6l12 12M6 18 18 6',
  check:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
  net:'M12 8V11H5v5m7-5h7v5M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6z',
  sheet:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11', unit:'M3 7h17l-4-4m5 14H4l4 4M5 12h2m4 0h2m4 0h2',
  trace:'M5 3h14v18H5zM9 8h6m-6 4h4m-4 4h2m4 0h.1',
  cash:'M3 6h18v13H3zM3 7V5l15-3v4M21 10h-6v5h6m-3-2.5h.1'
};
const icon=(key,w=17)=>`<svg focusable="false" aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon,i.closest('.details')?21:17));
const art=`<svg class="art" viewBox="0 0 232 143" aria-hidden="true">
<defs><linearGradient id="paper" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#e2efff"/></linearGradient><linearGradient id="chip" x2="1" y2=".6"><stop stop-color="#698fff"/><stop offset="1" stop-color="#244dd2"/></linearGradient></defs>
<ellipse cx="112" cy="119" rx="80" ry="11" fill="#edf2ff"/>
<g transform="matrix(1 .22 -.58 .76 80 6)" stroke-linejoin="round">
<rect x="4" y="19" width="122" height="115" rx="7" fill="#bfd3fc" stroke="#769be8"/>
<rect x="2" y="11" width="122" height="115" rx="7" fill="#dbe8ff" stroke="#88aaf1"/>
<rect width="122" height="115" rx="7" fill="url(#paper)" stroke="#83a7ef"/>
<path stroke="#93afdd" stroke-width="3" d="M12 15h51M12 24h34M12 34h19M12 45h22M12 54h22M12 63h22"/>
<path d="M12 74h98v30H12zM12 84h98M12 94h98M44 74v30M78 74v30" fill="none" stroke="#7fa2ec"/>
<g transform="translate(64 4)"><path stroke="#678adc" stroke-width="4" d="M6 6v54M15 6v54M24 6v54M33 6v54M42 6v54M-7 18h61M-7 28h61M-7 38h61M-7 48h61"/>
<rect y="10" width="48" height="46" rx="5" fill="#233f94"/><rect y="4" width="48" height="46" rx="5" fill="url(#chip)" stroke="#1a52dc"/>
<rect x="10" y="14" width="28" height="26" fill="#c3dfff" rx="3"/><rect x="14" y="18" width="20" height="18" fill="#456ae5" rx="2"/><circle cx="6" cy="10" r="2" fill="#fff"/></g></g>
<path d="M32 37h10m-5-5v10m154 62h12m-6-6v12" stroke="#799df6" stroke-width="2"/><circle cx="208" cy="49" r="3" fill="#6fd4cb"/></svg>`;
const wires = (reverse=false)=>`<svg aria-hidden="true" class="connector" viewBox="0 0 100 288" preserveAspectRatio="none">
${['M0 144H30Q50 144 50 124V62Q50 42 70 42H100','M0 144H100','M0 144H30Q50 144 50 164V226Q50 246 70 246H100'].map(d=>`<path transform="${reverse?'translate(100 0) scale(-1 1)':''}" d="${d}"/><path class="pulse" style="animation-direction:${reverse?'reverse':'normal'}" transform="${reverse?'translate(100 0) scale(-1 1)':''}" d="${d}"/>`).join('')}
<path class="mobile" d="M10 144H90L65 72M90 144 65 216"/></svg>`;
const modules=['表格定位','单位换算','页码追溯'];
const owners=engine.evaluate(true).splits;
let reuse=true, phase=0, fault='';
const state=()=>engine.evaluate(reuse,fault);
function render(){
 const r=state(), paid=phase===2;
 document.querySelector('[data-act="use"]').setAttribute('aria-pressed',reuse);
 document.querySelector('[data-act="build"]').setAttribute('aria-pressed',!reuse);
 el('diagram').className=reuse?'':'build';
 el('diagram').innerHTML=`
 <div class="card a"><div class="row"><span class="label">项目 A</span><span class="tag">团队已解散</span></div>
 ${art}<h3>元件手册解析工具</h3><p>10 人协作 · 已完成交付</p>
 <div class="row stat"><span>首单已结算</span><b>¥5,000</b></div></div>
 ${wires()}<div class="modules">
 ${owners.map((s,i)=>`<button data-act="owner${i}" class="module"><span class="pic">${icon(['sheet','unit','trace'][i],23)}</span>
 <span><b>${modules[i]}</b><small>${s.name} · ${i?'原作者':'新人首单'}</small></span>
 <span class="money">${reuse?money(s.amount):'不复用'}<small>${reuse?(paid?'已分账':'授权费'):'授权 ¥0'}</small></span><i>${icon('right',15)}</i></button>`).join('')}</div>${wires(true)}
 <div class="card b"><div class="row"><span class="label">项目 B</span><span class="tag ${phase?'on':''}">${['待验收','验收通过','已模拟结算'][phase]}</span></div>
 <h3>带页码的元件参数表</h3><p>新客户 · ${reuse?'复用 3 个已授权模块':'重新开发 3 个模块'}</p>
 <div class="row cost"><span class="price">${money(r.cost)}</span>${reuse?`<span class="saved">节省 ${money(r.saved)}</span>`:'<span class="days">基准报价</span>'}</div>
 <div class="row"><span class="days">工期 ${r.days} 天</span><button class="link" data-act="split">分账明细 ${icon('right',14)}</button></div>
 <button class="primary" data-act="${['verify','pay','split'][phase]}">${['运行验收','模拟结算','查看结算单'][phase]} ${icon('arrow')}</button></div>`;
 el('receipt').innerHTML=`<span class="stamp">${icon('cash',23)}</span><div><strong>林舟已离队 · ${reuse?(paid?'授权费已到账':'预计获得授权费'):'模块未被使用'}</strong>
 <p>${reuse?'保留表格定位模块的授权权益，无需再次接单。':'本次全部重做，首单报酬与贡献凭证不受影响。'}</p></div>
 <span class="receiptAmount">${reuse?'+¥200':'¥0'}</span><button class="link" data-act="owner0">个人贡献凭证 ${icon('right',15)}</button>`;
}
function show(title,html){
 el('title').textContent=title;el('content').innerHTML=html;
 if(!pane.open)pane.showModal();
 pane.scrollTop=0;
}
const row=(name,val)=>`<div class="row entry"><span>${name}</span><b>${val}</b></div>`;
const btn=(id,txt,alt=false)=>`<button class="${alt?'secondary':'primary'}" data-act="${id}">${txt}</button>`;
const event=(name,txt)=>`<div class="event"><strong>${name}</strong><p>${txt}</p></div>`;
function split(){
 const r=state(),paid=phase===2;
 show(paid?'项目 B · 模拟结算单':'项目 B · 报价与分配',`<div class="box ${paid?'good':''}">${paid?'已模拟结算':'当前报价'}　${money(r.cost)}　·　${r.days} 天</div>
 ${row('本单生产'+(reuse?'':'（含 3 项重做）'),money(r.cost-500-r.license))}${row('独立检查',money(300))}${row('集成维护',money(200))}${row('授权费（已计入总额）',money(r.license))}
 ${r.splits.map((s,i)=>row('　'+s.name+' · '+modules[i],money(s.amount))).join('')}
 <p>${reuse?'每项重新开发需 ¥800，按单授权 ¥200。复用 3 项共节省 ¥1,800。':'不使用项目 A 的模块，额外开发成本为 3 × ¥800，原作者不收取本次授权费。'}</p>
 <p>客户按订单支付费用。子网权重独立计算，不参与这笔分账。</p>
 ${paid?btn('owner0','查看林舟的凭证'):phase?btn('pay','模拟结算'):btn('verify','运行验收')}`);
}
function owner(i){
 const name=owners[i].name;
 show(name+' · 个人贡献凭证',`<div class="box">${modules[i]}　v1.0　/　贡献编号 A-00${i+1}</div>
 ${row('项目 A · 人员状态','已离队')}${row('首次交付','独立检查通过')}${row('模块权益','作者保留，按项目授权')}
 ${row('项目 B · '+(reuse?phase===2?'模拟到账':'预计授权费':'未采用'),reuse?'¥200':'¥0')}
 <h3>可核验的交付记录</h3>
 <p>${['识别手册中的参数行，过滤章节标题。','将电压和电流统一为 V 和 mA。','在每条结果中保留原始资料页码。'][i]}依据模块版本、原始任务与验收记录确认署名。</p>
 <p>授权只覆盖指定项目的使用。后续若未采用，原作者仍保留既有凭证。此处展示本地示例，未做外部签发认证。</p>
 ${i===0?btn('newbie','回看林舟的第一次机会',true):''}${btn('split','查看本单分账')}`);
}
function verify(test=''){
 if(phase===2)return split();
 fault=test;
 const r=state(), plan=engine.plans(fault)[0];
 phase=r.passed?1:0;render();
 show('项目 B · 重放验收',`<div class="box ${r.passed?'good':'fail'}">${r.passed?'验收通过':'未通过，禁止结算'}　·　${r.correct}/${r.total} 条正确　·　方案得分 ${r.score}</div>
 <div class="checks">${r.checks.map(c=>`<span class="badge ${c.ok?'':'fail'}">${c.ok?'✓':'×'} ${c.label}</span>`).join('')}</div>
 ${fault==='unlicensed'?`<div class="box">林舟未授权，原方案无效。<br>从 8 种组合重新选择，重做表格定位，复用另两项。报价 ${money(plan.cost)}，其中授权 ¥${plan.license}，工期 ${plan.days} 天，得分 ${plan.score}。仅展示替代报价，未下单。</div>`:fault==='wrong'?'<p>首条记录引用第 3 页，原始证据在第 2 页。即使准确率达标，错页也会触发否决。</p>':''}
 <details ${fault==='wrong'?'open':''}><summary>查看 5 份示例手册的 10 条结果</summary><table><thead><tr><th>元件</th><th>参数</th><th>提取值</th><th>页码</th></tr></thead><tbody>${r.rows.map(a=>`<tr class="${a.ok?'':'fail'}"><td>${a.part}</td><td>${a.field}</td><td>${a.value}</td><td>${a.page} ${a.ok?'✓':'×'}</td></tr>`).join('')}</tbody></table></details>
 ${r.passed?btn('pay','模拟结算 '+money(r.cost)):btn('verify','恢复原始样本并重新验收')}
 <div class="actions">${reuse?btn('unlicensed','模拟林舟未授权',true):''}${btn('wrong','模拟引用错页',true)}</div>
 <p>仅模拟订单分账与验证，不会产生实际交易。</p>`);
}
function pay(){
 if(phase!==1||!state().passed)return;
 phase=2;render();
 show('项目 B · 模拟结算完成',`<div class="box good">客户已结算 ${money(state().cost)}　·　${reuse?'林舟获得 ¥200':'未使用旧模块'}</div>
 <p>${reuse?'林舟已离开原团队，本次没有参加开发。凭项目 A 留下的授权约定，林舟、初七、阿禾各获得 ¥200。':'三项模块全部重新开发，旧团队不参与本单分账。'}</p>
 ${btn('split','核对结算单',true)}${btn('close','返回工作台')}`);
}
function network(){
 show('Bittensor · 生产组织子网',`<div class="box">目标是在固定预算和工期内，组合已有成果与新增工作，交付符合要求的带页码参数表。</div>
 <h3>01　Miner 提交可执行的协作计划</h3><p>项目 A 按需求拆出任务、依赖、赏金与检查岗。Validator 先预检计划，淘汰缺项方案。预检不分配权重。交付后，人工检查者提交证据，Validator 再独立重放打分。</p><h3>另一个例子 · 模块组合</h3><p>输入手册样本、输出要求、模块授权、报价和时限。三个模块都可以复用或重做，共 8 种选择。演示用穷举模拟调度策略，输出组合、工期和总价。</p>
 <h3>02　Validator 独立重放</h3><p>按组合执行表格定位、单位换算与页码追溯。数值与来源对照参考答案，字段准确率至少 90%，页码全对，授权齐全，总价不超过 ¥5,000，工期不超过 5 天。</p>
 <h3>03　生成方案分数</h3><div class="box">60 × 正确率 + 25 × (1 − 成本 / 5000) + 15 × (1 − 天数 / 5)</div>
 <p>任一硬条件失败，方案得零分且无权重。分数用于比较生产方案，不给个人打总分。真实子网拟以多轮重放成绩归一化形成权重，订单费用按独立约定分账。</p>
 <p>本地模拟使用内置样本，假设新旧模块输出等效。未运行真实矿工、链上共识或支付。</p>${btn('close','返回工作台')}`);
}
function newbie(){
 show('林舟的第一单 · 项目 A',`<div class="box">没有历史业绩也能报名。无需头像、面试或熟人推荐。</div>
 ${event('01　公开能力条件','在模拟手册中正确找到指定表格。无商业用途的小题只检验任务所需能力。')}
 ${event('02　合格后进入新人抽签池','项目 A 预留新人名额，合格者同等机会。林舟中签后确认领取。拒绝、未中签均不影响信用。')}
 ${event('03　匿名交付，同工同酬','检查者按交付编号核验表格定位功能。审核前不展示作者身份、履历或人气。')}
 ${step===5?event('04　交付后仍保留权益','林舟完成首单并离队，后续客户可以按 ¥200 每单复用这一版本。')+btn('owner0','查看林舟的贡献凭证'):btn('close','返回分工')}`);
}
function review(){
 show('独立检查悬赏 · ¥300',`<div class="box">项目 B 预算已含两份独立检查，每人 ¥150。合格报告即付费，未发现错误也可获酬。</div>
 ${event('独立分配','从满足条件的检查者中随机分配。利益相关者回避，双方提交前互不可见。')}
 ${event('交付检查证据','按清单核对字段、单位和页码，提交原始资料位置、输入、预期和实际结果。')}
 ${event('检查者也接受抽查','加入已知答案的校准样本，随机重放部分案例。结果冲突交给未参与原单的复核者。')}
 <p>以上为人工检查流程设计。本地演示可运行自动重放环节。</p>${btn(phase===2?'split':'verify',phase===2?'查看结算单':'运行自动验收')}`);
}
function dispute(){
 show('项目 A · 拒付与复核',`<div class="box">${step===5?'已解决 · 复核支持林舟，首单按原约定结算。':'争议示例 · 如果需求方临时要求识别扫描件，如何复核？示例不改变当前验收结果。'}</div>
 ${event('第 1 日 · 已验证事实','双方锁定原始范围，仅需识别可复制文字的手册表格，扫描件不在约定内。')}
 ${event('第 3 日 · 已验证事实','林舟提交表格定位模块，原任务样本全部通过。')}
 ${event('第 4 日 · 发起人陈述','扫描件未识别，要求拒付并给出差评。')}
 ${event('第 4 日 · 林舟申诉','提交原始要求和测试记录，指出扫描件为新增需求。')}
 ${event('第 5 日 · 独立裁决','回避原审核人，复核者重放原始样本。依照首日约定验收，撤销差评对履约的影响，扫描件另行立项。')}
 <p>公开时间线分开呈现事实、陈述、社区意见与裁决。评论数量不决定结算，双方可补证申请纠错。</p>
 ${step===5?btn('owner0','查看林舟的贡献凭证'):btn('close','返回验收')}`);
}
function choose(value){
 if(phase===2&&value!==reuse){
   show('重新模拟另一种方案',`<p>这一轮已结算。切换会清空本轮模拟结果，重新对比另一种报价。不会产生真实付款。</p>${btn(value?'again-use':'again-build','开始新一轮')+btn('close','保留当前结果',true)}`);
   return;
 }
 if(value!==reuse){reuse=value;phase=0;fault='';render()}
}
let step=0, report=null;
const planner=window.OpenTaskPlanner;
let pool=planner.createPool(), analysis=null, checked=false, retry=false;
const selected=()=>checked && analysis.plans.find(p=>p.passed);
function plan(){
 const {rules,plans}=analysis;
 const full=plans.find(p=>p.name==='Miner B');
 const mapping=rules.map(r=>{
   const names=r.steps.split(' → ');
   const budget=full.tasks.reduce((sum,t)=>sum+(names.includes(t.title)?t.fee:0),0);
   return `<div class="mapping"><b>${r.cue}<br><small>${money(budget)}</small></b><div>${r.steps}<p>${r.reason}</p></div></div>`;
 }).join('');
 const offers=plans.map(p=>`<div class="offer ${checked?(p.passed?'good':'fail'):''}">
 <div class="row"><strong>${p.name}　${money(p.cost)}</strong><span>${p.count} 岗 · ${p.days} 天</span></div>
 <p>${checked?(p.passed?'✓ 保留　':'× 淘汰　')+p.reason:p.tasks.some(t=>t.id===5)?'数值与来源页码一同交付':'只提取数值，省去页码追溯'}</p></div>`).join('');
 return heading('Miner 怎么把一句需求拆成任务？','两名 Miner 分别提交可执行的协作计划。这里用本地规则模拟 AI 拆单，按需求词确定交付物、依赖和预算。')+`
 <section class="board planning">
 <div><h3>需求词 → 任务与预算 <small>以 Miner B 为例</small></h3>${mapping}
 <div class="merge"><b>Miner B 的并行分工</b>
 <p>定位后分两路，分别提取并换算数值、追溯页码。两路齐备后，合并数据并导出。</p>
 <button class="link" data-act="dependencies">查看 ${full.count} 岗依赖与逐项预算 ${icon('right')}</button></div></div>
 <div class="candidates"><h3>两份候选计划</h3>${offers}
 <p>Validator 按原需求重放预检，核对页码、依赖和预算。预检不打交付分，也不分配权重。</p>
 ${!checked?btn('precheck','Validator 重放预检'):selected()?btn('join','公开发布合格计划 · 开放报名 '+icon('arrow')):'<strong>无合格方案，暂不能招募</strong>'}</div>
 </section><div class="controls">${back('start','需求单')}</div>`;
}
function dependencies(){
 const p=analysis.plans.find(p=>p.name==='Miner B');
 show('Miner B · 协作计划',`<table><thead><tr><th>岗位</th><th>先收到谁的交付</th><th>赏金</th></tr></thead>
 <tbody>${p.tasks.map(t=>`<tr><td>${t.title}</td><td>${t.deps.map(id=>p.tasks.find(a=>a.id===id).title).join('、')||'原始手册'}</td><td>${money(t.fee)}</td></tr>`).join('')}</tbody></table>
 ${row('合计',money(p.cost))}${btn('close','返回候选计划')}`);
}
function newcomer(s,job){
 const status={
  open:'在公开任务中选中表格定位。新人不需要历史业绩，通过能力小测即可参加抽签。',
  applied:'小测 · 以下哪一行包含可提取的参数？',
  qualified:'答对了！你和其他合格者进入同一抽签池。演示使用固定种子，结果可复现。',
  drawn:'林舟中签，等待本人确认。确认后按交付编号提交，检查者看不到姓名。',
  confirmed:'林舟已确认领取，按编号匿名交付。'
 };
 const action={
  open:btn('apply','以林舟身份报名'),
  applied:btn('miss','① 电气特性',true)+btn('pass','② 供电电压 | 3300 | mV'),
  qualified:btn('draw','在合格者中抽签'),
  drawn:btn('confirm','确认领取')+btn('decline','演练拒领与顺延',true),
  confirmed:''
 };
 return `<h3>新人林舟 · 表格定位</h3>
 <div class="jobPay">${money(job.fee)} <small>任务赏金</small></div>
 <p>${status[s.stage]}</p>
 ${retry?'<div class="box fail">这是章节标题，请找出带数值和单位的行。</div>':''}
 ${action[s.stage]}
 ${s.others?'<p class="pay">✓ 其余 9 岗已完成报名、筛选和确认</p>':btn('others','模拟其余 9 岗报名并确认',s.stage!=='confirmed')}
 ${s.done?btn('team','10 人已确认 · 开始协作 '+icon('arrow')):''}`;
}
function join(){
 const s=pool.snapshot();
 const rows=s.rows.map(r=>`<tr class="${r.id===2?'focusJob':''}"><td>${r.title}</td><td>${money(r.fee)}</td><td>${r.applied}</td><td>${r.qualified}</td>
 <td>${r.confirmed?`<b>${r.winner} ✓</b>`:r.winner?r.winner+' 待确认':'待领取'}</td></tr>`).join('');
 return heading('任务公开了，谁能领到工作？','仅表格定位为新人岗，合格后抽签（固定种子 1）。其余 9 岗按匿名技能样本打分，≥85 分入围，择优后本人确认。两名检查者须回避利益关系。')+`
 <section class="board hiring">
 <div><h3>公开任务 <small>${s.rows.filter(r=>r.confirmed).length} / 10 岗已确认</small></h3>
 <table><thead><tr><th>任务</th><th>赏金</th><th>报名</th><th>合格</th><th>领取状态</th></tr></thead><tbody>${rows}</tbody></table></div>
 <div class="candidate">${newcomer(s,s.rows.find(r=>r.id===2))}</div>
 </section><div class="controls">${back('plan','拆单')}</div>`;
}
function decline(){
 const s=pool.snapshot();
 if(s.stage!=='drawn')return;
 show('独立演练 · 拒领与顺延',`<div class="box">此演练不改变主线名单。</div>
 ${event('林舟拒领','本次不接单，不扣信用。')}
 ${event('顺延给 '+s.order[1],'按同一次抽签的候补顺序发出邀请，等待下一位本人确认。')}
 ${btn('close','结束演练，返回主线')}`);
}
const heading=(title,subtitle)=>`<div class="intro"><div><h1>${title}</h1><p>${subtitle}</p></div></div>`;
const back=(id,label)=>`<button class="link" data-act="${id}">← 返回${label}</button>`;
function brief(){
 return heading('多个 AI 竞争分工方案，十个陌生人合作交付','客户只需选一份计划，参与者无需重复试做。<strong style="color:#164dcc">下一单要复用你的模块，你可以收授权费，也可以拒绝。</strong>')+`
 <section class="board brief">
   <div class="request">
     <div class="identity"><span>陈</span><div><strong>陈悦</strong><p>需求方 · 硬件工程师</p></div></div>
     <h2>我需要一个工具，把 5 份元件手册转成带来源页码的参数表。</h2>
     <p>每次选型，我都要翻手册、换算单位，再逐条找回原页。希望导入手册就能得到一张可以核对的表。</p>
     <div class="sample">${art}<div><strong>5 份可复制文字的手册</strong><p>OT-01 至 OT-05　·　不含扫描件</p></div></div>
   </div>
   <div class="terms"><div class="row"><b>项目 A　/　需求单</b><span class="tag">待发布</span></div>
     <div class="limits"><div>总预算<strong>¥5,000</strong></div><div>交付期限<strong>5 天</strong></div></div>
     <h3>验收约定</h3>
     <p>${icon('sheet')}交付解析工具和 10 条参数记录</p>
     <p>${icon('unit')}供电电压统一为 V，静态电流统一为 mA</p>
     <p>${icon('trace')}准确率至少 90%，来源页码必须全对</p>
     ${btn('plan','发布需求 '+icon('arrow'))}
   </div>
 </section>`;
}
const handoffs=[
 '给 5 份手册编号，交给林舟',
 '找出参数行，交给齐安和阿禾',
 '提取电压、电流和单位，交给初七',
 '统一为 V 和 mA，交给许乔',
 '记录每行原页，交给许乔',
 '按元件和字段配对数值与页码',
 '将许乔的结果排成参数表',
 '串联七项交付，匿名提交工具和表格',
 '对照原文，重算 10 条参数',
 '逐条回查 5 份手册的原页'
];
function team(){
 const people=(from,to)=>pool.snapshot().rows.slice(from,to).map(({winner:name,title:role,id},i)=>`
 <div class="person"><span>${String(from+i+1).padStart(2,'0')}</span>
 <div><strong>${name}</strong>　<b>${role}</b><p>${handoffs[id-1]}</p></div></div>`).join('');
 return heading('10 位互不认识的人，怎样一起交付？','陈悦已发布项目 A，不计入这 10 人。这里展示分工署名，检查者只看到交付编号。')+`
 <section class="board">
 <div class="crew"><div><h3>8 人生产与集成 <small>共 ¥4,700</small></h3><div class="producers">${people(0,8)}</div></div>
 <div class="inspectors"><h3>2 人独立检查 <small>各 ¥150</small></h3>${people(8,10)}
 <p>两人分别收到交付件 A-01，提交前互不可见。报告合格就付费，没找到错误也有报酬。</p></div></div>
 <div class="rookie">${icon('user',21)}<span>新人林舟通过定位小测，在合格者中抽签中选，按编号匿名交付。</span>
 <button class="link" data-act="newbie">查看抽签规则 ${icon('right')}</button></div>
 </section>
 <div class="controls">${back('join','报名领取')}${btn('delivery','下一步 · 查看交付物 '+icon('arrow'))}</div>`;
}
function delivery(){
 const result=report || engine.evaluate(false);
 const bad=result.rows.find(r=>r.page!==r.expectedPage);
 const sample=result.rows[0];
 const line=r=>`<tr class="${r.ok?'':'fail'}"><td>${r.part}</td><td>${r.field}</td><td>${r.value}</td><td>第 ${r.page} 页${r.ok?'':' ×'}</td></tr>`;
 return heading('工具交付了，结果经得起核对吗？','项目 A　/　何川提交解析工具与样表。两人提交检查证据，Validator 独立运行工具，对照参考答案给协作方案打分。')+`
 <section class="board delivery">
 <div><h3>A-01　解析工具输出 <small>5 份手册 · 10 条记录</small></h3>
 <table><thead><tr><th>元件</th><th>参数</th><th>提取值</th><th>来源</th></tr></thead>
 <tbody>${result.rows.map(line).join('')}</tbody></table></div>
 <div class="evidence"><h3>人工检查 · 两份证据已提交</h3>
 <strong>白露　/　数值与单位</strong>
 <p>OT-01 原文为 3300 mV 和 50 μA。换算后为 ${sample.value} 和 ${result.rows[1].value}，10 条数值均相符。</p>
 <strong>周远　/　来源页码</strong>
 <p>OT-01 供电电压在第 ${sample.expectedPage} 页，工具标注第 ${sample.page} 页。${bad?'发现错页，退回集成者修正。':'10 条记录均能回到原页。'}</p>
 <div class="box ${report?result.passed?'good':'fail':''}">${!report?'Validator 待重放 · 对照 10 条独立参考答案':result.passed?
 `验收通过 · ${result.score} 分 · ${result.correct}/${result.total} 条正确 · ${result.days} 天 · ${money(result.cost)}`:
 `拦截结算 · ${result.score} 分 · ${result.correct}/${result.total} 条正确，页码必须全对`}</div>
 <div class="row"><button class="link" data-act="dispute">有争议？查看复核流程</button>
 ${bad?'':'<button class="link" data-act="aWrong">模拟引用错页</button>'}</div>
 ${!report?btn('aCheck','Validator 独立重放验收'):bad?btn('aCheck','修正页码并重新验收'):result.passed?btn('finish','结算首单并解散团队 '+icon('arrow')):btn('aCheck','重新验收')}
 </div></section><div class="controls">${back('team','协作')}<small>Validator 给计划打分 · 多轮得分转权重仅为设计</small></div>`;
}
function navigate(next){
 pane.close();
 if(next>=1 && !analysis)analysis=planner.analyze();
 if(next>=2 && !selected())next=1;
 if(next>=3 && !pool.snapshot().done)next=2;
 if(next===5 && !report?.passed)next=4;
 const changed=step!==next;
 step=next;
 document.querySelectorAll('.tour button').forEach((b,i)=>b.setAttribute('aria-current',i===step?'step':'false'));
 el('finale').hidden=step!==5;
 if(step!==5)el('diagram').replaceChildren();
 el('story').innerHTML=step===5?'':[brief,plan,join,team,delivery][step]();
 if(step===5)render();
 if(changed)window.scrollTo(0,0);
}
function checkA(wrong=false){
 report=wrong?engine.evaluate(false,'wrong'):engine.evaluate(false);
 if(!report.passed)restart(true);
 navigate(4);
 if(window.matchMedia?.('(max-width: 880px)').matches){
   document.querySelector('.evidence').scrollIntoView({block:'nearest'});
 }
}
function preset(next){
 if(next>=2){analysis=planner.analyze();checked=true}
 if(next>=3 && retry)return navigate(2);
 if(next>=3 && selected())pool.act('demo');
 if(next===5 && !report && pool.snapshot().done)report=engine.evaluate(false);
 navigate(next);
}
function reset(){
 pool=planner.createPool();analysis=null;checked=false;retry=false;report=null;
 restart(true);navigate(0);
}
function recruit(action){
 if(step!==2)return;
 if(action==='miss')retry=true;
 else {
   if(action==='pass')retry=false;
   pool.act(action);
 }
 navigate(2);
 if(window.matchMedia?.('(max-width: 880px)').matches)
   document.querySelector('.candidate').scrollIntoView({block:'nearest'});
}
const actions={verify:()=>verify(),pay,split,review,newbie,dispute,network,
 start:()=>navigate(0),plan:()=>navigate(1),join:()=>navigate(2),team:()=>navigate(3),delivery:()=>navigate(4),
 dependencies,decline,precheck:()=>{analysis=planner.analyze();checked=true;navigate(1)},
 aWrong:()=>checkA(true),aCheck:()=>checkA(),finish:()=>navigate(5),
 use:()=>choose(true),build:()=>choose(false),unlicensed:()=>verify('unlicensed'),wrong:()=>verify('wrong'),
 close:()=>pane.close(),reset,'again-use':()=>restart(true),'again-build':()=>restart(false)};
function restart(value){pane.close();phase=0;fault='';reuse=value;if(step===5)render()}
document.addEventListener('click',e=>{
 const id=e.target.closest('[data-act]')?.dataset.act;
 if(!id)return;
 if(id.startsWith('preset'))return preset(Number(id.slice(-1)));
 if(['apply','miss','pass','draw','confirm','others'].includes(id))return recruit(id);
 if(id.startsWith('owner'))owner(+id.slice(-1));else actions[id]();
});
navigate(0);

