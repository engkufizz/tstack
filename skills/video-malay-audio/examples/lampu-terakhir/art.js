// Characters and props as pure functions that return SVG text.
const C=Math.cos,Si=Math.sin,f1=x=>x.toFixed(1);
const lerp=(a,b,k)=>a+(b-a)*k,ez=(t,a,d)=>io(P(t,a,d));
const line=(p,w,c,x='')=>`<path d="M${p.map(q=>f1(q[0])+' '+f1(q[1])).join('L')}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const ik=(a,b,l1,l2,d)=>{let dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;const m=l1+l2-1;if(L>m){dx*=m/L;dy*=m/L;L=m;b=[a[0]+dx,a[1]+dy]}
 const c=Math.acos(Math.min(1,Math.max(-1,(l1*l1+L*L-l2*l2)/(2*l1*L)))),g=Math.atan2(dy,dx)+d*c;return[a,[a[0]+C(g)*l1,a[1]+Si(g)*l1],b]};
const WHO={
 amir:{skin:'#d9a077',sh:'#c48a62',hair:'#241a1c',shirt:'#f5f3ec',shd:'#d8d6d0',pant:'#4d5b3a',pd:'#3e4a2f',shoe:'#f0eee8',w:.92},
 casual:{skin:'#d9a077',sh:'#c48a62',hair:'#241a1c',shirt:'#3f7f86',shd:'#336a70',pant:'#39435c',pd:'#2e374d',shoe:'#8a5a3c',w:.92},
 ayah:{skin:'#c68a60',sh:'#ad744d',hair:'#3a3233',shirt:'#c9713c',shd:'#ad5d2e',pant:'#3d4a66',pd:'#313c54',shoe:'#5a4034',w:1.08},
 kawan:{skin:'#e0aa80',sh:'#cc946b',hair:'#fff',shirt:'#fbfaf5',shd:'#dfe0dc',pant:'#3fa0a6',pd:'#33888e',shoe:'#eee',w:.92},
 boy2:{skin:'#b97c52',sh:'#a46a44',hair:'#1b1618',shirt:'#f5f3ec',shd:'#d8d6d0',pant:'#4d5b3a',pd:'#3e4a2f',shoe:'#f0eee8',w:.94}};
// head, centre 0,0. look -1..1, smile -1..1, open 0..1, brow: + worried, - cross
const head=(k,o)=>{const c=WHO[k],l=(o.look||0)*17,ly=(o.ly||0)*9,sm=o.smile??.3,op=o.open||0,br=o.brow||0,bl=o.blink||0;
 let s='';const dad=k=='ayah',girl=k=='kawan';
 if(girl)s+=`<path d="M-96 6C-104 -90 -52 -116 0 -116S104 -90 96 6C94 60 112 120 84 150Q0 190 -84 150C-112 120 -94 60 -96 6Z" fill="#fff"/><path d="M-84 150Q0 190 84 150C96 134 96 112 94 92Q0 150 -94 92C-96 112 -96 134 -84 150Z" fill="#dfe3e4"/>`;
 else s+=`<ellipse cx="${-76+l*.3}" cy="6" rx="15" ry="20" fill="${c.sh}"/><ellipse cx="${76+l*.3}" cy="6" rx="15" ry="20" fill="${c.sh}"/>`;
 s+=girl?`<ellipse cx="0" cy="2" rx="68" ry="76" fill="${c.skin}"/>`:`<path d="M-76 -14C-78 -70 -40 -92 0 -92S78 -70 76 -14C76 46 46 86 0 86S-76 46 -76 -14Z" fill="${c.skin}"/>`;
 if(sm>.25||o.blush)s+=`<ellipse cx="${-44+l}" cy="${28+ly}" rx="15" ry="9" fill="#e0795f" opacity="${o.blush||.28}"/><ellipse cx="${44+l}" cy="${28+ly}" rx="15" ry="9" fill="#e0795f" opacity="${o.blush||.28}"/>`;
 // eyes
 for(const d of[-1,1]){const x=d*29+l,y=-2+ly;
  if(o.happy)s+=`<path d="M${x-13} ${y+3}Q${x} ${y-13} ${x+13} ${y+3}" stroke="#241a1c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else if(bl>.5)s+=`<path d="M${x-12} ${y+2}Q${x} ${y+8} ${x+12} ${y+2}" stroke="#241a1c" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  else{const w=o.wide?1.15:1;s+=`<ellipse cx="${x}" cy="${y}" rx="${14*w}" ry="${15.5*w}" fill="#fff"/><circle cx="${x+(o.look||0)*5}" cy="${y+(o.ly||0)*5+1}" r="9" fill="#2a1c18"/><circle cx="${x+(o.look||0)*5-3}" cy="${y-3+(o.ly||0)*5}" r="3.2" fill="#fff"/>`;
   if(o.sleepy)s+=`<path d="M${x-16} ${y-16}h32v${14*o.sleepy}h-32z" fill="${c.skin}"/><path d="M${x-15} ${y-16+14*o.sleepy}h30" stroke="#241a1c" stroke-width="5" stroke-linecap="round"/>`;
   else s+=`<path d="M${x-15} ${y-9}Q${x} ${y-21} ${x+15} ${y-9}" stroke="#241a1c" stroke-width="5" fill="none" stroke-linecap="round"/>`}
  if(o.tear){s+=`<path d="M${x-12} ${y+13}q12 7 24 0" stroke="#cfeaf7" stroke-width="6" fill="none" stroke-linecap="round"/>`;if(d==1&&o.tear>1){const q=(o.tear-1)*60;s+=`<path d="M${x+6} ${y+18+q}q-9 14 0 18q9-4 0-18z" fill="#bfe6f8"/>`}}
  const by=-34+ly-(o.happy?5:0);s+=`<path d="M${x-d*16} ${by-br*10}Q${x} ${by-8+br*2} ${x+d*17} ${by+br*9}" stroke="${dad?'#3a3233':'#241a1c'}" stroke-width="${dad?9:7.5}" fill="none" stroke-linecap="round"/>`}
 s+=`<path d="M${l*1.35-4} ${14+ly}q${8+l*.2} 10 ${-2} 14" stroke="${c.sh}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 // mouth
 const mx=l*1.1,my=51+ly,mw=dad?25:22,cv=sm*12;
 if(op>.08)s+=`<path d="M${mx-mw} ${my-cv*.5}Q${mx} ${my+cv*.4-2} ${mx+mw} ${my-cv*.5}Q${mx+mw*.7} ${my+10+op*24} ${mx} ${my+11+op*26}Q${mx-mw*.7} ${my+10+op*24} ${mx-mw} ${my-cv*.5}Z" fill="#6d2424"/><path d="M${mx-mw*.72} ${my-cv*.25+1}Q${mx} ${my+cv*.4} ${mx+mw*.72} ${my-cv*.25+1}l-3 6Q${mx} ${my+cv*.4+6} ${mx-mw*.72+3} ${my-cv*.25+7}Z" fill="#fff"/>`;
 else s+=`<path d="M${mx-mw} ${my-cv*.5}Q${mx} ${my+cv*1.2} ${mx+mw} ${my-cv*.5}" stroke="#6b2f26" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 if(dad)s+=`<path d="M${mx-27} ${my-7-cv*.3}Q${mx-12} ${my-22} ${mx} ${my-15}Q${mx+12} ${my-22} ${mx+27} ${my-7-cv*.3}Q${mx} ${my-8} ${mx-27} ${my-7-cv*.3}Z" fill="#3a3233"/><path d="M${-58+l*.5} 6l-9 -6M${-58+l*.5} 14l-9 1M${58+l*.5} 6l9 -6M${58+l*.5} 14l9 1" stroke="${c.sh}" stroke-width="4" stroke-linecap="round"/>`;
 if(girl)s+=`<path d="M-68 -14Q0 -86 68 -14Q62 -84 0 -84T-68 -14Z" fill="#eceff0"/>`;
 else if(o.helmet){const h=o.helmet;s+=`<path d="M-70 20Q-66 84 0 92Q66 84 70 20" stroke="#2a2a30" stroke-width="7" fill="none"/><path d="M-94 2C-104 -86 -56 -126 0 -126S104 -86 94 2C92 18 76 18 74 4C72 -26 64 -44 54 -50Q0 -66 -54 -50C-64 -44 -72 -26 -74 4C-76 18 -92 18 -94 2Z" fill="${h}"/><path d="M-62 -98Q-20 -120 30 -112" stroke="#fff" stroke-width="9" opacity=".35" fill="none" stroke-linecap="round"/><path d="M-72 -62Q0 -92 72 -62L64 -104Q0 -132 -64 -104Z" fill="#26324a" opacity=".55"/><circle cx="-80" cy="-44" r="9" fill="#222"/><circle cx="80" cy="-44" r="9" fill="#222"/>`}
 else s+=dad?`<path d="M-79 0C-90 -66 -54 -102 2 -102C58 -102 90 -66 79 0C72 -10 70 -26 64 -42C40 -58 -10 -46 -60 -48C-68 -30 -72 -12 -79 0Z" fill="${c.hair}"/><path d="M-76 -8q-3 -16 2 -28M76 -8q3 -16 -2 -28" stroke="#9a9292" stroke-width="7" stroke-linecap="round"/>`
  :`<path d="M-80 2C-94 -72 -54 -108 4 -106C64 -106 94 -68 80 2C72 -14 68 -28 58 -40C40 -30 30 -46 18 -52C6 -34 -26 -28 -54 -46C-64 -30 -74 -14 -80 2Z" fill="${c.hair}"/><path d="M-30 -88Q0 -98 34 -86" stroke="#4a383a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 return s};
// body: hip at 0,0. hands/feet are targets. hf = hand in front of everything
const person=(k,o)=>{const c=WHO[k],w=c.w,ln=o.lean||0,sh=[-215*Si(-ln*.0175)*1,-205],b=(o.bre||0);
 const S1=[sh[0]-60*w,sh[1]+8-b],S2=[sh[0]+60*w,sh[1]+8-b];const h=o.hands||[[-82*w,-2],[82*w,-2]],ft=o.feet||[[-26,255],[26,255]],kd=o.knee||[1,-1],ed=o.elb||[1,-1];
 const leg=(i)=>{const p=ik([i?24*w:-24*w,-6],ft[i],132,132,kd[i]);return line(p,54*w,i?c.pant:c.pd)+`<path d="M${ft[i][0]-20} ${ft[i][1]+18}q2 -24 22 -24q16 2 36 14q6 4 4 10z" fill="${c.shoe}"/>`};
 const arm=(i)=>{const p=ik(i?S2:S1,h[i],104,104,ed[i]);const long=k=='kawan';const m=[lerp(p[1][0],p[0][0],.15),lerp(p[1][1],p[0][1],.15)];
  let s=line(p,36,long?c.shirt:c.skin)+line(long?p:[p[0],m],50*w,i?c.shirt:c.shd);const H=p[2];
  s+=`<circle cx="${H[0]}" cy="${H[1]}" r="23" fill="${c.skin}"/>`;
  if(o.band===i){s+=line([[lerp(p[1][0],H[0],.55),lerp(p[1][1],H[1],.55)],H],42,'#f4efe4')+`<circle cx="${H[0]}" cy="${H[1]}" r="25" fill="#f4efe4"/>`+line([[H[0]-18,H[1]-10],[H[0]+18,H[1]+4]],4,'#cfc6b4')+line([[H[0]-20,H[1]+4],[H[0]+12,H[1]+17]],4,'#cfc6b4')+`<circle cx="${H[0]+4}" cy="${H[1]-2}" r="6" fill="#c8574b" opacity=".65"/>`}
  if(o.hold&&o.hold[i])s+=`<g transform="translate(${H[0]} ${H[1]})">${o.hold[i]}</g>`;return s};
 const fr=o.front||[0,1];let s='';
 if(!fr[0])s+=arm(0);if(!fr[1])s+=arm(1);
 if(k=='kawan')s+=`<path d="M-50 -20L-74 235Q0 256 74 235L50 -20Z" fill="${c.pant}"/><path d="M-36 240h30v20h-34zM8 240h30l4 20h-34z" fill="${c.shoe}"/>`;else s+=leg(0)+leg(1);
 if(o.bag)s+=`<path d="M${S1[0]-26} ${S1[1]+10}Q${S1[0]-44} -60 ${-66*w} -30L${S1[0]+30} -30V${S1[1]}Z" fill="#8a3f3a"/>`;
 s+=`<path d="M${S1[0]-20} ${S1[1]+22}Q${S1[0]-16} ${S1[1]-20} ${sh[0]-22} ${sh[1]-18-b}H${sh[0]+22}Q${S2[0]+16} ${S2[1]-20} ${S2[0]+20} ${S2[1]+22}L${56*w} ${k=='kawan'?60:12}Q0 ${k=='kawan'?74:24} ${-56*w} ${k=='kawan'?60:12}Z" fill="${c.shirt}"/>`;
 if(k!='kawan'){s+=line([[sh[0],sh[1]-12],[0,10]],4,c.shd);s+=`<path d="M${sh[0]-24} ${sh[1]-20}L${sh[0]} ${sh[1]+12}L${sh[0]+24} ${sh[1]-20}Z" fill="${c.sh}"/>`}
 if(o.bag)s+=line([[S1[0]+18,S1[1]-10],[S1[0]+16,-70]],13,'#8a3f3a')+line([[S2[0]-18,S2[1]-10],[S2[0]-16,-70]],13,'#8a3f3a');
 s+=`<path d="M${sh[0]-22} ${sh[1]-50}h44v34q-22 20 -44 0z" fill="${c.sh}"/>`;
 s+=`<g transform="translate(${sh[0]+(o.hx||0)} ${sh[1]-112-b+(o.hy||0)}) rotate(${o.tilt||0})">${head(k,o)}</g>`;
 if(fr[0])s+=arm(0);if(fr[1])s+=arm(1);
 return s};
const at=(x,y,s,g,flip,r=0)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${flip?-s:s} ${s})">${g}</g>`;
const stand=(k,x,gy,s,o={})=>`<ellipse cx="${x}" cy="${gy+4}" rx="${95*s}" ry="${16*s}" fill="#000" opacity=".16"/>`+at(x,gy-272*s,s,person(k,o),o.flip);
// kapcai, ground at 0, facing right
const bike=(o={})=>{const a=(o.a||0),red=o.clean?'#d8412f':'#b5442f',rd=o.clean?'#b22f20':'#8f3424',ch=o.clean?'#e3e7ea':'#a9a59d';
 const wh=x=>`<g transform="translate(${x} -80)"><circle r="74" fill="none" stroke="#24242a" stroke-width="18"/><circle r="61" fill="none" stroke="${ch}" stroke-width="5"/>${[0,1,2,3,4,5].map(i=>line([[C(a+i*Math.PI/6*2)*12,Si(a+i*Math.PI/6*2)*12],[C(a+i*Math.PI/6*2+.25)*60,Si(a+i*Math.PI/6*2+.25)*60]],3,ch)).join('')}<circle r="15" fill="${ch}"/></g>`;
 const by=o.j||0;
 return wh(-150)+wh(150)+`<g transform="translate(0 ${by})">`+line([[-150,-80],[-40,-100]],12,'#55555c')+line([[-150,-80],[-165,-185]],11,ch)+line([[150,-80],[98,-248]],15,ch)
 +`<path d="M78 -120A84 84 0 0 1 232 -110L222 -96A70 70 0 0 0 92 -108Z" fill="${red}"/><path d="M-234 -116A88 88 0 0 1 -80 -130L-92 -112A72 72 0 0 0 -222 -100Z" fill="#3a3a42"/>`
 +`<rect x="-62" y="-132" width="92" height="62" rx="14" fill="#6b6a70"/>`+[0,1,2,3].map(i=>line([[-50,-120+i*12],[18,-120+i*12]],4,'#4c4b52')).join('')
 +line([[-20,-72],[-60,-56],[-232,-64]],15,ch)+line([[-120,-60],[-236,-66]],22,ch)
 +`<path d="M84 -256L116 -240Q98 -150 52 -98L18 -104Q66 -160 84 -256Z" fill="${o.clean?'#f3efe6':'#d6cdbd'}"/><path d="M92 -236Q70 -150 2 -150L-40 -196L-196 -198L-150 -142L-30 -128Q66 -124 108 -214Z" fill="${red}"/><path d="M-196 -198L-150 -142L-90 -136L-118 -197Z" fill="${rd}"/>`
 +(o.dent?`<path d="M-140 -182l26 12l18 -14l14 24l-34 12l-24 -8z" fill="#5e2117"/><path d="M-60 -170l40 10M-52 -158l34 10M-150 -160l30 14" stroke="#e8d8c8" stroke-width="4"/><path d="M196 -138l16 20l14 -6" stroke="#5e2117" stroke-width="7" fill="none"/>`:'')
 +`<path d="M-206 -204Q-196 -232 -120 -228Q-60 -232 -18 -206Q-14 -192 -34 -192H-190Q-206 -192 -206 -204Z" fill="#25252b"/><rect x="-222" y="-204" width="24" height="26" rx="7" fill="#e8402c"/>`
 +line([[98,-248],[88,-296]],13,'#4b4b52')+line([[92,-292],[56,-306]],12,'#25252b')+line([[92,-294],[84,-344]],5,'#25252b')+`<ellipse cx="82" cy="-352" rx="18" ry="13" fill="#9fb6c4" stroke="#25252b" stroke-width="5"/><path d="M92 -296Q128 -300 130 -268T98 -240Z" fill="${red}"/><ellipse cx="127" cy="-268" rx="13" ry="25" fill="#fff4c8"/>`
 +(o.light?`<path d="M132 -268L700 -400V-60Z" fill="url(#beam)"/>`:'')+(o.clean&&o.sp!=null?[[-120,-215],[60,-190],[20,-240],[-190,-150]].map(([x,y],i)=>{const k=Math.max(0,Si(o.sp*3+i*1.7));return`<path d="M${x} ${y-26*k}Q${x} ${y} ${x+26*k} ${y}Q${x} ${y} ${x} ${y+26*k}Q${x} ${y} ${x-26*k} ${y}Q${x} ${y} ${x} ${y-26*k}Z" fill="#fff"/>`}).join(''):'')+'</g>'};
