// 情绪记忆 设置页 —— 情绪记忆模型 0.1
// 三个页签：心情（含记录）/ 记忆 / 设置（会话绑定 + 导出导入 + 心情设置 + 记忆设置）
// 顶部统一一个「看哪份」：默认看第一个活跃会话，可以下拉切换查看。
window.__ModuleLoader__.load({
  id: 'dsh-emotion-recognition',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement
    const API = '/dsh-emotion-memory'

    const CSS = `
[data-em-wrap]{display:flex;flex-direction:column;gap:4px;font-size:13px;}
[data-em-topbar]{display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;}
[data-em-tabs]{display:flex;gap:6px;}
[data-em-tab]{padding:5px 12px;border-radius:8px;border:1px solid rgba(127,127,127,.25);background:transparent;cursor:pointer;font-size:12px;color:inherit;}
[data-em-tab][data-on]{background:rgba(90,140,255,.15);border-color:rgba(90,140,255,.5);}
[data-em-seg]{display:flex;width:100%;border:1px solid rgba(127,127,127,.25);border-radius:8px;overflow:hidden;margin-bottom:10px;}
[data-em-seg] > button{flex:1;padding:8px 12px;border:0;background:transparent;cursor:pointer;font-size:12px;color:inherit;}
[data-em-seg] > button + button{border-left:1px solid rgba(127,127,127,.25);}
[data-em-seg] > button[data-on]{background:rgba(90,140,255,.15);}
[data-em-hero]{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:12px;background:rgba(127,127,127,.08);border:1px solid transparent;}
[data-em-big]{font-size:22px;font-weight:600;}
[data-em-sub]{font-size:12px;opacity:.72;line-height:1.7;}
[data-em-sec]{display:flex;flex-direction:column;gap:8px;margin-top:20px;}
[data-em-h]{font-size:13px;font-weight:600;opacity:.85;}
[data-em-h2]{font-size:12px;font-weight:600;opacity:.7;margin-top:12px;}
/* 「再次分析」按钮（2026-12-01 小明要的样子）：半透明底（用灰度，跟着主题走，深色主题下也看得见）
   + 黑色边框；禁用时半透明。 */
[data-em-refold]{padding:2px 10px;border-radius:8px;border:1px solid #000;
  background:rgba(127,127,127,.16);color:inherit;font-size:11px;line-height:1.6;cursor:pointer;}
[data-em-refold]:hover{background:rgba(127,127,127,.26);}
[data-em-refold][disabled]{opacity:.5;cursor:default;}
[data-em-note]{font-size:12px;opacity:.7;line-height:1.7;}
[data-em-row]{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;padding:4px 0;}
[data-em-card]{display:flex;flex-direction:column;gap:5px;padding:10px 12px;border-radius:10px;background:rgba(127,127,127,.06);margin-bottom:8px;}
[data-em-sess]{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:10px;border:1px solid rgba(127,127,127,.22);margin-bottom:7px;cursor:pointer;}
[data-em-sess][data-on]{border-color:rgba(90,140,255,.55);background:rgba(90,140,255,.10);}
[data-em-bar]{height:6px;border-radius:3px;background:rgba(127,127,127,.18);overflow:visible;}
/* 心情页那 14 条：描一圈细黑边，浅色的情绪（温和、放松那种）才不会和背景糊在一起 */
[data-em-bar=""]{border:1px solid rgba(0,0,0,.42);}
[data-em-fill]{height:100%;background:rgba(90,140,255,.72);border-radius:3px;}
/* 到了 80% 以上的情绪条会「呼吸」：光晕缓缓收缩、透明度起伏，颜色也跟着微微明暗 */
[data-em-fill][data-lit]{animation:em-breathe 3.6s ease-in-out infinite;}
@keyframes em-breathe{
  0%,100%{opacity:1;filter:brightness(var(--b0,1)) saturate(var(--s0,1));box-shadow:0 0 7px var(--g1,transparent),0 0 16px var(--g2,transparent);}
  50%{opacity:.9;filter:brightness(var(--b1,1.1)) saturate(var(--s1,1));box-shadow:0 0 3px var(--g1,transparent),0 0 8px var(--g2,transparent);}
}
@media (prefers-reduced-motion: reduce){[data-em-fill][data-lit]{animation:none;}}
/* 关系三条轴：各自的"水色"，沿着条子慢慢流（2026-11-26） */
[data-em-fill][data-axis]{background-size:200% 100%;background-position:0% 50%;animation:em-flow 7s linear infinite;}
/* 亲近：0~70% 用「樱云粉 → 云水青 → 浅蓝 → 薄暮蓝」，71~100% 用「暖曦 → 橘粉 → 藕粉 → 雾蓝 → 碧霄」；
   两档上面都飘一层白云（跟着水一起流）。 */
[data-em-fill][data-axis="亲"]{
  background-image:linear-gradient(90deg,#EEB6C6 0%,#F2C6D3 14%,#9FDCE1 42%,#B6D4EE 70%,#B6BEE6 100%);
  /* 颜色层也跟着慢慢流：图比条子宽一倍，来回缓慢平移（反向交替，不会跳帧） */
  background-size:200% 100%;background-repeat:no-repeat;background-position:100% 50%;
  animation:em-drift 22s ease-in-out infinite alternate;position:relative;}
[data-em-fill][data-axis="亲"][data-hot]{
  background-image:linear-gradient(90deg,#F4BC8C 0%,#F7BE79 13%,#FBA187 26%,#FAA9B8 38%,#F9B3CD 50%,#E1DEEE 60%,#CFE3F6 72%,#A6D2EE 85%,#A6D2EE 100%);}
@keyframes em-drift{from{background-position:100% 50%;}to{background-position:0% 50%;}}
[data-em-wisp]{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit;
  background-image:
    radial-gradient(36px 130% at 30px 60%, rgba(255,255,255,.60) 0%, rgba(255,255,255,0) 70%),
    radial-gradient(26px 110% at 120px 40%, rgba(255,255,255,.50) 0%, rgba(255,255,255,0) 72%),
    radial-gradient(44px 150% at 210px 65%, rgba(255,255,255,.44) 0%, rgba(255,255,255,0) 70%);
  background-size:260px 100%,260px 100%,260px 100%;background-repeat:repeat-x;
  animation:em-wisp 11s linear infinite;}
/* 水流方向：（从左往右）白云从 -260px 走回 0，敌/信 的渐变从 200% 走回 0 */
@keyframes em-wisp{from{background-position:-260px 0,-260px 0,-260px 0;}to{background-position:0 0,0 0,0 0;}}
/* 敌视：把轴平均分成六格，左浅右深（小明给的六色），格与格之间留一点过渡；
   它没有「水流」——用暗色内影 + 极慢的内部涌动做「粘稠」感。 */
[data-em-fill][data-axis="敌"]{
  background-image:linear-gradient(90deg,
    #B21F29 0%,#B21F29 13.2%,
    #930510 20.2%,#930510 29.8%,
    #72090F 36.8%,#72090F 46.5%,
    #53080E 53.5%,#53080E 63.2%,
    #3D0B0D 70.2%,#3D0B0D 79.8%,
    #020101 86.8%,#020101 100%);
  background-size:calc(10000% / var(--w, 100)) 100%;background-repeat:no-repeat;background-position:0 0;animation:none;position:relative;
  /* 下垂感：上缘薄高光、下缘更重更宽的暗影，再加一点底部的投影 */
  border-radius:5px 5px 7px 7px;
  box-shadow:inset 0 1px 1px rgba(255,255,255,.20), inset 0 -3px 5px rgba(0,0,0,.46), 0 2px 3px rgba(0,0,0,.10);}
/* 内部涌动：只做很轻的明暗起伏（以前那层把左边压暗了，浅色区现在不加暗层） */
[data-em-goo]{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.9;
  background-image:
    linear-gradient(90deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 28%, rgba(0,0,0,.08) 62%, rgba(0,0,0,.16) 100%),
    radial-gradient(42% 160% at 30% 50%, rgba(255,255,255,.12) 0%, rgba(255,255,255,0) 70%);
  background-size:100% 100%,180% 100%;background-repeat:no-repeat,repeat-x;
  animation:em-goo 48s ease-in-out infinite alternate;}
@keyframes em-goo{from{background-position:0 0,0 0;}to{background-position:0 0,-150px 0;}}
/* 信任：0~100% 全用浅金系五格，左浅右深、格间过渡（不再贴图片纹理） */
[data-em-fill][data-axis="信"]{
  background-image:linear-gradient(90deg,
    #F7E7C6 0%,#F7E7C6 17%,
    #F3D9A4 23%,#F3D9A4 37%,
    #EBCB86 43%,#EBCB86 57%,
    #E5B967 63%,#E5B967 77%,
    #D9A84A 83%,#D9A84A 100%);
  background-size:calc(10000% / var(--w, 100)) 100%;background-repeat:no-repeat;background-position:0 0;animation:none;position:relative;}
@keyframes em-flow{0%{background-position:200% 50%;}100%{background-position:0% 50%;}}
/* 信任轴的「流动」：一道柔和的金光从左往右扫过（不动色带，所以格子位置不会乱） */
[data-em-sheen]{position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:screen;
  background-image:linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,252,236,.55) 45%, rgba(255,255,255,0) 62%);
  background-size:200px 100%;background-repeat:no-repeat;
  animation:em-sheen 6.5s linear infinite;}
@keyframes em-sheen{from{background-position:-220px 0;}to{background-position:calc(100% + 220px) 0;}}
@media (prefers-reduced-motion: reduce){[data-em-fill][data-axis]{animation:none;}[data-em-wisp]{animation:none;}[data-em-flip-back] polygon{animation:none;}}
[data-em-bar="rel"]{height:10px;border-radius:5px;margin-bottom:0;overflow:visible;}
[data-em-meta]{font-size:11px;display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;}
[data-em-meta]>span{opacity:.6;}
/* 名字外面那个直边小方框：**整块底色**按「是哪条轴在给名字上色」来填（亲灰 / 信近黑 / 敌米白），
   里面的名字仍是那条轴的渐变字；字在框里居中。 */
[data-em-meta]>[data-name-box]{opacity:1;display:inline-flex;align-items:center;justify-content:center;
  padding:9px 9px;line-height:1;border:1px solid transparent;border-radius:8px;}
[data-name-box="亲"]{background-color:#26231E;animation:em-edge-cool 9s ease-in-out infinite alternate;}
[data-name-box="信"]{background-color:#26231E;animation:em-edge-gold 7s ease-in-out infinite alternate;}
[data-name-box="敌"]{background-color:#FFFEF8;}
[data-name-box=""]{background-color:rgba(127,127,127,.18);}
/* 方框的边「呼吸」：亲在青蓝和樱粉之间，信在柔金和浅金之间；敌的边色跟着分数走，不动 */
@keyframes em-edge-cool{from{border-color:#9FDCE1;}to{border-color:#F5C6D6;}}
@keyframes em-edge-gold{from{border-color:#D9A84A;}to{border-color:#F7E7C6;}}
/* 背面那两道线照着正面来（2026-11-29）：外线用名字框的呼吸 —— 同一组颜色、同一个节奏，
   只是把 border-color 换成 stroke；内线的颜色由 svg 里的渐变给，自己在流。 */
@keyframes em-line-cool{from{stroke:#9FDCE1;}to{stroke:#F5C6D6;}}
@keyframes em-line-gold{from{stroke:#D9A84A;}to{stroke:#F7E7C6;}}
[data-em-flip-back] polygon[data-em-line="cool"]{animation:em-line-cool 9s ease-in-out infinite alternate;}
[data-em-flip-back] polygon[data-em-line="gold"]{animation:em-line-gold 7s ease-in-out infinite alternate;}
/* 名字跟着最高的那条轴走：亲 / 信 用会流动的渐变字，敌 用解开的几格拼渐变 */
[data-name]{display:inline-block;font-weight:600;background-size:200% 100%;background-position:0% 50%;
  -webkit-background-clip:text;background-clip:text;padding:0;border:0;}
[data-name="亲"]{background-image:linear-gradient(90deg,#EEB6C6,#9FDCE1,#B6BEE6);animation:em-drift 16s ease-in-out infinite alternate;color:transparent;}
[data-name="亲"][data-hot]{background-image:linear-gradient(90deg,#F4BC8C,#FBA187,#F9B3CD,#CFE3F6,#A6D2EE);}
[data-name="信"]{background-image:linear-gradient(90deg,#F7E7C6,#EBCB86,#D9A84A,#F7E7C6);animation:em-drift 14s ease-in-out infinite alternate;color:transparent;}
[data-name="敌"]{background-image:none;}
[data-em-chip]{font-size:11px;padding:1px 7px;border-radius:99px;background:rgba(90,140,255,.14);}
[data-em-input]{padding:6px 9px;border-radius:8px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;font-size:12px;}
[data-em-num]{width:88px;padding:4px 8px;border-radius:7px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;font-size:12px;text-align:right;}
[data-em-btn]{padding:5px 12px;border-radius:8px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;cursor:pointer;font-size:12px;}
[data-em-quote]{font-size:12px;padding:6px 10px;border-left:2px solid rgba(127,127,127,.3);opacity:.85;}
/* 关系条目的「翻面」：正面是名字+三条轴（和原来一模一样，框本身透明看不见），
   点名字上下翻到背面（灰底），写着大肥鱼对这个人的认知与看法。 */
[data-em-flip]{perspective:none;}   /* 不要透视：有透视的话翻转时上下边会一大一小，看着像斜着翻 */
[data-em-flip-inner]{position:relative;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.4,.2,.2,1);}
[data-em-flip][data-open] [data-em-flip-inner]{transform:rotateX(180deg);}
[data-em-flip-front],[data-em-flip-back]{backface-visibility:hidden;-webkit-backface-visibility:hidden;}
/* 背面：**高度跟正面一样**（翻开时整页不跳，2026-11-29 小明定的），内容放在卡内的滚动区里滚。
   滚动区（[data-em-back-body]）四边都比八边形往里收（内边距 20/30），所以字永远落在框内；
   外圈那两道线画在外层的 svg 上，不参与滚动 —— 这样滚到哪儿，框都还在原处。 */
[data-em-flip-back]{position:absolute;inset:0;transform:rotateX(180deg);cursor:pointer;
  background:transparent;overflow:hidden;font-size:13px;line-height:1.7;white-space:pre-wrap;}
/* 背面那圈八边形：矩形四角各切一刀 = 八条边；外层和内层同一个形状，中间留一道空 */
[data-em-flip-back] > svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;}
/* 滚动区要**自己再往里缩一圈**（12px）：滚动条是从元素的 padding 边画出来的，
   要是让滚动区贴到卡片边，那条滚动条就会压在八边形的线上。缩进来之后滚动条落在内线以里，
   文字再用 padding 往里留到离四边 30/20，斜角也撞不上。 */
[data-em-flip-back] > [data-em-back-body]{position:absolute;inset:12px;z-index:1;box-sizing:border-box;
  padding:8px 18px 8px 18px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;
  display:flex;flex-direction:column;gap:4px;
  /* 写字区固定为纯白 #FFFFFF（三种关系一样；2026-11-29 小明试色：#EFF0F1 → #F5F3F2 → #F5FBFE → 纯白），所以字也用固定的深色，
     不然深色主题下会变成浅字配浅底、看不清 */
  color:#26231E;}
/* 卡里那条滚动条（2026-11-29 小明定）：平时完全看不见 → 鼠标进卡才淡出一条很细的（约 3px）
   → 指到条上微微变宽、变深。轨道、四个角一律透明，所以不会有「白底框」。
   ⚠ 这里**绝对不能写 scrollbar-width / scrollbar-color**：Chromium 一看到这两个标准属性，
   就整个不再认 ::-webkit-scrollbar 这套，退回系统原生滚动条 —— hover 时那圈白底框就是这么来的。
   （Firefox 不支持这套，那边只能用系统默认的细条。） */
[data-em-back-body]::-webkit-scrollbar{width:6px;height:6px;}
[data-em-back-body]::-webkit-scrollbar-track,
[data-em-back-body]::-webkit-scrollbar-track-piece,
[data-em-back-body]::-webkit-scrollbar-corner{background:transparent;}
[data-em-back-body]::-webkit-scrollbar-thumb{background-color:transparent;border-radius:99px;
  border:1.5px solid transparent;background-clip:content-box;}
[data-em-back-body]:hover::-webkit-scrollbar-thumb{background-color:rgba(127,127,127,.28);}
[data-em-back-body]::-webkit-scrollbar-thumb:hover{background-color:rgba(127,127,127,.5);border-width:0.5px;}
/* 搜索跳到某人时：留一点上边距（免得被贴顶的搜索栏挡住），并亮一下那一条 */
/* 搜索栏（【关系】和【记忆】共用）：贴顶不动，输入框自己带一层半透明模糊，
   外面不再加底色/圆角——这样两条都还是原来那个白底细框的样子，只是背后会被糊掉。
   注意：sticky 只在**够高的父容器**里才粘得住，所以【记忆】那边把表头、搜索栏、列表放进同一个 sec。 */
[data-em-searchbar]{position:sticky;top:0;z-index:6;padding:2px 0;}
/* 更新键（2026-12-02 晚，小明定的）：底色跟【关系】里亲近那一轴的「名字框」同色（#26231E），
   字和边框都用「金瓜黄 #FCD217 → 覆盆子红 #AC1F18」渐变，两边都在慢慢流动。
   字是普通字，不描边；边框用伪元素画渐变（深色主题下也不会变成白块）。 */
[data-em-update]{position:relative;display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 12px;margin-left:10px;border:0;border-radius:10px;background:#26231E;cursor:pointer;color:inherit;animation:em-upd-breathe 2.6s ease-in-out infinite;}
/* 流动：黄→红→黄 三段，两头同色才接得上；一轮刚好走完一个周期，看不到跳格 */
[data-em-update]::before{content:'';position:absolute;inset:0;border-radius:10px;padding:1.5px;pointer-events:none;background:linear-gradient(90deg,#FCD217,#AC1F18,#FCD217);background-size:200% 100%;animation:em-upd-flow 3.6s linear infinite;animation-delay:var(--ph,0s);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;}
[data-em-update] > span{display:block;font-size:15px;font-weight:600;letter-spacing:1px;line-height:1;background-image:linear-gradient(90deg,#FCD217,#AC1F18,#FCD217);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:em-upd-flow 3.6s linear infinite;animation-delay:var(--ph,0s);}
@keyframes em-upd-flow{from{background-position:200% 50%;}to{background-position:0% 50%;}}
[data-em-update]:hover{animation-duration:1.2s;}
/* 鼠标停上去：字和边框流得快一点（呼吸也快一点，见上面那条） */
[data-em-update]:hover::before,[data-em-update]:hover > span{animation-duration:2.2s;}
@keyframes em-upd-breathe{0%,100%{transform:scale(1);filter:drop-shadow(0 0 3px rgba(252,210,23,.45));opacity:.95}50%{transform:scale(1.04);filter:drop-shadow(0 0 12px rgba(172,31,24,.5));opacity:1}}
@media (prefers-reduced-motion: reduce){[data-em-update]{animation:none}[data-em-update]::before,[data-em-update] > span{animation:none}}
[data-em-searchbar] > input[data-em-input]{width:100%;box-sizing:border-box;
  background:rgba(255,255,255,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}
[data-em-flip]{scroll-margin-top:64px;transition:outline-color .25s;}
[data-em-flip][data-lit]{outline:2px solid rgba(90,140,255,.55);outline-offset:6px;border-radius:12px;}
`

    const 取 = (p) => fetch(API + p).then((r) => r.json())

    function 数字(props) {
      const [v, setV] = React.useState(String(props.值 == null ? '' : props.值))
      React.useEffect(() => { setV(String(props.值 == null ? '' : props.值)) }, [props.值])
      return h('div', {},
        h('label', { 'data-em-row': '', style: { cursor: 'text' } },
          h('span', {}, props.名),
          h('input', {
            'data-em-num': '', type: 'number', step: props.步 || 0.05, value: v,
            onChange: (e) => setV(e.target.value),
            onBlur: () => { const n = Number(v); if (Number.isFinite(n) && n !== Number(props.值)) props.存(props.键, n) },
          })),
        props.说明 ? h('div', { 'data-em-note': '', style: { marginTop: -2, marginBottom: 4 } }, props.说明) : null)
    }

    function 文本(props) {
      const [v, setV] = React.useState(String(props.值 == null ? '' : props.值))
      React.useEffect(() => { setV(String(props.值 == null ? '' : props.值)) }, [props.值])
      return h('div', {},
        h('label', { 'data-em-row': '', style: { cursor: 'text' } },
          h('span', {}, props.名),
          h('input', {
            'data-em-input': '', type: 'text', value: v, placeholder: props.占位 || '',
            onChange: (e) => setV(e.target.value),
            onBlur: () => { if (String(v) !== String(props.值 == null ? '' : props.值)) props.存(props.键, String(v).trim()) },
          })),
        props.说明 ? h('div', { 'data-em-note': '', style: { marginTop: -2, marginBottom: 4 } }, props.说明) : null)
    }

    function 多久前(at) {
      const 分 = Math.max(0, Math.round((Date.now() - Number(at || 0)) / 60000))
      if (!at) return ''
      if (分 < 1) return '刚刚'
      if (分 < 60) return 分 + ' 分钟前'
      const 时 = Math.round(分 / 60)
      if (时 < 24) return 时 + ' 小时前'
      return Math.round(时 / 24) + ' 天前'
    }

    // ── 三条轴的配色：名字、名字框、卡背面那两道线 **共用这一份** ──────────────
    // 2026-11-29 小明要求：关系卡背面的一外一内两道线，颜色和特效要跟正面走 ——
    //   外线 ← 名字框那四条边（含呼吸）；内线 ← 名字本身（含渐变流动）。
    // 所以调色只改这里，正面背面一起变，不会再出现「名字是青的、背面还是灰的」。
    const 敌档 = ['#B21F29', '#930510', '#72090F', '#53080E', '#3D0B0D', '#020101']
    const 敌格数 = (值) => Math.min(6, Math.max(1, Math.ceil(Number(值) / 100 * 6)))
    // 名字的渐变色站（和 CSS 里 [data-name] 的 background-image 一一对应）
    const 名字色站 = (轴, 值) => {
      if (轴 === '敌') return 敌档.slice(0, 敌格数(值))
      if (轴 === '信') return ['#F7E7C6', '#EBCB86', '#D9A84A']
      if (轴 === '亲') return 值 >= 71 ? ['#F4BC8C', '#FBA187', '#F9B3CD', '#CFE3F6', '#A6D2EE'] : ['#EEB6C6', '#9FDCE1', '#B6BEE6']
      return ['rgba(127,127,127,.5)']
    }
    // 名字框：底色 + 四条边的颜色 / 呼吸节奏（'cool' 亲、'gold' 信；敌是死色不呼吸）
    const 框色表 = { 亲: '#26231E', 信: '#26231E', 敌: '#FFFEF8' }
    const 框边 = (轴, 值) => {
      if (轴 === '信') return { 色: '#D9A84A', 动: 'gold' }
      if (轴 === '亲') return { 色: 值 >= 71 ? '#FBA187' : '#9FDCE1', 动: 'cool' }
      if (轴 === '敌') return { 色: 敌档[敌格数(值) - 1], 动: '' }
      return { 色: 'rgba(127,127,127,.5)', 动: '' }
    }

    // 关系账：按人记（心情按会话，关系按人，全局存）
    function 关系页(props) {
      const st = props.st || {}
      const 条 = st.关系 || []
      const [开, set开] = React.useState('')   // 点开了谁（一次只开一个）
      const [搜, set搜] = React.useState('')   // 搜索框里的字
      const [亮, set亮] = React.useState('')   // 刚跳过去的那条，亮一下再灭
      const 百分 = (v) => Math.round(Number(v) * 100)
      // 名字的颜色跟着「最高的那条轴」走：亲/信 用渐变（会流动）；
      // 敌 用「已经解开的那几格」拼成的渐变（52% = 前三格，25% = 前两格）。
      // 信任改用图片里的金液纹路（见 CSS），不再分档配色
      const 敌名 = (v) => {
        const n = 敌格数(v)
        if (n === 1) return { 'data-name': '敌', style: { color: 敌档[0], opacity: 1 } }
        const 站 = 敌档.slice(0, n).map((c, i) => c + ' ' + Math.round(i / (n - 1) * 100) + '%').join(',')
        return { 'data-name': '敌', style: { backgroundImage: 'linear-gradient(90deg,' + 站 + ')', color: 'transparent', opacity: 1 } }
      }
      const 信名 = () => ({ 'data-name': '信', style: { backgroundImage: 'linear-gradient(90deg,#F7E7C6,#EBCB86,#D9A84A)', color: 'transparent', opacity: 1 } })
      // 同分时谁说话（2026-11-27 小明定）：亲近 > 敌视 > 信任 —— 显式写出来，
      // 别指望 sort 的稳定性：数组顺序一改，平手就换人了
      const 轴先后 = { 亲: 0, 敌: 1, 信: 2 }
      const 最高轴 = (r) => {
        const 组 = [['亲', 百分(r.亲)], ['敌', 百分(r.敌)], ['信', 百分(r.信)]]
        组.sort((a, b) => (b[1] - a[1]) || (轴先后[a[0]] - 轴先后[b[0]]))
        return 组[0][1] > 0 ? 组[0] : ['', 0]
      }
      const 名字样式 = (r) => {
        const [轴, 值] = 最高轴(r)
        if (轴 === '敌') return 敌名(值)
        if (轴 === '信') return 信名(值)
        if (!轴) return {}
        return { 'data-name': 轴, 'data-hot': 轴 === '亲' && 值 >= 71 ? '' : undefined }
      }
      // 方框：底色按轴（钛金灰 / 近黑 / 米白），四条边用名字那条轴的主色，四角圆、四边留白一样
      const 框色 = 框色表
      const 边色 = (轴, 值) => 框边(轴, 值).色
      const 名字盒 = (r, 开, 点) => {
        const [轴, 值] = 最高轴(r)
        return h('span', {
          'data-name-box': 轴 || '',
          onClick: 点,
          title: r.看法 ? '点开看我对这个人的看法' : '点开看详情',
          style: { backgroundColor: 框色[轴] || 'rgba(127,127,127,.18)', borderColor: 轴 === '敌' ? 边色(轴, 值) : undefined, cursor: 'pointer' },
        },
          h('span', 名字样式(r), (r.显示 || r.名) + (r.括号 && r.括号 !== (r.显示 || r.名) ? ' (' + r.括号 + ')' : '')))
      }
      // 搜人：名字 / 叫法 / 显示名 / 真名（括号里那个）/ 备注 / 看法 / 账号，都能搜；
      // 2026-12-02 小明发现两件事：
      //   ① 以前只搜 名/昵称/显示，真名、备注、账号里的词搜不到（英文本身没问题，大小写已忽略）；
      //   ② 「找到就滚过去」在面板里不灵（滚不动，看起来像搜不到）。
      // 所以改成**边输边过滤**：只留下匹配的卡，搜不到就是空白，一眼能看出来。
      // 「看法」故意不放进搜索：一页几百字，放进来几乎每条都能命中，等于没筛。
      const 命中 = (r, q) => {
        const s = String(q || '').trim().toLowerCase()
        if (!s) return true
        return [
          r.名, r.昵称, r.显示, r.全名, r.括号,
          Array.isArray(r.账号) ? r.账号.join(' ') : r.账号,
        ].some((x) => String(x || '').toLowerCase().includes(s))
      }
      const 看着的 = 条.filter((r) => 命中(r, 搜))
      // 一条轴 = 名字在左上、分数在右上、条子在下（和「心情」的 14 条一个样子）
      const 轴行 = (key, 名, 值, 条子) => h('div', { key, style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        h('div', { 'data-em-row': '' }, h('span', {}, 名), h('span', {}, 百分(值) + '%')),
        条子)
      return h('div', { 'data-em-sec': '', style: { marginTop: 0 } },
        // 搜索栏：贴在顶上，往下滚也不动（和【记忆】那条同一个外形）
        h('div', { 'data-em-searchbar': '' },
          h('input', {
            'data-em-input': '',
            type: 'search',
            placeholder: '搜关键词：名字、昵称、账号',
            value: 搜,
            onChange: (e) => set搜(e.target.value),
          })),
        h('div', { 'data-em-hero': '' },
          h('div', { 'data-em-big': '' }, '关系列表'),
          h('div', { 'data-em-note': '' }, '「关系」默认为全局模式'),
          h('div', { 'data-em-note': '' }, '「关系」分为三条轴，亲近、敌视与信任，前两轴之间的关联度可调，信任轴则完全独立'),
          h('div', { 'data-em-note': '' }, '此为判定分寸之参考，而非令大肥鱼演戏'),
          ...(搜.trim() ? [h('div', { 'data-em-note': '' }, '筛出 ' + 看着的.length + ' 条（清空搜索框显示全部）')] : [])),
        ...(看着的.length
          ? 看着的.map((r, i) => {
            const 开这条 = 开 === r.名
            // 背面那两道线的颜色/动效跟着正面这条轴走（名字 → 内线，名字框 → 外线）
            const [轴, 值] = 最高轴(r)
            return h('div', { key: r.名, 'data-em-flip': '', 'data-open': 开这条 ? '' : undefined, style: { marginTop: 12 } },
              h('div', { 'data-em-flip-inner': '' },
                h('div', { 'data-em-flip-front': '', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                  h('div', { 'data-em-meta': '', style: { marginBottom: 2 } },
                    名字盒(r, 开这条, () => set开(开这条 ? '' : r.名)),
                    r.虚构 ? h('span', {}, '虚构') : (r.听闻 ? h('span', {}, '听闻') : (r.最近 ? h('span', {}, 多久前(r.最近)) : null))),
                  轴行('亲', '亲近', r.亲,
                    h('div', { 'data-em-bar': 'rel' },
                      h('div', { 'data-em-fill': '', 'data-axis': '亲', 'data-hot': 百分(r.亲) >= 71 ? '' : undefined, style: { width: (百分(r.亲) <= 0 ? 0 : Math.max(2, 百分(r.亲))) + '%' } },
                        h('span', { 'data-em-wisp': '' })))),
                  轴行('敌', '敌视', r.敌,
                    h('div', { 'data-em-bar': 'rel' },
                      h('div', { 'data-em-fill': '', 'data-axis': '敌', style: (() => { const v = Math.max(2, 百分(r.敌)); return { width: (百分(r.敌) <= 0 ? 0 : v) + '%', '--w': v } })() },
                        h('span', { 'data-em-goo': '' })))),
                  // 虚构角色的信任轴不记：角色不会回应、也没有承诺，「兑现」这一栏对它没有意义
                  r.虚构
                    ? h('div', { key: '信', style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                      h('div', { 'data-em-row': '' }, h('span', {}, '信任'), h('span', { title: '虚构角色没有「兑现」这回事' }, '—')),
                      h('div', { 'data-em-bar': 'rel', style: { opacity: 0.25 } },
                        h('div', { 'data-em-fill': '', 'data-axis': '信', style: { width: 0 } }, h('span', { 'data-em-sheen': '' }))))
                    : 轴行('信', '信任', r.信,
                      h('div', { 'data-em-bar': 'rel' },
                        h('div', { 'data-em-fill': '', 'data-axis': '信', style: (() => { const v = Math.max(2, 百分(r.信)); return { width: (百分(r.信) <= 0 ? 0 : v) + '%', '--w': v } })() },
                          h('span', { 'data-em-sheen': '' }))))),
                h(背面卡, {
                  r,
                  内站: 名字色站(轴, 值),
                  外: 框边(轴, 值),
                  框底: 框色[轴] || 'rgba(127,127,127,.18)',   // 两道线之间那一圈：跟名字框同一个底色
                  内动: 轴 === '亲' || 轴 === '信',   // 敌是解开的死色，不流动
                  序号: i,
                  onClose: () => set开(''),
                })))
          })
          : [h('div', { 'data-em-note': '' }, 搜.trim() ? '没有匹配的卡（换个词试试）' : '还没记下谁 —— 聊几轮就有了')]))
    }

    // 关系卡背面：一块「八边形」牌子（矩形四角各切 45°）。
    // 按**真实像素**算几何：卡片自己量宽高，所以外线到内线的距离上下左右一样宽，切角也是真 45°。
    function 背面卡(props) {
      const r = props.r || {}
      const 节点 = React.useRef(null)
      const [尺, set尺] = React.useState({ w: 0, h: 0 })
      React.useEffect(() => {
        const el = 节点.current
        if (!el || typeof ResizeObserver === 'undefined') return
        const 量 = () => set尺({ w: el.clientWidth || 0, h: el.clientHeight || 0 })
        量()
        const ro = new ResizeObserver(量)
        ro.observe(el)
        return () => ro.disconnect()
      }, [])
      // ⚠ 别解构成 h：h 是上面那个 createElement 的名字，被高度数字盖掉就 h is not a function，
      //   整个面板直接白屏（2026-11-28 就是这么白的）。高度一律叫 高。
      const { w, h: 高 } = 尺
      const 边 = 2.5                                            // 外线离卡片边
      const 距 = 7                                              // 外线 → 内线（四边一样宽）
      // 45° 切角：2026-11-29 小明说太小不了、切太大，吃进卡面；收到 h/9（10~20）。
      // 卡片矮就自动收小，太高也不会变成一大块斜角。
      const 切 = Math.max(10, Math.min(20, Math.round(高 / 9)))
      const 点 = (边距, c) => {
        const x1 = 边距, x2 = w - 边距, y1 = 边距, y2 = 高 - 边距
        return [
          [x1 + c, y1], [x2 - c, y1], [x2, y1 + c], [x2, y2 - c],
          [x2 - c, y2], [x1 + c, y2], [x1, y2 - c], [x1, y1 + c],
        ].map(([x, y]) => Math.round(x * 10) / 10 + ',' + Math.round(y * 10) / 10).join(' ')
      }
      // 同一组点写成 path（画「两道线之间那一圈」要用 evenodd 抠出内圈）
      const 路 = (边距, c) => {
        const x1 = 边距, x2 = w - 边距, y1 = 边距, y2 = 高 - 边距
        return [
          [x1 + c, y1], [x2 - c, y1], [x2, y1 + c], [x2, y2 - c],
          [x2 - c, y2], [x1 + c, y2], [x1, y2 - c], [x1, y1 + c],
        ].map(([x, y], k) => (k ? 'L' : 'M') + (Math.round(x * 10) / 10) + ' ' + (Math.round(y * 10) / 10)).join(' ') + ' Z'
      }
      // 内框：四边各缩 距；斜边要保持平行，所以切角少收 距×(√2−1)
      const 内边 = 边 + 距
      const 内切 = Math.max(6, 切 - 距 * (2 - Math.SQRT2))   // 让斜边的垂直间距也等于 距
      const 有尺 = w > 40 && 高 > 30
      // ── 背面那两道线的颜色/特效：跟正面走（2026-11-29 小明要求）──────────────
      //   外线 ← 名字框那四条边：同一个色、同一个呼吸节奏（亲 9s 青↔粉 / 信 7s 金）
      //   内线 ← 名字本身：同一组渐变色，做成周期渐变让它沿着线慢慢流
      const 外 = props.外 || { 色: 'rgba(127,127,127,.5)', 动: '' }
      const 内站 = (props.内站 && props.内站.length) ? props.内站 : ['rgba(127,127,127,.5)']
      // 两道线之间那一圈：填「名字框的底色」——亲/信 是钛金灰（近黑），敌 是米白（2026-11-29 小明要求）
      const 框底 = props.框底 || 'rgba(127,127,127,.18)'
      const 梯度id = 'em-flip-line-' + (props.序号 == null ? 0 : props.序号)
      // 回文色站（首尾同色）+ spreadMethod=repeat：这样按一个周期平移就等于自己叠自己，接缝看不出来
      const 回文 = 内站.length < 2 ? [内站[0], 内站[0], 内站[0]] : [...内站, ...内站.slice(1, -1).reverse()]
      const 周期 = 0.25
      return h('div', { 'data-em-flip-back': '', ref: 节点, onClick: props.onClose },
        h('svg', { viewBox: '0 0 ' + (w || 1) + ' ' + (高 || 1), preserveAspectRatio: 'none', 'aria-hidden': 'true' },
          h('defs', {},
            h('linearGradient', {
              id: 梯度id, gradientUnits: 'objectBoundingBox', spreadMethod: 'repeat',
              x1: '0', y1: '0', x2: String(周期), y2: '0',
            },
              ...回文.map((c, k) => h('stop', {
                key: k,
                offset: (Math.round(k / (回文.length - 1) * 1000) / 10) + '%',
                stopColor: c,
              })),
              // 走一个周期 = 严丝合缝地循环一圈；敌是死色就不动
              props.内动 && 回文.length > 2
                ? h('animateTransform', {
                  attributeName: 'gradientTransform', type: 'translate',
                  values: '0 0;' + 周期 + ' 0', dur: '7s', repeatCount: 'indefinite',
                })
                : null)),
          ...(有尺 ? [
            // 两道线之间那一圈：外圈路径 + 内圈路径，evenodd 抠掉中间 → 只剩那一圈
            h('path', { key: 'ring', d: 路(边, 切) + ' ' + 路(内边, 内切), fill: 框底, fillRule: 'evenodd' }),
            h('polygon', { key: 'f', points: 点(内边, 内切), fill: '#FFFFFF' }),
            h('polygon', {
              key: 'o', points: 点(边, 切), fill: 'none', stroke: 外.色,
              'data-em-line': 外.动 || undefined, strokeWidth: 2, strokeLinejoin: 'round',
            }),
            h('polygon', {
              key: 'i', points: 点(内边, 内切), fill: 'none',
              stroke: 'url(#' + 梯度id + ')', strokeWidth: 2, strokeLinejoin: 'round',
            }),
          ] : [])),
        h('div', { 'data-em-back-body': '' },
          h('div', { style: { fontSize: 11, letterSpacing: '.04em', opacity: 0.55 } }, '我对' + (r.显示 || r.名) + '的认知与看法'),
          h('div', {}, r.看法 || '（还没写过）'),
          r.全名 && r.全名 !== r.名 ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '她自己认可的名字：' + r.全名) : null,
          // 虚构角色写「来源」（出自哪本书 / 哪部剧 / 哪个神话体系）；真人写「账号」
          r.虚构
            ? (r.来源 ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '来源：' + r.来源) : null)
            : (r.账号 && r.账号.length ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '账号：' + r.账号.join('、'))
              : (r.名 && r.名 !== (r.显示 || '') ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '账号：' + r.名) : null)),
          // 「记录时间」= 这条看法最后一次写下 / 改动的时间（看法于）——2026-12-01 小明确认：
          // 取的是看法的时间没错，但标签就用「记录时间」，别另起名字。
          r.看法于
            ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '记录时间：' + 多久前(r.看法于))
            : (r.看法 ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '记录时间：（时间没记下来）') : null),
          r.备注 ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '备注：' + r.备注) : null,
          r.听闻 ? h('div', { style: { fontSize: 11, opacity: 0.5 } }, '还没打过交道，只是听人说起过') : null,
          h('div', { style: { fontSize: 11, opacity: 0.4, marginTop: 'auto' } }, '点一下翻回正面')))
    }

    // 一条候选记忆：默认只显示分数，点「为什么」展开分项（2026-11-26，借鉴 dsh-noema 的 explain）
    function 候选行(props) {
      const c = props.c || {}
      const [开, set开] = React.useState(false)
      const 项 = c.项
      const 是联想 = Boolean(项 && 项.联想)
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2 } },
        h('div', { 'data-em-row': '', style: { gap: 6, alignItems: 'center' } },
          h('span', { 'data-em-chip': '', style: { background: c.命中 ? 'rgba(90,200,140,.22)' : 'rgba(127,127,127,.16)' } }, c.命中 ? '命中' : '未命中'),
          是联想 ? h('span', { 'data-em-chip': '', style: { background: 'rgba(160,120,220,.22)' } }, '联想') : null,
          h('span', {}, c.分 + '：' + c.text),
          项 ? h('button', { 'data-em-tab': '', style: { padding: '0 6px', fontSize: 11 }, onClick: () => set开(!开) }, 开 ? '收起' : '为什么') : null),
        开 && 项 && 项.联想
          ? h('div', { 'data-em-note': '', style: { marginLeft: 12 } },
            '联想：顺着「' + (c.桥文 || c.桥 || '某个词') + '」牵出来的（强度 ' + 项.联想 + '）')
          : 开 && 项
          ? h('div', { 'data-em-note': '', style: { marginLeft: 12 } },
            '新鲜 ' + 项.新鲜 + '×' + 项.权.新鲜 + '　重要 ' + 项.重要 + '×' + 项.权.重要
            + '　相关 ' + 项.相关 + '×' + 项.权.相关 + '　心境 ' + 项.一致 + '×' + 项.权.心境
            + '　→ 合计 ' + 项.合计
            + (c.来源 && c.来源.indexOf('向量') >= 0 ? '（向量也命中了 ' + (c.语义 || 0) + '）' : '（纯字面）')
            + '　门槛 ' + (props.门槛 || 0.45))
          : null)
    }
    // 「想起」这一块（2026-12-01 小明说未命中太吵）：**默认只显示命中的**，
    // 未命中的候选收进一个可展开的按钮 —— 它们还有用（「差一点被想起」、查门槛全看它们），只是不该摊在页面上。
    function 想起块(props) {
      const 想 = props.想 || {}
      const 全 = Array.isArray(想.候选) ? 想.候选 : []
      const 中 = 全.filter((c) => c && c.命中)
      const 没中 = 全.filter((c) => c && !c.命中)
      const [开, set开] = React.useState(false)
      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 3 } },
        h('div', { 'data-em-meta': '' },
          h('span', {}, 想.命中 ? '本轮命中' : '本轮未命中'),
          h('span', {}, 想.原因 || '')),
        ...(中.length ? 中.map((c, k) => h(候选行, { key: 'y' + k, c })) : [h('div', { key: 'none', 'data-em-meta': '' }, 全.length ? '没有命中' : '没有候选')]),
        ...(没中.length
          ? [
            h('button', {
              key: 'toggle', 'data-em-tab': '', style: { padding: '0 6px', fontSize: 11, marginTop: 2, marginRight: 'auto' },
              onClick: () => set开(!开),
            }, 开 ? ('收起未命中（' + 没中.length + '）') : ('未命中 ' + 没中.length + ' 条（差一点，点开看）')),
            ...(开 ? 没中.map((c, k) => h(候选行, { key: 'n' + k, c })) : []),
          ]
          : []))
    }

    function 记录页(props) {
      const [条, set条] = React.useState([])
      const [错, set错] = React.useState('')
      React.useEffect(() => {
        if (!props.会话) return
        取('/timeline?session=' + encodeURIComponent(props.会话))
          .then((j) => set条(j.条 || []))
          .catch((e) => set错((e && e.message) || '读不到'))
      }, [props.会话])
      return h('div', { 'data-em-sec': '' },
        h('div', { 'data-em-h': '' }, '记录'),
        h('div', { 'data-em-note': '' }, '每轮记一条：原文、心情变化、记忆回想与判断确信度'),
        ...(条.length ? 条.map((t, i) => h('div', { key: i, 'data-em-card': '' },
          h('div', { 'data-em-meta': '' },
            h('span', {}, new Date(t.at).toLocaleString()),
            h('span', { 'data-em-chip': '' }, (t.词 || '—') + (t.前pad && t.pad ? '　P ' + t.前pad.P + '→' + t.pad.P + ' A ' + t.前pad.A + '→' + t.pad.A + ' D ' + t.前pad.D + '→' + t.pad.D : '　P' + t.pad.P + ' A' + t.pad.A + ' D' + t.pad.D)),
            h('span', {}, '精力 ' + t.精力),
            h('span', {}, '可信 ' + t.置信)),
          h('div', { 'data-em-quote': '' }, '原话：' + (t.原文 ? (t.原文.length > 120 ? t.原文.slice(0, 120) + '…' : t.原文) : '（没采到）')),
          h('div', {}, t.理由 || '—'),
          h(想起块, { 想: t.想起 }),
          h('div', { 'data-em-meta': '' },
            '评估：好 ' + t.评估.愿 + '　激起 ' + t.评估.激 + '　掌控 ' + t.评估.控 + '　意外 ' + t.评估.意外 + (t.评估.指向 ? '　指向 ' + t.评估.指向 : '') + (t.评估.关系权力 ? '　关系权力 ' + t.评估.关系权力 : ''))))
          : [h('div', { 'data-em-note': '', key: 'none' }, 错 ? ('读不到记录：' + 错) : '还没有记录')]))
    }

    // 生理状态词：她打了也不折算成情绪，只在界面上说明「暂不分析」。
    const 生理词 = ['累', '困', '饿', '乏', '倦', '疲惫', '困倦', '没精神', '熬夜', '撑不住', '酸痛', '头疼', '不舒服', '想睡',
      // 2026-11-26 补：犯困这类常见说法直接认成生理，不用等折算模型判一次
      '犯困', '好困', '困死', '睡不醒', '打瞌睡', '犯饿', '没力气', '乏力', '没劲', '头晕', '想躺着', '一动不动']
    // 情绪条的颜色：按 Plutchik 情绪轮的家族配色（joy 黄、anticipation 橙、trust 绿、surprise 青、
    // sadness 蓝、disgust 紫、anger 红；serenity/apprehension 等变体取同族的浅/深色）。
    const 情绪色 = {
        喜悦: '#FFD700', 乐观: '#FF9A3C', 放松: '#F8E7B9', 惊讶: '#4fb3c9',
        温和: '#D3C9BE', 依赖: '#EDB4C4', 无聊: '#9a9a9a', 悲伤: '#5b7fc4',
        恐惧: '#000000', 焦虑: '#FFB11B', 轻蔑: '#9575CD', 厌恶: '#5E4FA2',
        怨恨: '#a33c3c', 敌意: '#951322',
    }
    const 取色 = (词) => 情绪色[词] || 'rgba(90,140,255,.72)'
    // 情绪条的颜色（2026-11-26 晚，小明要的）：平时一律淡蓝；到 80% 起显出自己那一族的颜色，
    // 分数越高越亮（80% → 暗一点的本色，100% 及以上 → 最亮 + 原有的呼吸发光）。
    const 条色 = (词, 百分) => {
      const v = Math.max(0, Math.min(140, Number(百分) || 0))
      // 不到 80%：黑色斜杠（垫一层极淡的底，短条也看得见）
      if (v < 80) {
        return {
          backgroundColor: 'rgba(90,100,115,.10)',
          backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,.78) 0 1.5px, rgba(0,0,0,0) 1.5px 7px)',
        }
      }
      const t = Math.min(1, (v - 80) / 20)   // 80% → 0，100% 及以上 → 1
      const c = 取色(词)
      // 不改浅色：一律按分数提亮 + 轻微加饱和（浅色会不会糊，先看效果再说）
      const 底亮 = 0.80 + t * 0.60
      const 底饱 = 0.90 + t * 0.35
      // 变色之后往外冒一点微光（萤火虫那种）；呼吸时靠这几个变量动，别写死
      return {
        background: c,
        filter: 'brightness(' + 底亮.toFixed(2) + ') saturate(' + 底饱.toFixed(2) + ')',
        boxShadow: '0 0 ' + Math.round(4 + t * 4) + 'px ' + 半透明(c, 0.55) + ', 0 0 ' + Math.round(10 + t * 10) + 'px ' + 半透明(c, 0.30),
        '--b0': 底亮.toFixed(2),
        '--b1': (底亮 + 0.12).toFixed(2),
        '--s0': 底饱.toFixed(2),
        '--s1': (底饱 + 0.05).toFixed(2),
        '--g1': 半透明(c, 0.55),
        '--g2': 半透明(c, 0.30),
      }
    }
    // 卡片跟着变色（2026-11-26 晚，小明要的）：有情绪到 80% 时，卡片主体保持白，
    // 右上角透出那一族的颜色、边沿一条细线；多条（最多取 3 条）由浅到深做渐变。
    // 只变色，不发光、不呼吸（呼吸留给情绪条自己）。
    const 半透明 = (色, a) => {
      const s = String(色 || '').trim()
      if (s.charAt(0) === '#') {
        const h = s.slice(1)
        const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h
        const r = parseInt(n.slice(0, 2), 16) || 0
        const g = parseInt(n.slice(2, 4), 16) || 0
        const b = parseInt(n.slice(4, 6), 16) || 0
        return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'
      }
      if (/^rgba?\(/.test(s)) return s.replace(/,\s*[\d.]+\)$/, ',' + a + ')')
      return s
    }
    // 卡片右上角那片颜色：三个可调的数在设置页「卡片配色」里
    //   卡面色浓度（0~0.8，默认 0.36）· 卡片椭圆大小（px，默认 300）· 卡片过渡软度（0~1，默认 0.5）
    const 卡面 = (高们, 配 = {}) => {
      const 用 = (高们 || []).slice(0, 3)   // 分数高的在前 = 最贴角落、最浓的那层
      if (!用.length) return null
      const 取数 = (v, 默, lo, hi) => (Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Number(v))) : 默)
      const 浓 = 取数(配.卡面色浓度, 0.36, 0, 0.8)
      const 大小 = 取数(配.卡片椭圆大小, 300, 60, 900)
      const 软 = 取数(配.卡片过渡软度, 0.5, 0, 1)
      const 比1 = 0.8 - 0.6 * 软   // 中间停靠点的不透明度比例：越软，中间越淡
      const 比2 = 0.3 - 0.3 * 软
      // 以右上角为圆心做椭圆：边界是一条向外凸的弧 —— 一眼看不出三角形，过渡也更自然。
      // 分数越低的层，椭圆越大、越淡。
      const 图 = 用.map(([词, v], i) => {
        const t = Math.min(1, (Number(v) - 80) / 20)
        const a = Math.min(浓, 浓 * (0.5 + t * 0.5)) * (1 - i * 0.2)
        const 宽 = Math.round(大小 * (1 + i * 0.5))
        const 高 = Math.round(大小 * 0.55 * (1 + i * 0.58))
        const c = 取色(词)
        return 'radial-gradient(ellipse ' + 宽 + 'px ' + 高 + 'px at 100% 0%, ' +
          半透明(c, a.toFixed(2)) + ' 0%, ' +
          半透明(c, (a * 比1).toFixed(2)) + ' 40%, ' +
          半透明(c, (a * 比2).toFixed(2)) + ' 70%, ' +
          半透明(c, 0) + ' 100%)'
      })
      const 主 = 用[0][0]
      return {
        backgroundColor: '#ffffff',
        backgroundImage: 图.join(', '),
        borderColor: 半透明(取色(主), 0.7),
      }
    }
    // 她自己的词 → 14 个通道（2026-11-25 重写，按文献不再是拍脑袋的系数）。
    //
    // 依据一：Plutchik 情绪轮（1980/2001）的 8 个基本情绪 + 组合规则。
    //   14 通道 ↔ 基本情绪的对应：
    //     喜悦=joy；乐观=anticipation；放松=joy 的低强度(serenity)；惊讶=surprise；
    //     依赖/温和=trust；悲伤=sadness；恐惧=fear；焦虑=fear 的高唤醒(apprehension)；
    //     厌恶=disgust；敌意=anger；轻蔑=disgust+anger；怨恨=anger 的长期化；
    //     无聊=低唤醒（Plutchik 没有对应的基本情绪，只能算「低唤醒」）。
    //   组合规则（直接照 Plutchik）：爱=joy+trust；轻蔑=disgust+anger；失望=sadness+surprise；
    //   敬畏=fear+surprise；悔恨=sadness+disgust。
    //
    // 依据二：大连理工情感词汇本体库的 7 大类 21 小类（乐/好/怒/哀/惧/恶/惊）。
    //   每个词的归类按它来，例如「安心」是「乐」下的小类 PE（安心：踏实、宽心、定心丸），
    //   所以安心 = trust + 低唤醒 joy，落到「放松 + 依赖」。
    //
    // 生理状态（累、困、饿……）不在此表，之后单独列。
    const 近义 = {
      // 乐（PA 快乐）＝ joy
      开心: { 喜悦: 1 }, 高兴: { 喜悦: 1 }, 快乐: { 喜悦: 1 }, 喜悦: { 喜悦: 1 },
      // 乐（PE 安心）＝ trust + serenity
      安心: { 放松: 0.6, 依赖: 0.4 }, 平静: { 放松: 1 }, 松: { 放松: 1 }, 踏实: { 放松: 0.6, 依赖: 0.4 },
      // 好（相信/喜爱/祝愿）＝ trust 系
      相信: { 依赖: 0.7, 温和: 0.3 }, 信任: { 依赖: 1 }, 喜爱: { 喜悦: 0.5, 依赖: 0.5 }, 爱: { 喜悦: 0.5, 依赖: 0.5 },
      感动: { 温和: 0.5, 依赖: 0.3, 喜悦: 0.2 }, 满足: { 乐观: 0.5, 放松: 0.4 },
      // 期待＝anticipation
      期待: { 乐观: 1 }, 盼望: { 乐观: 0.8, 依赖: 0.2 }, 希望: { 乐观: 1 },
      // 惊＝surprise；好奇＝anticipation + surprise
      好奇: { 乐观: 0.5, 惊讶: 0.5 }, 惊奇: { 惊讶: 1 }, 惊讶: { 惊讶: 1 },
      // 哀（悲伤/失望/疚/思）
      难过: { 悲伤: 1 }, 伤心: { 悲伤: 1 }, 悲伤: { 悲伤: 1 }, 哭: { 悲伤: 1 },
      失望: { 悲伤: 0.6, 惊讶: 0.2 }, 委屈: { 悲伤: 0.6, 恐惧: 0.2 },
      孤单: { 悲伤: 0.7, 无聊: 0.2 },
      想念: { 依赖: 0.6, 悲伤: 0.3 }, 思念: { 依赖: 0.6, 悲伤: 0.3 }, 想: { 依赖: 0.6, 悲伤: 0.3 },
      // 惧（恐惧/慌/羞）
      害怕: { 恐惧: 1 }, 恐惧: { 恐惧: 1 }, 紧张: { 焦虑: 1 }, 焦虑: { 焦虑: 1 },
      担心: { 焦虑: 0.8, 恐惧: 0.2 }, 慌: { 焦虑: 0.8, 恐惧: 0.2 },
      害羞: { 依赖: 0.4, 温和: 0.3, 焦虑: 0.2 },
      // 怒（angry）：Plutchik 的强度分级里 annoyance（烦）是 anger 的低强度（annoyance→anger→rage）；
      // 大连理工词库把「烦闷」归在「恶」类（NE）；中文的「烦」常夹一点焦躁，所以
      // 烦 = 敌意(anger) 0.5 + 厌恶(disgust/恶) 0.25 + 焦虑 0.25。
      生气: { 敌意: 1 }, 愤怒: { 敌意: 1 },
      烦: { 敌意: 0.5, 厌恶: 0.25, 焦虑: 0.25 }, 烦躁: { 敌意: 0.5, 厌恶: 0.25, 焦虑: 0.25 },
      心烦: { 敌意: 0.5, 厌恶: 0.25, 焦虑: 0.25 }, 烦闷: { 敌意: 0.4, 厌恶: 0.4, 焦虑: 0.2 },
      // 恶（厌恶/轻蔑/怨恨/嫉妒）
      讨厌: { 厌恶: 1 }, 厌恶: { 厌恶: 1 },
      看不起: { 轻蔑: 0.7, 厌恶: 0.3 }, 轻蔑: { 轻蔑: 1 },
      恨: { 怨恨: 0.5, 敌意: 0.5 }, 怨恨: { 怨恨: 1 },
      嫉妒: { 怨恨: 0.4, 悲伤: 0.3, 敌意: 0.2 },
      // 没有 Plutchik 基本情绪对应的低唤醒
      无聊: { 无聊: 1 },
      // 其他
      得意: { 乐观: 0.5, 喜悦: 0.3 },
    }
    // 把她的词按表拆到 14 个通道；表里没有的词，若本身就是通道名就直接算。
    // 一个词怎么折算：全局词表（插件折算过、带 类/通道）→ 内置近义表 → 本身就是通道名
    function 取映射(词, 通道, 词表) {
      const 条 = 词表 && 词表[词]
      if (条 && typeof 条 === 'object') {
        if (条.类 === '生理') return null
        const 通 = 条.通道 || (条.类 ? null : 条)   // 新格式 / 旧格式
        if (通 && Object.keys(通).length) return 通
      }
      return 近义[词] || (通道.includes(词) ? { [词]: 1 } : null)
    }
    // 这个词是不是生理状态（硬编码那批 + 折算模型判定为生理的）
    function 是生理(词, 词表) {
      if (生理词.includes(词)) return true
      const 条 = 词表 && 词表[词]
      return Boolean(条 && 条.类 === '生理')
    }
    function 折算到通道(她分, 通道, 词表) {
      const 结果 = {}
      for (const [词, 分] of Object.entries(她分 || {})) {
        const v = Number(分) || 0
        if (v <= 0) continue
        const 映射 = 取映射(词, 通道, 词表)
        if (!映射) continue
        for (const [通, 系数] of Object.entries(映射)) {
          if (!通道.includes(通)) continue
          结果[通] = (结果[通] || 0) + v * 系数
        }
      }
      return 结果
    }

    // 这个会话是不是关掉了心情（设置 →「会话绑定」里那只勾）；关掉时不更新也不注入，页面上说明一句
    function 不记本会话心情(st) {
      try {
        const k = String((st && st.key) || '').replace(/^session-/, '')
        const 列 = (st && st.配置 && st.配置.不记心情会话) || []
        return Boolean(k) && Array.isArray(列) && 列.some((x) => String(x || '').trim().replace(/^session-/, '') === k)
      } catch { return false }
    }

    function 心情页(props) {
      const st = props.st
      const 混 = (st && st.混合) || []
      // 2026-11-25：心情分两栏——「客观」是插件按 OCC 评估算出的 PAD，「主观」是她自己用 emo_mood 写的一句话 + 自评分。
      const [面, set面] = React.useState('主观')
      const [分析中, set分析中] = React.useState(false)   // 「再次分析」按钮转圈用
      const [分析说, set分析说] = React.useState('')       // 折完之后那行小字（成了 / 没成都得有回声）
      const 自 = st && st.self
      const 通道 = Object.keys((st && st.强度) || {})
      const 她分 = (自 && 自.scores && typeof 自.scores === 'object') ? 自.scores : {}
      const 她词 = Object.keys(她分).filter((词) => Number(她分[词]) > 0).sort((a, b) => Number(她分[b]) - Number(她分[a]))
      const 折算后 = 折算到通道(她分, 通道, (st && st.词表) || {})
      // 三种来源都没对上的词：单独列出来，别让它们凭空消失
      const 未对上 = 她词.filter((词) => !取映射(词, 通道, (st && st.词表) || {}) && !是生理(词, (st && st.词表) || {}))
      // 不归一：情绪各自独立，加起来不必是 100%。折算值 ×10 就是百分比（可能超过 100，那是真的强）。
      const 强度 = (词) => Math.round((折算后[词] || 0) * 10)
      const 排序 = 通道.slice().sort((a, b) => (折算后[b] || 0) - (折算后[a] || 0))
      // 到 80% 的情绪（给卡片变色用），分数高的在前
      const 主观高们 = 排序.map((词) => [词, 强度(词)]).filter(([, v]) => v >= 80).sort((a, b) => b[1] - a[1])
      const 合计 = 她词.reduce((a, 词) => a + Number(她分[词]), 0)
      const 生理分 = 她词.filter((词) => 是生理(词, (st && st.词表) || {}))
      const 生理提示 = 生理分.length
        ? ('（' + 生理分.map((词) => 词 + ' ' + 她分[词]).join('、') + ' 属生理状态，暂不分析）')
        : ''
      const 主观页 = h('div', {},
        h('div', { 'data-em-hero': '', style: 卡面(主观高们, st && st.配置) || undefined },
          h('div', { 'data-em-big': '' }, (自 && 自.标题) || (她词.length ? String(她词[0]) : '还没打分')),
          h('div', { 'data-em-sub': '' }, 她词.length
            ? ('她自己的主观评分（0~10，各算各的）：' + 她词.map((词) => 词 + ' ' + 她分[词]).join(' / '))
            : '她还没给自己打过分。用 emo_mood 写心情时带上 scores，这里就有了。'),
          h('div', { 'data-em-sub': '' }, 她词.length
            ? ('情绪分析：' + (排序.filter((词) => 强度(词) > 0).map((词) => 词 + ' ' + 强度(词) + '%').join(' / ') || '（没对上任何通道）'))
            : ''),
          生理提示 ? h('div', { 'data-em-note': '' }, 生理提示) : null,
          未对上.length
            ? h('div', { 'data-em-note': '', style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
              h('span', {}, '这些词还未收录于情绪分析档案：' + 未对上.join('、') + '（插件会尝试分析，若成功便记录进档案之中）'),
              h('button', {
                'data-em-refold': '',
                disabled: 分析中,
                onClick: async () => {
                  if (分析中) return
                  set分析中(true); set分析说('')
                  try {
                    const 回 = await fetch(API + '/fold', {
                      method: 'POST',
                      headers: { 'content-type': 'application/json' },
                      body: JSON.stringify({ words: 未对上 }),
                    }).then((r) => r.json())
                    const 成 = (回 && Array.isArray(回.成)) ? 回.成 : []
                    const 没 = 未对上.filter((w) => !成.includes(w))
                    if (成.length) set分析说('已收录：' + 成.join('、') + (没.length ? '；还没折出来：' + 没.join('、') : ''))
                    else set分析说((回 && 回.error) || '这次没分析出来，过一会儿再试')
                    if (成.length && props.刷新) props.刷新()
                  } catch { set分析说('没连上插件，过一会儿再试') } finally { set分析中(false) }
                },
              }, 分析中 ? '分析中…' : '再次分析'))
            : null,
          分析说 ? h('div', { 'data-em-note': '' }, 分析说) : null),
        h('div', { 'data-em-sec': '' },
          h('div', { 'data-em-h': '' }, '14 项情绪 —— 主观评分分析'),
          ...(排序.length
            ? 排序.map((词) => {
              const v = 强度(词)
              return h('div', { key: 词, style: { display: 'flex', flexDirection: 'column', gap: 3 } },
                h('div', { 'data-em-row': '' }, h('span', {}, 词), h('span', {}, v + '%')),
                h('div', { 'data-em-bar': '' },
                  h('div', { 'data-em-fill': '', 'data-full': v >= 100 ? '' : undefined, 'data-lit': v >= 80 ? '' : undefined, style: { width: (v <= 0 ? 0 : Math.max(1, Math.min(100, v))) + '%', ...条色(词, v) } })))
            })
            : [h('div', { 'data-em-note': '' }, '还没有状态')])))
      const 客观条们 = Object.entries((st && st.强度) || {}).sort((a, b) => b[1] - a[1])
      // 到 80% 的情绪（给卡片变色用），分数高的在前
      const 客观高们 = 客观条们.map(([k, v]) => [k, Math.round(Number(v) * 100)]).filter(([, v]) => v >= 80).sort((a, b) => b[1] - a[1])
      // 状态行拆成几段：内心/PAD 一行；精力+显露 挪到「派生」下面；「此为底色」再单独一行（都不带句号）
      const 状态行 = String((st && st.行) || '')
      const 有精力 = 状态行.includes('精力')
      const 内心段 = (有精力 ? 状态行.split('精力')[0] : 状态行).replace(/。\s*$/, '')
      let 精力段 = 有精力 ? ('精力：' + 状态行.split('精力').slice(1).join('精力').replace(/^\s+/, '')) : ''
      精力段 = 精力段.replace(/此为底色，而非命令。?/, '').trim().replace(/。$/, '')
      const 底色句 = 状态行.includes('此为底色') ? '此为底色，而非命令' : ''
      const 客观页 = h('div', {},
        h('div', { 'data-em-hero': '', style: 卡面(客观高们, st && st.配置) || undefined },
          h('div', { 'data-em-big': '' }, (混[0] && 混[0][0]) || '平常'),
          h('div', { 'data-em-sub': '' }, 内心段 || '还没有状态'),
          h('div', { 'data-em-sub': '' }, 混.length
            ? '成分：' + 混.map((x) => x[0] + ' ' + Math.round(x[1] * 100) + '%').join(' / ')
            : '还没有成形的情绪'),
          h('div', { 'data-em-sub': '' }, '派生：' + (Object.entries((st && st.派生) || {})
            .filter(([, v]) => Number(v) > 0)
            .sort((a, b) => b[1] - a[1])
            .map(([k, v]) => k + ' ' + Math.round(Number(v) * 100) + '%')
            .join('　') || '无')),
          精力段 ? h('div', { 'data-em-sub': '' }, 精力段) : null,
          底色句 ? h('div', { 'data-em-sub': '' }, 底色句) : null),

        h('div', { 'data-em-sec': '' },
          h('div', { 'data-em-h': '' }, '14 项情绪 —— 系统客观评分'),
          ...客观条们.map((pair) =>
            h('div', { key: pair[0], style: { display: 'flex', flexDirection: 'column', gap: 3 } },
              h('div', { 'data-em-row': '' }, h('span', {}, pair[0]), h('span', {}, Math.round(Number(pair[1]) * 100) + '%')),
              h('div', { 'data-em-bar': '' },
                h('div', { 'data-em-fill': '', 'data-full': Math.round(Number(pair[1]) * 100) >= 100 ? '' : undefined, 'data-lit': Math.round(Number(pair[1]) * 100) >= 80 ? '' : undefined, style: { width: (Math.round(Number(pair[1]) * 100) <= 0 ? 0 : Math.max(1, Math.round(Number(pair[1]) * 100))) + '%', ...条色(pair[0], Math.round(Number(pair[1]) * 100)) } }))))))
      return h('div', {},
        h('div', { 'data-em-seg': '' },
          h('button', { 'data-on': 面 === '主观' ? '' : undefined, onClick: () => set面('主观') }, '主观'),
          h('button', { 'data-on': 面 === '客观' ? '' : undefined, onClick: () => set面('客观') }, '客观')),
        ...(不记本会话心情(st) ? [h('div', { key: 'nomood', 'data-em-note': '' }, '这个会话关掉了心情（设置 →「会话绑定」里那个「心情」勾）：它不更新、也不注入，下面看到的是最后一次更新时的值。')] : []),
        ...(面 === '主观' ? [主观页] : [客观页]))
    }

    function 记忆页(props) {
      const [q, setQ] = React.useState('')
      const [条, set条] = React.useState([])
      const [总, set总] = React.useState(0)
      const [偏, set偏] = React.useState(0)
      const [忙, set忙] = React.useState(false)
      const 拉 = (起, 词, 覆盖) => {
        set忙(true)
        return 取('/memories?limit=20&offset=' + 起 + '&q=' + encodeURIComponent(词 || '') + '&session=' + encodeURIComponent(props.会话 || ''))
          .then((j) => { set总(j.总 || 0); set偏(起); set条((旧) => (覆盖 ? (j.条 || []) : 旧.concat(j.条 || []))) })
          .finally(() => set忙(false))
      }
      React.useEffect(() => { if (props.会话) 拉(0, '', true) }, [props.会话])
      return h('div', {},
        // 表头、搜索栏、列表放在同一个 sec 里：这样搜索栏的 sticky 才有够高的容器可粘
        h('div', { 'data-em-sec': '', style: { marginTop: 0 } },
          h('div', { 'data-em-h': '' }, '记忆（共 ' + 总 + ' 条）'),
          h('div', { 'data-em-searchbar': '' },
            h('input', {
              'data-em-input': '', style: { width: '100%' }, placeholder: '搜关键词', value: q,
              onChange: (e) => setQ(e.target.value),
              onKeyDown: (e) => { if (e.key === 'Enter') 拉(0, e.target.value, true) },
            })),
          ...条.map((m) => h('div', { key: m.id, 'data-em-card': '' },
            h('div', {}, m.text),
            h('div', { 'data-em-meta': '' },
              h('span', { 'data-em-chip': '' }, '重要 ' + (Math.round(Number(m.重要度 || 0) * 100) / 100)),
              h('span', { 'data-em-chip': '' }, '新鲜 ' + Math.round(Number(m.新鲜度 || 0) * 100) + '%'),
              h('span', { 'data-em-chip': '' }, '想起 ' + (m.想起次数 || 0) + ' 次'),
              h('span', {}, '存入 ' + (m.年龄天 != null ? m.年龄天 + ' 天前' : '—'))),
            h('div', { 'data-em-meta': '' },
              h('span', {}, new Date(m.at || Date.now()).toLocaleString()),
              m.类别 ? h('span', {}, m.类别) : null,
              m.最近想起 ? h('span', {}, '最近想起 ' + new Date(m.最近想起).toLocaleString()) : null),
            h('div', { 'data-em-meta': '' },
              m.affect
                ? h('span', { 'data-em-chip': '' }, '当时：' + (m.affect.词 || '—') + ' P' + m.affect.P + ' A' + m.affect.A + ' D' + m.affect.D + (m.affect.lastMood ? '　最近想起：' + m.affect.lastMood : ''))
                : h('span', {}, '（没有指纹）'),
              (m.tags || []).slice(0, 4).map((t) => h('span', { key: t }, '#' + t))))),
          h('div', { style: { display: 'flex', gap: 8, marginTop: 6 } },
            h('button', { 'data-em-btn': '', disabled: 忙, onClick: () => 拉(偏 + 20, q, false) }, 忙 ? '读着…' : '再往前看 20 条'))))
    }

    function 设置页(props) {
      const st = props.st
      const 刷新 = props.刷新
      const 配 = (st && st.配置) || {}
      const [会话, set会话] = React.useState([])
      const [保存错, set保存错] = React.useState('')
      React.useEffect(() => {
        let 活 = true
        const 拉 = () => 取('/sessions').then((j) => { if (活) set会话(j.条 || []) }).catch(() => {})
        拉()
        const t = setInterval(拉, 15000)
        return () => { 活 = false; clearInterval(t) }
      }, [])
      const 存 = (补丁) => fetch(API + '/config', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(补丁),
      }).then((r) => r.json()).then((j) => { if (!j || j.ok !== true) throw new Error('服务端没接受'); set保存错(''); 刷新() })
        .catch((e) => set保存错('没保存上：' + ((e && e.message) || '原因不明')))
      const 改 = (k, v) => 存({ [k]: v })
      const 绑 = (st && st.绑定列表) || (Array.isArray(配.绑定会话) ? 配.绑定会话 : (配.绑定会话 ? [配.绑定会话] : []))
      const 指 = props.会话

      return h('div', {},
        h('div', { 'data-em-sec': '', style: { marginTop: 0 } },
          h('div', { 'data-em-h': '' }, '会话绑定'),
          h('div', { 'data-em-note': '' }, '绑定所有会话，或只绑指定的会话。只有绑定的会话会注入、判定与记录记忆；每张卡片右边的导出可各自生成一份文件',
          h('div', { 'data-em-note': '' }, '当前状态：模式 ' + (配.绑定模式 || '全部') + '　会话 ' + 会话.length + ' 个　已勾选 ' + 绑.length + ' 个')),
          h('div', { 'data-em-note': '' }, '绑上的会话下面有三个勾：心情 / 关系 / 记忆。取掉哪个，哪个就不在这个会话里生效——工作会话取掉「心情」，它就安静干活（不更新也不注入心情那行），关系和记忆照常。三个都取掉等于不绑（连判定都省了）。'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '绑定所有会话'),
            h('input', { type: 'radio', name: 'em-bind', checked: 配.绑定模式 !== '指定', onChange: () => 存({ 绑定模式: '全部' }) })),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '只绑勾选的会话'),
            h('input', { type: 'radio', name: 'em-bind', checked: 配.绑定模式 === '指定', onChange: () => 存({ 绑定模式: '指定' }) })),
          ...(配.绑定模式 !== '指定'
            ? [
              h('div', { key: 'all', 'data-em-note': '' }, '现在绑定所有会话：所有会话都会注入、判定、记录记忆'),
              h('div', { key: 'allbtn', style: { marginTop: 6 } },
                h('button', { 'data-em-btn': '', onClick: () => { window.open(API + '/export', '_blank') } }, '导出全部')),
            ]
            : (会话.length
              ? 会话.map((x) => {
                const 勾了 = 绑.includes(x.id)
                return h('div', { key: x.id, 'data-em-sess': '', 'data-on': 勾了 ? '' : undefined },
                  h('label', { style: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', flex: 1 } },
                    h('input', {
                      type: 'checkbox', checked: 勾了,
                      onChange: (e) => {
                        const 新列 = e.target.checked ? [...绑, x.id] : 绑.filter((y) => y !== x.id)
                        // 取消绑定的时候，三个勾的名单里也把这个会话清掉（不然它以后重新绑上会莫名其妙少记一样）
                        if (e.target.checked) { 存({ 绑定会话: 新列 }); return }
                        const 去 = (v) => String(v || '').trim().replace(/^session-/, '')
                        const 清 = (k) => (Array.isArray(配[k]) ? 配[k] : []).filter((y) => 去(y) !== 去(x.id))
                        存({ 绑定会话: 新列, 不记心情会话: 清('不记心情会话'), 不记关系会话: 清('不记关系会话'), 不记记忆会话: 清('不记记忆会话') })
                      },
                    }),
                    h('span', {}, (x.title || x.id.slice(0, 8)) + (x.id === (st && st.key) ? '（当前）' : ''))),
                  ...(勾了 ? [h('div', { key: 'sw', style: { display: 'flex', gap: 12, marginLeft: 26, paddingBottom: 6, fontSize: 11, opacity: 0.85 } },
                    ...[['不记心情会话', '心情'], ['不记关系会话', '关系'], ['不记记忆会话', '记忆']].map(([k, 名]) => {
                      const 名单 = Array.isArray(配[k]) ? 配[k] : (配[k] ? [配[k]] : [])
                      const 去 = (v) => String(v || '').trim().replace(/^session-/, '')
                      const 关了 = 名单.some((y) => 去(y) === 去(x.id))
                      return h('label', { key: k, style: { display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' } },
                        h('input', {
                          type: 'checkbox', checked: !关了,
                          onChange: (e) => {
                            const 新 = 名单.filter((y) => 去(y) !== 去(x.id))
                            if (!e.target.checked) 新.push(x.id)
                            存({ [k]: 新 })
                          },
                        }),
                        h('span', {}, 名))
                    }))] : []),
                  h('div', { style: { display: 'flex', gap: 6 } },
                    h('button', {
                      'data-em-btn': '', style: { padding: '3px 8px' },
                      onClick: (e) => { e.stopPropagation(); window.open(API + '/export?session=' + encodeURIComponent(x.id), '_blank') },
                    }, '导出'),
                    h('label', { 'data-em-btn': '', style: { padding: '3px 8px', cursor: 'pointer' } },
                      '导入',
                      h('input', {
                        type: 'file', accept: 'application/json', style: { display: 'none' },
                        onChange: async (e) => {
                          const f = e.target.files && e.target.files[0]
                          if (!f) return
                          try {
                            const 文本 = await f.text()
                            const r = await fetch(API + '/import?session=' + encodeURIComponent(x.id), { method: 'POST', headers: { 'content-type': 'application/json' }, body: 文本 })
                            const j = await r.json()
                            set保存错('导入到 ' + (x.title || x.id.slice(0, 8)) + '：会话 ' + (j.导入会话 || 0) + ' 份，记忆 ' + (j.导入记忆 || 0) + ' 条')
                            刷新()
                          } catch (err) { set保存错('导入失败：' + ((err && err.message) || '原因不明')) }
                        },
                      })))
                )
              })
              : [h('div', { key: 'none', 'data-em-note': '' }, '没读到正在跑的会话')])),
          h('div', { 'data-em-note': '' }, 保存错)),

        h('div', { 'data-em-sec': '' },
          h('div', { 'data-em-h': '' }, '心情设置'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '每轮注入心境'),
            h('input', { type: 'checkbox', checked: 配.注入 !== false, onChange: (e) => 存({ 注入: e.target.checked }) })),
          h('div', { 'data-em-h2': '' }, '基线'),
          h(数字, { 键: '基线P', 名: '基线 P（效价）', 值: 配.基线P, 存: 改, 说明: '没事的时候，效价往这里回；越大越容易觉得舒服' }),
          h(数字, { 键: '基线A', 名: '基线 A（唤醒）', 值: 配.基线A, 存: 改, 说明: '没事的时候，唤醒往这里回；负值表示偏安静' }),
          h(数字, { 键: '基线D', 名: '基线 D（掌控）', 值: 配.基线D, 存: 改, 说明: '没事的时候，掌控感往这里回；正=略占上风，负=略被动' }),
          h('div', { 'data-em-h2': '' }, '回落（每 5 分钟一轮的比例）'),
          h(数字, { 键: '弛豫P', 名: 'P 回落', 值: 配.弛豫P, 存: 改, 说明: '每 5 分钟向基线回落的比例；越大，情绪散得越快' }),
          h(数字, { 键: '弛豫A', 名: 'A 回落', 值: 配.弛豫A, 存: 改, 说明: '同上，作用于唤醒轴；唤醒本来就散得最快' }),
          h(数字, { 键: '弛豫D', 名: 'D 回落', 值: 配.弛豫D, 存: 改, 说明: '同上，作用于掌控轴' }),
          h(数字, { 键: '衰减倍数', 名: '情绪衰减速度', 值: 配.衰减倍数, 步: 0.1, 存: 改, 说明: '每种情绪按自己的半衰期淡掉（惊讶几分钟、悲伤几十分钟）；这个是整体倍率：2 = 快一倍，0.5 = 慢一半' }),
          h(数字, { 键: '读出阈值', 名: '读出阈值', 值: 配.读出阈值, 存: 改, 说明: '通道强度超过它才算进"成分"；调低更容易出现混合情绪' }),
          h('div', { 'data-em-h2': '' }, '卡片配色'),
          h('div', { 'data-em-note': '' }, '心情页顶部那张卡：有情绪到 80% 时会从右上角透出那一族的颜色。这三项只管卡片，不管情绪条本身。'),
          h(数字, { 键: '卡面色浓度', 名: '颜色浓度（0~0.8）', 值: 配.卡面色浓度, 步: 0.02, 存: 改, 说明: '最深能到多浓；默认 0.36。太浓会压住上面的字' }),
          h(数字, { 键: '卡片椭圆大小', 名: '角落光晕大小（px）', 值: 配.卡片椭圆大小, 步: 20, 存: 改, 说明: '右上角那片椭圆的宽度；默认 300。小 = 收得更紧，大 = 铺得更开' }),
          h(数字, { 键: '卡片过渡软度', 名: '过渡软度（0~1）', 值: 配.卡片过渡软度, 步: 0.05, 存: 改, 说明: '0 = 边缘干脆、看得出弧形；1 = 化得很开、几乎没有边界；默认 0.5' }),
          h('div', { 'data-em-h2': '' }, '精力'),
          h(数字, { 键: '精力初值', 名: '新会话起始精力', 值: 配.精力初值, 步: 1, 存: 改, 说明: '新会话第一次出现时有多少精力' }),
          h(数字, { 键: '精力每小时掉', 名: '醒着每小时 −', 值: 配.精力每小时掉, 步: 1, 存: 改, 说明: '醒着时每小时扣多少；越大越容易累' }),
          h(数字, { 键: '睡眠回复', 名: '跨夜睡一觉 +', 值: 配.睡眠回复, 步: 1, 存: 改, 说明: '跨过凌晨且间隔够久，算睡一觉，回多少' }),
          h(数字, { 键: '闲置回复', 名: '闲着每小时 +', 值: 配.闲置回复, 步: 1, 存: 改, 说明: '一小时以上没动静，按歇着算，每小时回多少' }),
          h(数字, { 键: '小憩回复', 名: '小憩每小时 +', 值: 配.小憩回复, 步: 1, 存: 改, 说明: '半小时到一小时没动静的回复速度' }),
          h(数字, { 键: '每轮扣', 名: '每聊一轮 −', 值: 配.每轮扣, 步: 1, 存: 改, 说明: '每聊一轮额外扣多少；和"每小时掉"叠加' }),
          h('div', { 'data-em-h2': '' }, '判定（省调用）'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '事务性轮次不调判定模型'),
            h('input', { type: 'checkbox', checked: 配.快评跳过 !== false, onChange: (e) => 存({ 快评跳过: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '只有「整句是应答」或「整句只有图/表情」、并且她自己那轮也只回了一两句时，才跳过判定；两边任何一边有情绪信号就照旧判。表情包的名字会以 [表情:名字] 送给判定模型当线索。'),
          h(数字, { 键: '最多连续跳过', 名: '最多连着跳几轮', 值: 配.最多连续跳过, 步: 1, 存: 改, 说明: '连着跳过这么多轮后，下一轮一定判一次，免得心情飘太久没人管' }),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '注入里说「旁人看得出什么」'),
            h('input', { type: 'checkbox', checked: 配.掩饰层 !== false, onChange: (e) => 存({ 掩饰层: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '关掉：注入里只写「内心」是什么；开着会多一句「显露于外的许是…」，只是描述，不是要她演。'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '注入分档（平时短、变了才展开）'),
            h('input', { type: 'checkbox', checked: 配.注入分档 !== false, onChange: (e) => 存({ 注入分档: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '开着：这一轮的心里跟上一轮比没怎么变，就只给「什么心情 + 精力 + 该怎么说话」；情绪或精力真动了，才展开 P/A/D 和「显露于外的许是…」。'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '注入观察（只记日志，不改注入）'),
            h('input', { type: 'checkbox', checked: 配.注入观察 === true, onChange: (e) => 存({ 注入观察: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '打开后每轮往 emotion-memory/diag.log 记一行「用了哪一档、变化多少、多长」，用来调阈值；她看到的东西一个字都不变。'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '首次引导（第一次注入时介绍用法）'),
            h('input', { type: 'checkbox', checked: 配.首次引导 !== false, onChange: (e) => 存({ 首次引导: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '每个会话只在第一轮注入一次：说明上面那行是插件判的、六个工具各管什么，并建议先问用户「你希望我怎么称呼你」。查过全名/叫法之后就不再提这一句。')),
        // 关系设置（2026-12-02 小明要的）：单独一节，和「心情设置」「记忆设置」平级
        h('div', { 'data-em-sec': '' },
          h('div', { 'data-em-h': '' }, '关系设置'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '关系账（按人记暖度）'),
            h('input', { type: 'checkbox', checked: 配.关系账 !== false, onChange: (e) => 存({ 关系账: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '记「跟这个人处得怎么样」，只给判定当分寸参考（熟人说的话更进得去）；情绪场本身仍按会话。「不记感情场合」默认空 = 全局一本账（改插件也算关系的一部分），填了场合名那个场合才只更新最近/次数。'),
          h(文本, {
            键: '主人名字', 名: '主人名字（QQ 昵称）', 值: 配.主人名字, 存: 改, 占位: '比如 endlessstary',
            说明: '只有名字对得上才认作主人：起点暖度更高、判定里能称「主人」。空着 = 谁都不当主人 —— 宁可不认，也别认错（私聊不等于主人）。',
          }),
          h(文本, {
            键: '主人账号', 名: '主人账号（渠道:编号，逗号分隔）',
            值: Array.isArray(配.主人账号) ? 配.主人账号.join(', ') : String(配.主人账号 || ''),
            存: (k, v) => 改(k, String(v).split(/[,，\s]+/).filter(Boolean)),
            占位: '比如 qq:123456',
            说明: '认主人优先看这个，不看昵称（昵称会重名、也能随时改）。QQ 填 qq:你的QQ号；微信将来填 wechat:wxid。命中就当主人，账上的名字固定成「主人名字」，改昵称也不会另起一条。',
          }),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '把「眼前这人」写进每轮注入'),
            h('input', { type: 'checkbox', checked: 配.关系进注入 === true, onChange: (e) => 存({ 关系进注入: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '默认关：注入已经够长了，先只让判定知道。'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '提醒还没写「看法」的人'),
            h('input', { type: 'checkbox', checked: 配.看法提醒 !== false, onChange: (e) => 存({ 看法提醒: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '关系账里有人还没写过「我现在怎么看他」，就在注入里提一句：一次最多 3 个，「每个人只提一次」（提过就记在账上，重启也不会重复念）。写过的人不再提。'),          h('div', { 'data-em-h2': '' }, '三根轴的耦合'),
          h(数字, { 键: '正向消退敌意', 名: '好相处 → 敌意消退', 值: 配.正向消退敌意, 存: 改, 说明: '一次正面互动让敌意退多少；0 = 敌意完全不动（各走各的——喜欢她做的饭，不该抵消她昨天骂你）' }),
          h(数字, { 键: '负向折扣亲近', 名: '被惹 → 亲近折扣', 值: 配.负向折扣亲近, 存: 改, 说明: '一次负面互动让亲近掉多少；0 = 亲近完全不动' }),          h('div', { 'data-em-h2': '' }, '遗忘'),
          h(数字, { 键: '关系半衰天', 名: '多久淡一半（天）', 值: 配.关系半衰天, 步: 5, 存: 改, 说明: '多久没说话，亲近/敌视就掉到离中性一半；敌意掉得慢 2.5 倍（记仇比记好持久）' }),
          h(数字, { 键: '关系信半衰天', 名: '信任淡一半（天）', 值: 配.关系信半衰天, 步: 10, 存: 改, 说明: '信任掉得比亲近慢——它是靠时间攒的' }),
          h(数字, { 键: '关系归档天', 名: '多久没说话才淡忘（天）', 值: 配.关系归档天, 步: 10, 存: 改, 说明: '超过这么多天、而且已经淡了的，标成淡忘（数据留着，再说一句话就回来）；主人永不被淡忘' }),
          h(数字, { 键: '关系归档强度', 名: '淡到什么程度才淡忘', 值: 配.关系归档强度, 存: 改, 说明: '离中性多近才算「已经淡了」；越小越严格' })),
        h('div', { 'data-em-sec': '' },
          h('div', { 'data-em-h': '' }, '记忆设置'),
          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '按关键词想起旧记忆'),
            h('input', { type: 'checkbox', checked: 配.记忆注入 !== false, onChange: (e) => 存({ 记忆注入: e.target.checked }) })),          h('label', { 'data-em-row': '', style: { cursor: 'pointer' } },
            h('span', {}, '联想（顺着想起的事再摸一跳）'),
            h('input', { type: 'checkbox', checked: 配.联想 !== false, onChange: (e) => 存({ 联想: e.target.checked }) })),
          h('div', { 'data-em-note': '' }, '这轮想起的事里那些少见的词，会牵出另一件相关的事（记录页会标「联想」，说明是顺着什么想起来的）。'),
          h(数字, { 键: '联想门槛', 名: '联想门槛', 值: 配.联想门槛, 存: 改, 说明: '共享稀词的权重到多少才算联得上；调高更矜持，调低更发散' }),
          (() => {
            // hooks 必须在任何 return 之前，顺序不能变（上一版在这里写反了，整个设置页白屏）
            const [就绪, set就绪] = React.useState(null)
            const [日志, set日志] = React.useState('')
            const [装着, set装着] = React.useState(false)
            React.useEffect(() => { fetch('/dsh-emotion-memory/api/env').then((r) => r.json()).then(set就绪).catch(() => {}) }, [])
            React.useEffect(() => {
              if (!装着) return undefined
              const t = setInterval(() => {
                fetch('/dsh-emotion-memory/api/env/log').then((r) => r.json()).then((j) => set日志(j.文本 || '')).catch(() => {})
              }, 1200)
              return () => clearInterval(t)
            }, [装着])
            const 装 = () => {
              set装着(true)
              fetch('/dsh-emotion-memory/api/env/install', { method: 'POST' }).then((r) => r.json()).then((j) => {
                if (!j.ok) { set日志('起不来：' + (j.error || '')); set装着(false) }
              }).catch(() => { set日志('请求失败'); set装着(false) })
            }
            if (!就绪) return null
            return h('div', {},
              h('div', { 'data-cg-note': '' }, '依赖：' + (就绪.依赖 && 就绪.依赖.装了 ? '已装' : '没装') + '　模型：' + (就绪.模型 && 就绪.模型.就绪 ? '已就绪' : '没下')),
              h('button', { 'data-cg-tab': '', onClick: 装, style: { marginTop: 6 } }, 装着 ? '正在装…' : '装依赖 + 下模型'),
              (装着 || 日志) ? h('pre', {
                style: {
                  marginTop: 8, padding: '10px 12px', borderRadius: 10, maxHeight: 220, overflow: 'auto',
                  background: 'rgba(127,127,127,.12)', fontSize: 11, lineHeight: 1.6, whiteSpace: 'pre-wrap',
                },
              }, 日志 || '等待输出…') : null)
          })(),
          h('label', { 'data-cg-row': '' }, h('span', {}, '语义检索（本地小模型）'),
            h('input', { type: 'checkbox', checked: 配.向量检索 !== false, onChange: (e) => 改('向量检索', e.target.checked) })),
          h('div', { 'data-cg-note': '' }, '打开后字面没命中、但意思相近的也能想起来；模型没装好会自动只用字面。'),
          h(数字, { 键: '记忆门槛', 名: '命中门槛', 值: 配.记忆门槛, 存: 改, 说明: '检索分低于它就不注入；调低更爱想起，但容易想起不相干' }),
          h(数字, { 键: '一次想起几条', 名: '一次想起几条（1–5）', 值: 配.一次想起几条, 步: 1, 存: 改, 说明: '一轮最多注入几条记忆，上限 5' }),
          h(数字, { 键: '重复间隔分钟', 名: '同一条多久内不重复（分钟）', 值: 配.重复间隔分钟, 步: 1, 存: 改, 说明: '同一条记忆在这个时间内不重复想起' }),
          h(数字, { 键: '每天记忆上限', 名: '每天最多想起（0 = 不限）', 值: 配.每天记忆上限, 步: 1, 存: 改, 说明: '一天最多想起几次；0 = 不限' }),
          h(数字, { 键: '半衰期天', 名: '新鲜度半衰期（天）', 值: 配.半衰期天, 步: 1, 存: 改, 说明: '新鲜度多久掉一半；越大越偏爱旧记忆' }),
          h('div', { 'data-em-h2': '' }, '检索打分权重'),
          h('div', { 'data-em-note': '' }, '四个权重决定"想起谁"。调大相关 = 只认字面对得上；调大新鲜 = 偏爱最近；调大重要 = 老账本优先。'),
          h(数字, { 键: '权重新鲜', 名: '新鲜', 值: 配.权重新鲜, 存: 改, 说明: '越近的越值钱（配合上面的半衰期）' }),
          h(数字, { 键: '权重重要', 名: '重要', 值: 配.权重重要, 存: 改, 说明: '写入时定的重要度' }),
          h(数字, { 键: '权重相关', 名: '相关', 值: 配.权重相关, 存: 改, 说明: '字面重合度；调低就会想起不相干的' }),
          h(数字, { 键: '权重心境', 名: '心境一致', 值: 配.权重心境, 存: 改, 说明: '编码时的心情和现在像不像' }),
          h(数字, { 键: '访问加成', 名: '访问加成', 值: 配.访问加成, 存: 改, 说明: '每被想起一次，重要度临时加多少（不改存量值）' }),
          h(数字, { 键: '遗忘天数', 名: '多久没想起算老（天）', 值: 配.遗忘天数, 步: 10, 存: 改, 说明: '超过这么多天、又没被想起的，进入"已遗忘"' }),
          h(数字, { 键: '遗忘重要阈值', 名: '重要度高于此不忘', 值: 配.遗忘重要阈值, 步: 0.1, 存: 改, 说明: '重要度高于它的不遗忘' }),
          h(数字, { 键: '派生阈值', 名: '派生情绪注入阈值', 值: 配.派生阈值, 步: 0.05, 存: 改, 说明: '派生情绪（委屈/吃醋等）超过它才在注入里补一句' })))
    }

    // 兜底：任何一页渲染出错都把错显示出来，不再整块白屏。
    // （2026-11-28 那次就是这样：`const { w, h } = 尺` 把画元素用的 h 盖成了数字，
    //   关系页一渲染就 h is not a function，结果整页只剩「设置」左栏，一点线索都没有。）
    class 兜底 extends React.Component {
      constructor(props) { super(props); this.state = { 错: null } }
      static getDerivedStateFromError(e) { return { 错: e } }
      componentDidCatch(e) { try { console.error('[情绪记忆] 渲染出错：', e) } catch { /* ignore */ } }
      render() {
        const 错 = this.state.错
        if (错) {
          return h('div', { 'data-em-sec': '' },
            h('div', { 'data-em-h': '' }, '这一栏绘制失败了'),
            h('div', { 'data-em-note': '' }, '只有这一栏坏了，别的页签照常；点下面重画一次。'),
            h('div', { 'data-em-quote': '' }, String((错 && 错.message) || 错)),
            h('button', { 'data-em-btn': '', onClick: () => this.setState({ 错: null }) }, '重画'))
        }
        return this.props.children
      }
    }

    function Panel() {
      const [st, setSt] = React.useState(null)
      const [页, set页] = React.useState('mood')
      const [会话, set会话] = React.useState('')
      const [列表, set列表] = React.useState([])
      // 2026-12-02：有新版时在会话选择框右边冒一颗「更新」（空心渐变字 + 呼吸发光）
      const [版本, set版本] = React.useState(null)
      const [提示, set提示] = React.useState('')

      // 加 ?em-update-preview 到面板网址上，可以强行把「更新」键显示出来看样式（不影响真实判断）
      React.useEffect(() => {
        取('/version').then((v) => {
          const 预览 = /em-update-preview/.test(String((typeof location !== 'undefined' && location.search) || ''))
          set版本(预览 && v ? { ...v, 有新版: true } : v)
        }).catch(() => {})
      }, [])

      React.useEffect(() => {
        取('/sessions').then((j) => {
          const 条 = j.条 || []
          set列表(条)
          set会话((旧) => 旧 || (条[0] && 条[0].id) || '')
        }).catch(() => {})
      }, [])

      React.useEffect(() => {
        if (!会话) return
        let 活 = true
        const 跑 = () => 取('/state?session=' + encodeURIComponent(会话)).then((j) => { if (活) setSt(j) }).catch(() => {})
        跑()
        const t = setInterval(跑, 15000)
        return () => { 活 = false; clearInterval(t) }
      }, [会话])

      const 刷新 = () => { if (会话) 取('/state?session=' + encodeURIComponent(会话)).then(setSt).catch(() => {}) }
      const 页签 = [['mood', '心情'], ['rel', '关系'], ['mem', '记忆'], ['log', '记录'], ['cfg', '设置']]
      const 绑定模式 = st && st.配置 && st.配置.绑定模式
      const 绑定列表 = (st && st.绑定列表) || []
      // 绑定了但一个都没勾时，仍然列全部 —— 否则下拉空、三个页签全空白
      const 可看 = 绑定模式 === '指定' && 绑定列表.length
        ? 列表.filter((x) => 绑定列表.includes(x.id))
        : 列表
      // 会话不在可看范围里就切到第一个
      React.useEffect(() => {
        if (!可看.length) return
        if (!可看.some((x) => x.id === 会话)) set会话(可看[0].id)
      }, [可看.map((x) => x.id).join(','), 会话])
      const 当前 = 列表.find((x) => x.id === 会话) || {}
      const 当前名 = 当前.title || (会话 ? 会话.slice(0, 8) : '（没有会话）')

      // 有新版时才出现的「更新」键：普通字 + 金瓜黄→覆盆子红渐变（字和边框同一条渐变）
      const 更新键 = () => h('button', {
        'data-em-update': '',
        title: '有新版 ' + 版本.外 + '（当前 ' + 版本.本 + '）—— 点一下复制升级命令',
        onClick: () => {
          // 本机是 file: 依赖（开发版）：别给 → 装，那会把本机换成 npm 上的版本
          if (版本.装法 === 'file') {
            set提示('本机是开发版（file: 依赖），别用 npm 装：改代码 → 构建 → 同步到 profile → 重启 DSH')
            setTimeout(() => set提示(''), 8000)
            return
          }
          const 用 = 版本.包管理 === 'pnpm' ? 'pnpm add ' : 'npm i '
          const 命令 = (版本.目录 ? 'cd "' + 版本.目录 + '" && ' : '') + 用 + 'dsh-emotion-recognition@' + 版本.外
          const 说 = (文) => { set提示(文); setTimeout(() => set提示(''), 8000) }
          try {
            const p = navigator.clipboard && navigator.clipboard.writeText(命令)
            if (p && typeof p.then === 'function') {
              p.then(() => 说('已复制：' + 命令 + '（跑完重启 DSH）')).catch(() => 说('复制不了，手动跑：' + 命令))
            } else 说('复制不了，手动跑：' + 命令)
          } catch { 说('复制不了，手动跑：' + 命令) }
        },
      }, h('span', {}, '更新'))

      return h('div', { 'data-em-wrap': '' },
        h('div', { 'data-em-topbar': '' },
          h('div', { 'data-em-tabs': '' }, 页签.map((x) =>
            h('button', { key: x[0], 'data-em-tab': '', 'data-on': 页 === x[0] ? '' : undefined, onClick: () => set页(x[0]) }, x[1]))),
          h('select', {
            'data-em-input': '', style: { width: 220 }, value: 会话,
            onChange: (e) => set会话(e.target.value),
          },
            ...可看.map((x) => h('option', { key: x.id, value: x.id }, (x.title || x.id.slice(0, 8)) + (x.id === (st && st.key) ? '（当前）' : '')))),
          ...(版本 && 版本.有新版 ? [更新键()] : [])),
        ...(提示 ? [h('div', { 'data-em-note': '', style: { margin: '6px 0 0' } }, 提示)] : []),
        页 === 'mood' ? h(兜底, { key: 'mood' }, h(心情页, { st: st, 会话: 会话, 刷新: 刷新 })) : null,
        页 === 'rel' ? h(兜底, { key: 'rel' }, h(关系页, { st: st })) : null,
        页 === 'mem' ? h(兜底, { key: 'mem' }, h(记忆页, { 会话: 会话 })) : null,
        页 === 'log' ? h(兜底, { key: 'log' }, h(记录页, { 会话: 会话 })) : null,
        页 === 'cfg' ? h(兜底, { key: 'cfg' }, h(设置页, { st: st, 刷新: 刷新, 会话: 会话 })) : null)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const style = document.createElement('style')
        style.setAttribute('data-plugin-css', 'dsh-emotion-memory')
        style.textContent = CSS
        document.head.appendChild(style)
        ctx.effect(() => () => style.remove(), 'dsh-emotion-memory: css')
        const slots = (typeof ctx.get === 'function' ? ctx.get('slots') : undefined) || ctx.slots
        if (!slots) return
        slots.inject('settings.section', () => slots.register(
          { name: 'settings.section', id: 'emotion-memory', order: 41, label: '情绪记忆' },
          () => h(Panel),
        ))
      },
    }
  },
})




