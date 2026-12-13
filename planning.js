// 机制演示：只处理本例的需求词。工时、报名资料和验收规则均为合成样本。
(function(root) {
  'use strict';
  const request='5 份元件手册，电压和电流统一单位，保留来源页码，交付参数表工具，独立检查';
  // 半天为一个时间单位。相互独立的任务可以并行。
  const specs=[
    ['手册整理',300,[],1,'苏明'],
    ['表格定位',500,[1],1,'林舟'],
    ['字段提取',700,[2],1,'齐安'],
    ['单位换算',550,[3],1,'初七'],
    ['页码追溯',600,[2],2,'阿禾'],
    ['数据合并',550,[4,5],1,'许乔'],
    ['表格导出',500,[6],1,'唐可'],
    ['工具集成',1000,[7],2,'何川'],
    ['数值检查',150,[8],2,'白露'],
    ['来源检查',150,[8],2,'周远']
  ];
  const cues=[
    ['手册','先给文档编号，再找到参数所在行',[1,2]],
    ['统一单位','提取数值后换算电压和电流',[3,4]],
    ['来源页码','定位后并行追踪原页，再与数值合并',[5,6]],
    ['参数表工具','导出、集成后交给两人独立核对',[7,8,9,10]]
  ];
  function inspect(tasks,budget=5000,deadline=5){
    let cost=0, problem='';
    const ends=new Map(), paths=new Map();
    for(const {id,fee,deps} of tasks){
      if(!specs[id-1] || ends.has(id) || deps.some(x=>!ends.has(x)) ||
        !Number.isFinite(fee) || fee<specs[id-1][1])return {passed:false,reason:'重复任务、依赖顺序或报酬有误'};
      ends.set(id,Math.max(0,...deps.map(x=>ends.get(x)))+specs[id-1][3]);
      paths.set(id,new Set([id,...deps.flatMap(x=>[...paths.get(x)])]));
      cost+=fee;
    }
    const days=Math.max(0,...ends.values())/2;
    if(!paths.get(8)?.has(5))problem='缺少页码追溯，交付物无法回查原页';
    else if(![9,10].every(id=>paths.get(id)?.has(8)) || paths.get(8).size!==8 ||
      tasks.some(t=>specs[t.id-1][2].some(id=>!t.deps.includes(id))))problem='生产依赖或两项独立检查不完整';
    else if(cost>budget || days>deadline)problem='超过预算或工期';
    return {cost,days,passed:!problem,reason:problem||'依赖完整，双人检查、预算和工期均符合约定'};
  }
  function analyze(){
    const matches=cues.filter(([cue])=>request.includes(cue));
    const rules=matches.map(([cue,reason,ids])=>({cue,reason,steps:ids.includes(9)
      ? '表格导出 → 工具集成 → 数值、来源并行检查'
      : ids.map(id=>specs[id-1][0]).join(' → ')}));
    const plans=['Miner A','Miner B'].map((name,index)=>{
      // A 只保留数值链路。B 还保留原始页码链路。
      const ids=matches.flatMap(x=>x[2]).filter(id=>index===1 || id!==5);
      const tasks=ids.map(id=>{
        const [title,fee,deps]=specs[id-1];
        return {id,title,fee,deps:deps.filter(d=>ids.includes(d))};
      });
      return {name,tasks,count:tasks.length,...inspect(tasks)};
    });
    return {rules,plans};
  }
  // 固定种子让路演可重放，不能作为真实抽签随机源。
  function draw(names,seed=1){
    const out=names.slice();
    for(let i=out.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function createPool(){
    const jobs=analyze().plans.find(p=>p.passed).tasks;
    let stage='open',others=false,order=[];
    const people=jobs.map(({id})=>{
      const list=Array.from({length:4+id%3},(_,i)=>({
        name:'候选人 '+id+'-'+(i+1),score:95-i*5,conflict:id>8&&i===0
      }));
      if(id===2)list.splice(3,1);
      else list.push({name:specs[id-1][4],score:100,conflict:false});
      return list;
    });
    function snapshot(){
      const rows=jobs.map(({id,title,fee})=>{
        const first=id===2;
        const list=first?people[1]:others?people[id-1]:[];
        const eligible=list.filter(p=>p.score>=85&&!p.conflict);
        const winner=first?order[0]||'':eligible.sort((a,b)=>b.score-a.score)[0]?.name||'';
        return {id,title,fee,applied:list.length,qualified:eligible.length,winner,
          confirmed:first?stage==='confirmed':others&&Boolean(winner)};
      });
      return {rows,stage,others,order:order.slice(),done:rows.every(r=>r.confirmed)};
    }
    function act(action){
      if(action==='demo') ['apply','pass','draw','confirm','others'].forEach(act);
      if(action==='others')others=true;
      if(action==='apply'&&stage==='open'){
        people[1].push({name:'林舟',score:0,conflict:false});stage='applied';
      }else if(action==='pass'&&stage==='applied'){
        people[1].at(-1).score=100;stage='qualified';
      }else if(action==='draw'&&stage==='qualified'){
        order=draw(people[1].filter(x=>x.score>=85).map(x=>x.name));stage='drawn';
      }else if(action==='confirm'&&stage==='drawn')stage='confirmed';
      return snapshot();
    }
    return {snapshot,act};
  }
  root.OpenTaskPlanner=Object.freeze({analyze,createPool,inspect,draw});
})(typeof window==='undefined'?globalThis:window);
