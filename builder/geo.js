// ---------- Building shapes, shared by the game rules and the 3D view ----------
const CELL=3;
function cellLoops(s,w){const h=s.length/w,on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&s[j*w+i]==='1',E=new Map(),add=(a,b)=>{const k=a.join();if(!E.has(k))E.set(k,[]);E.get(k).push([a,b])};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(on(i,j)){if(!on(i,j+1))add([i,j+1],[i+1,j+1]);if(!on(i+1,j))add([i+1,j+1],[i+1,j]);if(!on(i,j-1))add([i+1,j],[i,j]);if(!on(i-1,j))add([i,j],[i,j+1])}
 const L=[];for(const list of E.values())while(list.length){let[a,b]=list.pop();const P=[a],s0=a.join();while(b.join()!==s0){P.push(b);const c=E.get(b.join()),dx=b[0]-a[0],dz=b[1]-a[1];let q=c.findIndex(e=>e[1][0]-b[0]===dz&&e[1][1]-b[1]===-dx);if(q<0)q=0;const[e]=c.splice(q,1);a=e[0];b=e[1]}
  L.push(P.filter((p,i)=>{const u=P[(i+P.length-1)%P.length],v=P[(i+1)%P.length];return(p[0]-u[0])*(v[1]-p[1])!==(p[1]-u[1])*(v[0]-p[0])}).map(p=>[(p[0]-w/2)*CELL,(p[1]-h/2)*CELL]))}return L}
