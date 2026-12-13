// OpenTask · 本地机制模拟。以下资料、费率、工期和署名均为虚构样本。
// 运行路径：资源清单 → 订单报价 → 执行三个步骤 → 与独立参考表比对 → 评分。
(function (root) {
  'use strict';
  const registry = [
    {id:'locate-v1', title:'表格定位', name:'林舟', fee:200},
    {id:'normalize-v1', title:'单位换算', name:'初七', fee:200},
    {id:'trace-v1', title:'页码追溯', name:'阿禾', fee:200}
  ];
  const sheets = [
    ['OT-01', 2, '概述\n供电电压|3300|mV\n静态电流|50|μA'],
    ['OT-02', 4, '供电电压|1.8|V\n静态电流|0.3|mA'],
    ['OT-03', 8, '电气特性\n供电电压|5000|mV\n静态电流|1250|μA'],
    ['OT-04', 6, '供电电压|2500|mV\n静态电流|80|μA'],
    ['OT-05', 3, '供电电压|1.2|V\n静态电流|2|mA']
  ];
  const truth = [
    ['OT-01', 3.3, 0.05, 2], ['OT-02', 1.8, 0.3, 4],
    ['OT-03', 5, 1.25, 8], ['OT-04', 2.5, 0.08, 6], ['OT-05', 1.2, 2, 3]
  ].flatMap(([part,v,i,page])=>[
    {part,field:'供电电压',value:v+' V',page},
    {part,field:'静态电流',value:i+' mA',page}
  ]);
  function extract() {
    return sheets.flatMap(([part,page,body])=>body.split('\n')
      .filter(line=>line.includes('|')).map(line=>{
        const [field,raw,unit]=line.split('|');
        const scaled = unit==='mV' || unit==='μA';
        const value = Number(raw)/(scaled?1000:1) + (unit.endsWith('V')?' V':' mA');
        return {part,field,value,page};
      }));
  }
  // 替换为新开发的同规格模块时，假定接口与输出相同。每个新模块报价 800 元。
  function replay(mask, fault='') {
    const used = registry.filter((_,i)=>mask & (1<<i));
    const splits = used.map(({name,fee})=>({name,amount:fee}));
    const license = splits.reduce((sum,s)=>sum+s.amount,0);
    const cost = 2100 + (3-used.length)*800 + 300 + 200 + license;
    const days = 3 + Math.ceil((3-used.length)*2/3);
    const approved = new Set(registry.map(m=>m.id));
    if (fault==='unlicensed') approved.delete(registry[0].id);
    const output = extract();
    if (fault==='wrong') output[0].page++;
    const rows = truth.map((t,i)=>{
      const r=output[i];
      return {...r,ok:r.part===t.part && r.field===t.field && r.value===t.value && r.page===t.page,
        expectedPage:t.page};
    });
    const total=truth.length, correct=rows.filter(r=>r.ok).length;
    const checks = [
      {label:'字段准确率 ≥ 90%',ok:correct/total>=0.9},
      {label:'全部来源页码一致',ok:rows.every(r=>r.page===r.expectedPage)},
      {label:'复用授权完整',ok:used.every(m=>approved.has(m.id))},
      {label:'报价 ≤ 5,000 元',ok:cost<=5000},
      {label:'工期 ≤ 5 天',ok:days<=5}
    ];
    const passed = checks.every(c=>c.ok);
    const score = passed ? +(60*correct/total+25*(1-cost/5000)+15*(1-days/5)).toFixed(2) : 0;
    return {mask,cost,days,license,saved:5000-cost,score,passed,correct,total,rows,checks,splits};
  }
  function evaluate(reuse=true, fault='') {return replay(reuse ? 7 : 0, fault);}
  function plans(fault='') {
    return Array.from({length:8},(_,mask)=>replay(mask,fault)).sort((a,b)=>b.score-a.score);
  }
  root.OpenTaskEngine=Object.freeze({evaluate,plans});
})(typeof window==='undefined'?globalThis:window);