const BS=1.3; // bike size against people
const rider=(k,bx,o)=>at(bx,-226*BS,1,person(k,{feet:[[40,190],[52,196]],knee:[-1,-1],elb:[1,1],hands:[[150,-98],[158,-92]],front:[0,1],...o}));
const ride=(x,gy,s,o)=>`<ellipse cx="${x}" cy="${gy+4}" rx="${320*s}" ry="${20*s}" fill="#000" opacity=".18"/>`+at(x,gy,s,`<g transform="scale(${BS})">${bike(o.b)}</g>`+(o.back||'')+(o.driver||''),o.flip);
// places
const palm=(x,y,s,w)=>at(x,y,s,`<path d="M-10 0Q10 -160 -6 -330L14 -330Q30 -160 18 0Z" fill="${w?'#3a2b38':'#8a6a48'}"/>`+[-170,-140,-105,-70,-35,-5,20].map(a=>{const r=a*.01745;return`<path d="M4 -330Q${C(r)*90} ${-330+Si(r)*90-30} ${C(r)*170} ${-330+Si(r)*100+50}Q${C(r)*80} ${-330+Si(r)*60} 4 -330Z" fill="${w||'#4f8a4a'}"/>`}).join(''));
const tree=(x,y,s,c='#5f9a55',d='#4d8348')=>at(x,y,s,`<rect x="-14" y="-150" width="28" height="150" fill="#7a5b40"/><circle cx="0" cy="-230" r="100" fill="${d}"/><circle cx="-62" cy="-190" r="70" fill="${c}"/><circle cx="58" cy="-205" r="78" fill="${c}"/><circle cx="0" cy="-270" r="76" fill="${c}"/>`);
const school=r=>{const sky=r?'url(#rainsky)':'url(#daysky)',w=r?'#8d98a3':'#f6ead0',w2=r?'#7b8794':'#e5d4b0',bl=r?'#4b5d78':'#4b84b8',win=r?'#d9c98d':'#9fcbe0';
 let s=`<rect x="-900" y="-900" width="3000" height="2400" fill="${sky}"/>`;
 if(!r)s+=`<g fill="#fff" opacity=".8"><ellipse cx="150" cy="150" rx="150" ry="36"/><ellipse cx="210" cy="120" rx="80" ry="40"/><ellipse cx="900" cy="250" rx="170" ry="34"/><ellipse cx="860" cy="222" rx="80" ry="36"/></g>`;
 s+=`<rect x="140" y="520" width="1100" height="620" fill="${w}"/><path d="M100 530L160 450H1240V530Z" fill="${bl}"/>`;
 for(let j=0;j<3;j++){s+=`<rect x="140" y="${700+j*180}" width="1100" height="26" fill="${bl}"/>`;for(let i=0;i<7;i++)s+=`<rect x="${190+i*150}" y="${575+j*180}" width="86" height="92" rx="5" fill="${win}"/><path d="M${233+i*150} ${575+j*180}v92" stroke="${w2}" stroke-width="7"/>`}
 s+=tree(20,1150,1.25,r?'#47604f':undefined,r?'#3b5143':undefined)+tree(1180,1160,1.1,r?'#47604f':undefined,r?'#3b5143':undefined);
 s+=`<rect x="-900" y="1140" width="3000" height="900" fill="${r?'#56605f':'#b9b09c'}"/><rect x="-900" y="1310" width="3000" height="900" fill="${r?'#3b424b':'#8b8a8a'}"/><rect x="-900" y="1296" width="3000" height="20" fill="${r?'#79838a':'#dcd5c4'}"/>`;
 for(let i=0;i<9;i++)s+=`<rect x="${-700+i*300}" y="1450" width="150" height="14" fill="#fff" opacity=".45"/>`;
 const pil=x=>`<rect x="${x}" y="760" width="84" height="390" fill="${w2}"/><rect x="${x-12}" y="740" width="108" height="34" fill="${bl}"/>`;
 s+=pil(330)+pil(820)+`<path d="M330 742Q620 600 904 742V690Q620 545 330 690Z" fill="${bl}"/><path id="arc${r?1:0}" d="M352 722Q620 585 884 722" fill="none"/><text font-family="Plus Jakarta Sans" font-weight="800" font-size="36" fill="#fff" letter-spacing="3"><textPath href="#arc${r?1:0}" startOffset="50%" text-anchor="middle">SEKOLAH MENENGAH</textPath></text>`;
 for(let i=0;i<14;i++)s+=line([[-880+i*90,860],[-880+i*90,1150]],9,bl)+(i<14?line([[930+i*90,860],[930+i*90,1150]],9,bl):'');
 s+=line([[-880,880],[330,880]],9,bl)+line([[904,880],[2100,880]],9,bl);return s};