const dirOf=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]};
const area2=P=>P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0);
function bend(P,style){if(!style||style==='sharp')return P;const o=[];P.forEach((v,i)=>{const a=dirOf(P[(i+P.length-1)%P.length],v),b=dirOf(v,P[(i+1)%P.length]);if(a[0]*b[1]-a[1]*b[0]>=-.2)return o.push(v);const r=Math.min(style==='cut'?2.4:3.6,.47*Math.min(a[2],b[2])),p=[v[0]-a[0]*r,v[1]-a[1]*r],q=[v[0]+b[0]*r,v[1]+b[1]*r];if(style==='cut')o.push(p,q);else for(let t=0;t<=4;t++){const u=t/4;o.push([(1-u)**2*p[0]+2*u*(1-u)*v[0]+u*u*q[0],(1-u)**2*p[1]+2*u*(1-u)*v[1]+u*u*q[1]])}});return o.filter((p,i)=>{const q=o[(i+1)%o.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.05})}
// A smooth closed curve through the drawn points, cut into facets of about 2 m
let FACET=2.1;function smooth(P){const n=P.length,o=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n],m=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/FACET));for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}return o}
const wind=P=>area2(P)>0?P.slice().reverse():P;
const inPoly=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
const inside=(p,Ls)=>{let c=false;for(const P of Ls)if(inPoly(p,P))c=!c;return c};
const outline=(sh,w,corner)=>sh.c?cellLoops(sh.c,w).map(P=>bend(P,corner)):[sh.r?smooth(wind(sh.p)):bend(wind(sh.p),corner)];
function crosses(P){const n=P.length,o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=P[i],b=P[i+1],c=P[j],d=P[(j+1)%n];if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)return true}return false}
// Every plot is a plain rectangle
const plotLand=()=>null;
function hull(P){const c=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),q=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),h=L=>{const o=[];for(const p of L){while(o.length>1&&c(o.at(-2),o.at(-1),p)<=.01)o.pop();o.push(p)}o.pop();return o};return wind(h(q).concat(h(q.slice().reverse())))}
// The part you may build on: each side as [nx, nz, distance], set back from the boundary
function sidesOf(land,P){if(!land)return null;return land.map((a,i)=>{const b=land[(i+1)%land.length],[x,z]=dirOf(a,b),n=[-z,x],f=n[1]>.95?5.4:n[1]>.3?3:1.5;return[n[0],n[1],n[0]*a[0]+n[1]*a[1]-f+1.5*n[1]]})}
const cutOf=()=>null;
const pull=(p,S)=>{if(!S)return p;let[x,z]=p;for(let k=0;k<3;k++)for(const[a,b,c]of S){const q=x*a+z*b-c;if(q>0){x-=a*q;z-=b*q}}return[+x.toFixed(2),+z.toFixed(2)]};
const landShare=()=>1;
function trim(Ls,S){if(!S)return Ls;const o=Ls.map(L=>{for(const[a,b,c]of S){const n=[];L.forEach((p,i)=>{const q=L[(i+1)%L.length],u=p[0]*a+p[1]*b-c,v=q[0]*a+q[1]*b-c;if(u<=.001)n.push(p);if(u<=.001!==v<=.001){const t=u/(u-v);n.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});L=n;if(L.length<3)return[]}return L.filter((p,i)=>{const q=L[(i+1)%L.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.08})}).filter(L=>L.length>2&&Math.abs(area2(L))>2);return o.length?o:Ls}
const outlineIn=(sh,P,d)=>trim(outline(sh,P.w,d.corner),sidesOf(d.cut,P));
const secAt=(d,f)=>{let a=0;for(let i=0;i<d.secs.length;i++){if(f<a+d.secs[i].n||i===d.secs.length-1)return[i,a];a+=d.secs[i].n}};
// Every floor's outline, with twist and taper, always kept inside the plot
const planMemo=new Map(),TALLN=26;// from here on a tower is drawn floor ring by floor ring
function plans(d,P){const key=JSON.stringify([d.secs,d.corner,d.floors.length,P.w,P.h,d.cut]);if(planMemo.has(key))return planMemo.get(key);const hi=d.floors.length>TALLN,out=[],bx=P.w*CELL/2+1,bz=P.h*CELL/2+1,SD=sidesOf(d.cut,P);let base=0,f=0,last='',ox=0;
 d.secs.forEach((s,si)=>{FACET=hi?2.9:2.1;const T=outlineIn(s.sh,P,d);FACET=2.1;const lx=s.lx||0,cnt=T.map(L=>L.map((a,i)=>Math.max(1,Math.round(dirOf(a,L[(i+1)%L.length])[2]/3.1))));const n=si===d.secs.length-1?d.floors.length-f:s.n;for(let k=0;k<n;k++,f++){const t=n>1?k/(n-1):0,an=(base+(s.tw||0)*t)*Math.PI/180,sc=(s.k??1)*(1+((s.sl??1)-1)*t+(s.bu||0)*Math.sin(Math.PI*t)),gx=ox+lx*t,id=si+'|'+an.toFixed(4)+'|'+sc.toFixed(4)+'|'+gx.toFixed(2);if(id===last){out.push(out.at(-1));continue}last=id;const c=Math.cos(an)*sc,q=Math.sin(an)*sc;let Ls=T.map(L=>L.map(p=>[p[0]*c-p[1]*q+gx,p[0]*q+p[1]*c])),m=1;for(const L of Ls)for(const p of L)m=Math.min(m,bx/Math.max(.01,Math.abs(p[0])),bz/Math.max(.01,Math.abs(p[1])));if(SD)for(const L of Ls)for(const p of L)for(const[a,b,c]of SD){const v=p[0]*a+p[1]*b;if(v>c+.9)m=Math.min(m,Math.max(.3,(c+.9)/v))}if(m<1)Ls=Ls.map(L=>L.map(p=>[p[0]*m,p[1]*m]));
   const E=[];let b=0,per=0;Ls.forEach((L,li)=>L.forEach((a,i)=>{const e=L[(i+1)%L.length],[x,z,l]=dirOf(a,e),N=[-z,x];per+=l;E.push({a,x,z,l,ry:Math.atan2(-z,x),n:N,c:cnt[li][i],b,s:Math.abs(N[1])>=Math.abs(N[0])?N[1]>0?0:2:N[0]>0?1:3});b+=cnt[li][i]}));
   out.push({Ls,E,get s(){let s2='';for(let j=0;j<P.h;j++)for(let i=0;i<P.w;i++)s2+=inside([(i+.5-P.w/2)*CELL,(j+.5-P.h/2)*CELL],Ls)?1:0;Object.defineProperty(this,'s',{value:s2,enumerable:true});return s2},w:P.w,h:P.h,bays:b,per,area:Math.abs(Ls.reduce((a,L)=>a+area2(L),0))/2,sec:si})}base+=s.tw||0;ox+=lx});
 if(planMemo.size>60)planMemo.clear();planMemo.set(key,out);return out}
// Paint: panel beats floor, floor beats side, side beats the whole building
const look=(m,f,b,s)=>m.p?.[f+':'+b]??m.f?.[f]??m.s?.[s]??m.all;
// Ready shapes, as points on a -1..1 square; r = smooth
const FORMS={circle:[1,8,i=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]],hex:[0,6,i=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)*1.1]],tri:[1,[[0,1],[.55,.2],[.95,-.75],[.3,-.9],[-.3,-.9],[-.95,-.75],[-.55,.2]]],leaf:[1,[[-1,.9],[-.2,.85],[.7,.4],[1,-.9],[.2,-.85],[-.7,-.4]]],wave:[1,[[-1,.35],[-.5,.75],[0,.35],[.5,-.05],[1,.3],[1,-.5],[.5,-.85],[0,-.45],[-.5,-.05],[-1,-.45]]],arc:[1,[[-1,.75],[-.6,.1],[0,-.15],[.6,.1],[1,.75],[1,-.1],[.6,-.7],[0,-.95],[-.6,-.7],[-1,-.1]]],star:[1,12,i=>{const r=i%2?.58:1;return[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r]}],fold:[0,[[-1,.9],[-.35,.45],[.3,.95],[1,.35],[1,-.9],[-1,-.9]]]};
const formPts=(k,P)=>{const F=FORMS[k],a=typeof F[1]==='number'?Array.from({length:F[1]},(_,i)=>F[2](i)):F[1];return{r:F[0],p:a.map(q=>pull([+(q[0]*P.w*1.5).toFixed(2),+(q[1]*P.h*1.5).toFixed(2)],P.at?sidesOf(plotLand(P),P):null))}};
// Old saves had one upper and one lower shape
function modern(d){if(d.secs)return d;const n=d.floors.length,up=d.up&&d.step<n;const o={...d,secs:up?[{sh:{c:d.base},n:d.step,tw:0,sl:1},{sh:{c:d.up},n:n-d.step,tw:0,sl:1}]:[{sh:{c:d.base},n,tw:0,sl:1}],skin:{all:{m:d.facade,c:d.tint},f:Object.fromEntries(Object.entries(d.paint||{}).map(([f,c])=>[f,{m:d.facade,c}])),s:{},p:{}},win:{all:d.win||'std',f:{},s:{},p:{}},bal:{all:{no:0,some:1,wide:2}[d.balc]||0,f:{},s:{},p:{}},rail:d.win==='arch'?'jaali':'glass',bd:1.2,lifts:d.lifts??2,core:[0,0],pano:0,rooms:'std'};for(const k of['base','up','step','facade','tint','paint','balc'])delete o[k];return o}
// A balcony can be a plain number in older designs, or a full description: k pattern, s shape, r railing, d depth, c floor colour, rc railing colour
const balc=(d,f,b,s)=>{const v=look(d.bal,f,b,s);return v&&typeof v==='object'?v:{k:v||0,s:'flat',r:d.rail||'glass',d:d.bd||1.2,c:null,rc:null}};
const partOf=(m,f,b,s,o)=>m?look(m,f,b,s)??o:o;
// One flat, shop or office as labelled rooms in metres. y runs from the passage side to the balcony side
function flatPlan(t,style){const S={r2:[10.4,8.6,2],r3:[13,9.6,3],r4:[16,11,4],villa:[16,11,4],shop:[6,8,0],office:[14,10,0]}[t],[W,H,n]=S,R=[],add=(k,name,x,y,w,h)=>R.push({k,n:name,x,y,w,h});
 if(t==='shop'){add('shop','Shop floor',0,2.2,W,H-2.2);add('store','Store room',0,0,W*.62,2.2);add('bath','Toilet',W*.62,0,W*.38,2.2);return{W,H,R}}
 if(t==='office'){add('desk','Work area',0,3.6,W*.68,H-3.6);add('meet','Meeting room',W*.68,3.6,W*.32,H-3.6);add('lobby','Reception',0,0,W*.4,3.6);add('cabin','Cabin',W*.4,0,W*.32,3.6);add('bath','Toilets',W*.72,0,W*.28,3.6);return{W,H,R}}
 const pas=1.15,fam=style==='family',open=style==='open',back=H*(fam?.44:.41),fy=back+pas,fh=H-fy,L=(n===2?.56:open?.46:.42)+(open?.05:0)-(fam?.08:0),fb=n===2?1:2;let x=W*L;add('living',open?'Living and dining':'Living room',0,fy,x,fh);const bw=(W-x)/fb;for(let i=0;i<fb;i++){add('bed',i?'Bedroom 2':'Master bedroom',x,fy,bw,fh);x+=bw}
 const q=[['kitchen',open?'Open kitchen':'Kitchen',1.05],['bath','Bathroom',.62]];if(style==='puja')q.push(['puja','Puja room',.55]);for(let i=fb;i<n;i++){q.push(['bed','Bedroom '+(i+1),1.3]);if(i===fb&&n>2)q.push(['bath','Bathroom 2',.58])}const T=q.reduce((a,b)=>a+b[2],0);x=0;for(const[k,nm,w]of q){const ww=W*w/T;add(k,nm,x,0,ww,back);x+=ww}add('pass','Passage',0,back,W,pas);return{W,H,R}}