const house=(m)=>{ // m: night, dusk, morning
 const n=m=='night',du=m=='dusk',wall=n?'#3c4468':du?'#c98a68':'#f2d9a8',wd=n?'#2d3454':du?'#a96d52':'#d9b87f',roof=n?'#232845':du?'#6d3f3f':'#a8503c',lit=n||du;
 let s=`<rect x="-900" y="-900" width="3000" height="2400" fill="url(#${n?'nightsky':du?'dusksky':'mornsky'})"/>`;
 if(n)for(let i=0;i<40;i++)s+=`<circle cx="${(i*397)%1500-200}" cy="${(i*211)%620-120}" r="${1.5+i%3}" fill="#fff" opacity=".7"/>`;
 s+=palm(-60,1120,1.5,n?'#1d2a44':du?'#5b4a4c':0)+palm(1120,1130,1.25,n?'#1d2a44':du?'#5b4a4c':0);
 s+=`<rect x="120" y="560" width="840" height="590" fill="${wall}"/>`;for(let i=1;i<9;i++)s+=line([[120,560+i*66],[960,560+i*66]],4,wd);
 s+=`<path d="M40 580L240 360H840L1040 580Z" fill="${roof}"/><path d="M40 580H1040V610H40Z" fill="${wd}"/>`;
 s+=`<rect x="610" y="730" width="210" height="420" fill="${lit?'#ffcf7a':'#7a4b32'}"/><rect x="610" y="730" width="210" height="420" fill="none" stroke="${wd}" stroke-width="16"/>`;
 s+=`<rect x="210" y="740" width="260" height="210" fill="${lit?'#ffdf9a':'#a9d3dd'}"/><path d="M340 740v210M210 845h260" stroke="${wd}" stroke-width="12"/><rect x="210" y="740" width="260" height="210" fill="none" stroke="${wd}" stroke-width="16"/>`;
 s+=`<rect x="-900" y="1140" width="3000" height="40" fill="${n?'#3b4058':du?'#8b6a58':'#cbb893'}"/><rect x="-900" y="1178" width="3000" height="900" fill="${n?'#262d42':du?'#6b5348':'#a8b77a'}"/>`;
 s+=line([[540,610],[540,668]],6,'#222')+`<path d="M500 690Q540 640 580 690Z" fill="#2b2b33"/><circle cx="540" cy="696" r="17" fill="${lit?'#fff3c4':'#e8e4da'}"/>`;
 if(lit)s+=`<path d="M520 690L180 1250H900L560 690Z" fill="url(#cone)"/><circle cx="540" cy="700" r="260" fill="url(#glow)"/>`;
 return s};
const DEFS=`<defs>${[['daysky','#8fc8e8','#f7e3bd'],['rainsky','#46525f','#8a96a0'],['nightsky','#101833','#33406b'],['dusksky','#5d5a86','#f0a878'],['mornsky','#a9d8ee','#fff0c9'],['sunset','#4a4a86','#ffb066']].map(([i,a,b])=>`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="${a}"/><stop offset=".86" stop-color="${b}"/></linearGradient>`).join('')}
<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></linearGradient><linearGradient id="beam"><stop offset="0" stop-color="#fff2b8" stop-opacity=".6"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient><radialGradient id="sung"><stop offset="0" stop-color="#fff0b8"/><stop offset=".25" stop-color="#ffd97a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1020" stop-opacity="0"/><stop offset=".45" stop-color="#0b1020" stop-opacity=".62"/><stop offset="1" stop-color="#0b1020" stop-opacity=".8"/></linearGradient><radialGradient id="vig" r=".8"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".42"/></radialGradient></defs>`;
