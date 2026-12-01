'use strict';
const KEY='yjp-app-v1';
const PERS=['무던무던','친절한','믿을만한','능글능글','소심이','똑부러지는','심한허세','멍충이','고집불통','불같은','꼰대','DOG'];
const GR={5:['1++','마블링 좔좔좔'],4:['1+','야들야들 구이용'],3:['1','불고기 반찬용'],2:['2','국거리용'],1:['등외','육수도 안 나옴']};
function gradeDesc(g){const s=GR[g][1];const br={'마블링 좔좔좔':['마블링','좔좔좔'],'육수도 안 나옴':['육수도','안 나옴']}[s];const html=br?esc(br[0])+' <span class="nw">'+esc(br[1])+'</span>':esc(s);return '<span class="gd">'+html+'</span>'}

const DEFC={5:7,4:30,3:90,2:180,1:0};
const CYC=[[7,'1주'],[30,'1개월'],[90,'3개월'],[180,'6개월'],[0,'연락 안 함']];
const AGAIN=['무조건','상황 봐서','절대 안 함'];
const REL=['내가 갑','내가 을','동료','라이벌'];
const LOCK='<svg class="lock" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';
const REP_POS=['숫자에 강함','약속 칼같음','인맥왕','말발 좋음','디테일 장인','비밀 진공 포장','우직 담백'];
const REP_NEG=['답장 냉동고','말만 투뿔','뒷심 부족','생색 마블링','숟가락 얹기','맨날 간만봄','일꾼 말고 술꾼','핑계 양념 범벅','비밀 구멍슝슝'];
const NEG_RENAME={'답장 냉동 보관':'답장 냉동고','답장 냉동꾼':'답장 냉동고','회식 전용':'일꾼 말고 술꾼','회식(업무X) 전문가':'일꾼 말고 술꾼','핑계 양념':'핑계 양념 범벅','핑계 범벅':'핑계 양념 범벅','숫가락 얹기':'숟가락 얹기','밀당 장인':'맨날 간만봄','회식 전용 일꾼':'일꾼 말고 술꾼'};
const NEG_DROP=new Set(['약속 해동 중','읽고 숙성']);
const GROUPS=[['생년','#88CBF0',['60s','70s','80s','90s','00s']],['사는 곳','#834AF4',['여의도','마포']],['가족 구성','#75C895',['1남1녀','무자녀']],['취미·관심사','#89D16F',['골프','등산']],['고향','#F4A259',['서울 출신','부산 출신','대구 출신']],['출신 대학','#3F89F6',['연세대','고려대','서울대']]];
const BASE=new Date(2026,9,27);
const $=s=>document.querySelector(s);
const BACK='<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M 11 5 L 4 12 L 11 19 M 4 12 H 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S,nav=[{v:'shelf'}],ui={},lastN=null;

function blank(){return {day:0,people:[],seq:1,customTags:{},notifs:[],readBell:false,accepted:false,verdictN:7,seenInfo:{},firstWrite:true}}
const DECADE_ALL=['50s','60s','70s','80s','90s','00s','10s','20s'];
const DECADE_BASE=['60s','70s','80s','90s','00s'];
function isBirthDecade(t){return DECADE_ALL.includes(t)}
function oldDecade(t){return /^(50|60|70|80|90|00)년대$/.test(String(t))}
function isBirthYear(t){return /^(0\d|1\d|2\d|[5-9]\d)$/.test(t)}
function decadeOfYear(yy){return String(Math.floor(+yy/10)*10).padStart(2,'0')+'s'}
function presentDecades(){const gone=new Set(S.tagGone||[]),custom=new Set(((S.customTags||{})['생년']||[]).filter(isBirthDecade));return DECADE_ALL.filter(d=>(DECADE_BASE.includes(d)&&!gone.has(d))||custom.has(d))}
function missingDecades(){const have=new Set(presentDecades());return DECADE_ALL.filter(d=>!have.has(d))}
function addDecade(t){if(!isBirthDecade(t))return;S.tagGone=(S.tagGone||[]).filter(x=>x!==t);if(!DECADE_BASE.includes(t)){S.customTags=S.customTags||{};S.customTags['생년']=S.customTags['생년']||[];if(!S.customTags['생년'].includes(t))S.customTags['생년'].push(t)}}
function deleteDecade(t){if(!isBirthDecade(t))return;const ys=new Set(yearsOfDecade(t)),drop=x=>x!==t&&!ys.has(x);(S.people||[]).forEach(p=>{if(p&&p.memo)p.memo=p.memo.filter(drop)});if(Array.isArray(S.tagRecent))S.tagRecent=S.tagRecent.filter(drop);if(Array.isArray(ui.tagSel))ui.tagSel=ui.tagSel.filter(drop);if(S.customTags&&Array.isArray(S.customTags['생년']))S.customTags['생년']=S.customTags['생년'].filter(drop);if(S.tagMove){delete S.tagMove[t];ys.forEach(y=>{delete S.tagMove[y]})}if(DECADE_BASE.includes(t)){S.tagGone=S.tagGone||[];if(!S.tagGone.includes(t))S.tagGone.push(t)}}
function birthDeleteConfirm(t){sheet(`<h3>'${esc(t)}' 태그를 지울까요?</h3><p>이 연대와 연도 태그가 붙은 사람에게서도 빠져요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="bdelok" data-t="${esc(t)}">지우기</button></div>`,true)}
function yearsOfDecade(dec){const n=+dec.slice(0,2);return Array.from({length:10},(_,i)=>String(n+i).padStart(2,'0'))}
function isFullBirth(t){return /^(19[5-9]\d|200\d)$/.test(String(t))}
function decadeOfFull(y){y=+y;return y>=2000?'00s':String(y).slice(2,3)+'0s'}
function migrateBirthList(arr){if(!Array.isArray(arr)||!arr.some(t=>isFullBirth(t)||oldDecade(t)))return arr;if(!arr.some(isFullBirth))return arr.map(t=>oldDecade(t)?t.replace('년대','s'):t);let dec=null,yy=null;const rest=[];arr.forEach(t=>{if(isFullBirth(t)){dec=decadeOfFull(t);yy=String(+t).slice(-2)}else if(!isBirthDecade(t)&&!oldDecade(t)&&!isBirthYear(t))rest.push(t)});if(dec)rest.push(dec);if(yy)rest.push(yy);return rest}
function mapStoredTag(t){if(isFullBirth(t))return null;return oldDecade(t)?t.replace('년대','s'):t}
function migrateBirth(){let drop=false;(S.people||[]).forEach(p=>{if(!p||!p.memo)return;const next=migrateBirthList(p.memo);if(next!==p.memo){p.memo=next;drop=true}});if(Array.isArray(S.tagRecent)){const next=migrateBirthList(S.tagRecent);if(next!==S.tagRecent){S.tagRecent=next;drop=true}}if(Array.isArray(S.tagGone)){const next=[];S.tagGone.forEach(t=>{const n=mapStoredTag(t);if(n!=null&&!next.includes(n))next.push(n)});if(next.length!==S.tagGone.length||next.some((t,i)=>t!==S.tagGone[i])){S.tagGone=next;drop=true}}if(S.tagMove)Object.keys(S.tagMove).forEach(t=>{if(isFullBirth(t)){delete S.tagMove[t];drop=true}else if(oldDecade(t)){const n=t.replace('년대','s');if(S.tagMove[n]==null)S.tagMove[n]=S.tagMove[t];delete S.tagMove[t];drop=true}});if(S.customTags)Object.keys(S.customTags).forEach(g=>{const a=S.customTags[g];if(!Array.isArray(a))return;const next=[];a.forEach(t=>{const n=mapStoredTag(t);if(n!=null&&!next.includes(n))next.push(n)});if(next.length!==a.length||next.some((t,i)=>t!==a[i])){S.customTags[g]=next;drop=true}});return drop}
function mapNegTag(t){if(NEG_DROP.has(t))return null;return NEG_RENAME[t]||t}
function migrateNegList(arr){if(!Array.isArray(arr))return arr;let changed=false;const next=[];arr.forEach(t=>{const n=mapNegTag(t);if(n==null||n!==t)changed=true;if(n!=null&&!next.includes(n))next.push(n)});return changed?next:arr}
function migrateNeg(){let drop=false;const apply=arr=>{const next=migrateNegList(arr);if(next===arr)return arr;drop=true;return next};(S.people||[]).forEach(p=>{if(!p)return;if(p.rep)p.rep=apply(p.rep);if(p.memo)p.memo=apply(p.memo)});if(Array.isArray(S.tagRecent))S.tagRecent=apply(S.tagRecent);if(Array.isArray(S.tagGone))S.tagGone=apply(S.tagGone);if(Array.isArray(ui.tagSel))ui.tagSel=apply(ui.tagSel);if(S.tagMove)Object.keys(S.tagMove).forEach(t=>{const n=mapNegTag(t);if(n===t)return;drop=true;if(n!=null&&S.tagMove[n]==null)S.tagMove[n]=S.tagMove[t];delete S.tagMove[t]});if(S.customTags)Object.keys(S.customTags).forEach(g=>{if(Array.isArray(S.customTags[g]))S.customTags[g]=apply(S.customTags[g])});return drop}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!S)S=blank();let drop=false;(S.people||[]).forEach(p=>{if(!p)return;if(p.hold&&p.cycle!=='auto'){p.cycle='auto';drop=true}else if(!p.hold&&p.cycle==='auto'&&p.grade!=null){p.cycle=DEFC[p.grade];drop=true}});if(migrateBirth())drop=true;if(migrateNeg())drop=true;if(drop)save()}
function kstDay(){return Math.floor((Date.now()+9*3600e3)/864e5)+S.day}
function giveSalt(n){n=n|0;if(n<=0)return 0;const d=kstDay();if(!S.saltDay||S.saltDay.d!==d)S.saltDay={d:d,n:0};const got=Math.min(n,Math.max(0,30-S.saltDay.n));if(!got)return 0;S.pts=(S.pts||0)+got;S.saltDay.n+=got;return got}
function callSalt(p){S.ptLog=S.ptLog||{};const d=kstDay();if(S.ptLog[p.id]===d)return 0;let n=3;if(!p.hold){const k=stage(p).k;if(k==='fresh'||k==='today')n=5;else if(k==='aging')n=3;else if(k==='spoil')n=1}S.ptLog[p.id]=d;return giveSalt(n)}
function callSaltShown(p){S.ptLog=S.ptLog||{};if(S.ptLog[p.id]===kstDay())return 0;let n=3;if(!p.hold){const k=stage(p).k;if(k==='fresh'||k==='today')n=5;else if(k==='aging')n=3;else if(k==='spoil')n=1}return n}
function firstEvalSalt(p){if(!((p.isNew&&!rated(p)&&!p.hold)||p.hold))return 0;S.firstEval=S.firstEval||{};if(S.firstEval[p.id])return 0;S.firstEval[p.id]=1;return giveSalt(1)}
function saltBit(n){return n?' · 소금 +'+n:''}
function eul(name){const c=String(name||'').charCodeAt(String(name||'').length-1);return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28===0)?'를':'을'}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
function dateOf(d){const x=new Date(BASE);x.setDate(x.getDate()+d);return x}
function md(d){const x=dateOf(d);return (x.getMonth()+1)+'월 '+x.getDate()+'일'}
function mdw(d){return md(d)+' ('+'일월화수목금토'[dateOf(d).getDay()]+')'}
function P(id){return S.people.find(p=>p.id==id)}
function rated(p){return p.grade!=null}
function cycleDays(p){if(p.hold)return 0;return p.cycle==='auto'?DEFC[p.grade]:p.cycle}
function lastC(p){return p.contacts.length?p.contacts[p.contacts.length-1].day:p.ratedDay}
function stage(p){const c=cycleDays(p);if(!c)return {k:'none',t:'연락 안 함',o:99};const diff=S.day-(lastC(p)+c);
 if(diff<0)return {k:'fresh',t:'신선 D-'+(-diff),o:3,d:diff};if(diff==0)return {k:'today',t:'오늘 손질',o:2,d:0};
 if(diff<14)return {k:'aging',t:'숙성 중 D+'+diff,o:1,d:diff};return {k:'spoil',t:'상하기 직전 D+'+diff,o:0,d:diff}}
function cycLabel(p){const c=cycleDays(p);const x=CYC.find(z=>z[0]===c);return x?x[1]:''}
function defCycleLine(g){const n=cycLabel({hold:false,grade:g,cycle:'auto'});return n==='연락 안 함'?n:n+' 주기'}
function emo(p,cls='em'){const id=p.hold||p.persona==null?'hold':'p'+p.persona;const src=id==='hold'?'emoji/hold.svg':'emoji/'+id+'.svg';return `<img class="${cls}" src="${src}" alt="">`}
function cowSrc(p){if(p.hold||p.persona==null)return 'emoji/hold.svg';const dirty=stage(p).k==='spoil';const org=organic(p);return 'emoji/'+(org?'o':'p')+p.persona+(dirty?'_dirty':'')+'.svg'}
const PXG={
1:{a:'#7D6B6C',b:'#FFFFFF',rows:['....................','......bbbbbbbb......','.....baaaaaaaab.....','....baaaaaaaaaab....','...baaabbbbbbaaab...','..baaabbbbbbbbaaab..','.baaabbbbbbbbbbaaab.','.baabbbbbbbbbbbbaab.','.baabbbbabbbabbbaab.','.baabbbbbababbbbaab.','.baabbbbbbabbbbbaab.','.baabbbbbababbbbaab.','.baabbbbabbbabbbaab.','.baaabbbbbbbbbbaaab.','..baaabbbbbbbbaaab..','...baaabbbbbbaaab...','....baaaaaaaaaab....','.....baaaaaaaab.....','......bbbbbbbb......','....................']},
2:{a:'#995E62',b:'#FFFFFF',rows:['....................','......bbbbbbbb......','.....baaaaaaaab.....','....baaaaaaaaaab....','...baaabbbbbbaaab...','..baaabbbbbbbbaaab..','.baaabbbbbbbbbbaaab.','.baabbbbbbbbbbbbaab.','.baabbbbbaaabbbbaab.','.baabbbbbbbabbbbaab.','.baabbbbbaaabbbbaab.','.baabbbbbabbbbbbaab.','.baabbbbbaaabbbbaab.','.baaabbbbbbbbbbaaab.','..baaabbbbbbbbaaab..','...baaabbbbbbaaab...','....baaaaaaaaaab....','.....baaaaaaaab.....','......bbbbbbbb......','....................']},
3:{a:'#AE5359',b:'#FFFFFF',rows:['....................','......bbbbbbbb......','.....baaaaaaaab.....','....baaaaaaaaaab....','...baaabbbbbbaaab...','..baaabbbbbbbbaaab..','.baaabbbbbbbbbbaaab.','.baabbbbbbbbbbbbaab.','.baabbbbbbabbbbbaab.','.baabbbbbaabbbbbaab.','.baabbbbbbabbbbbaab.','.baabbbbbbabbbbbaab.','.baabbbbbaaabbbbaab.','.baaabbbbbbbbbbaaab.','..baaabbbbbbbbaaab..','...baaabbbbbbaaab...','....baaaaaaaaaab....','.....baaaaaaaab.....','......bbbbbbbb......','....................']},
4:{a:'#C0434B',b:'#FFFFFF',rows:['....................','......bbbbbbbb......','.....baaaaaaaab.....','....baaaaaaaaaab....','...baaabbbbbbaaab...','..baaabbbbbbbbaaab..','.baaabbbbbbbbbbaaab.','.baabbbbbbbbbbbbaab.','.baabbbbabbbbbbbaab.','.baabbbaabbbabbbaab.','.baabbbbabbaaabbaab.','.baabbbbabbbabbbaab.','.baabbbaaabbbbbbaab.','.baaabbbbbbbbbbaaab.','..baaabbbbbbbbaaab..','...baaabbbbbbaaab...','....baaaaaaaaaab....','.....baaaaaaaab.....','......bbbbbbbb......','....................']},
5:{a:'#A8740A',b:'#D52934',c:'#D9A21B',d:'#F6D46A',e:'#FFFFFF',rows:['....................','......eeeeeeee......','.....eddddcccce.....','....eddbbbbbbcce....','...eddbbeeeebbcce...','..eddbbeeeeeebbcce..','.eddbbeeeeeeeebbcce.','.edbbeeeebeeebebbce.','.edbeebebbbebbbebae.','.edbebbeebeeebeebae.','.ecbeebeeeeeeeeebae.','.ecbeebeeeeeeeeebae.','.ecbbbbbeeeeeeebbae.','.eccbbeeeeeeeebbaae.','..eccbbeeeeeebbaae..','...eccbbeeeebbaae...','....eccbbbbbbaae....','.....eccaaaaaae.....','......eeeeeeee......','....................']},
h:{a:'#8A8A8A',b:'#FFFFFF',rows:['....................','......bbbbbbbb......','.....baabaabaab.....','....bbaabaabaabb....','...baabbbbbbbbbab...','..baaabbbbbbbbaaab..','.bbbabbbbbbbbbbabbb.','.baabbbbbbbbbbbbbbb.','.baabbbbaaabbbbbaab.','.bbbbbbbbbabbbbbaab.','.baabbbbbabbbbbbbbb.','.baabbbbbbbbbbbbaab.','.bbbbbbbbabbbbbbaab.','.bbbabbbbbbbbbbabbb.','..baaabbbbbbbbaaab..','...babbbbbbbbbaab...','....bbaabaabaabb....','.....baabaabaab.....','......bbbbbbbb......','....................']}
};
function stamp(g,big){const hold=g==null;const spec=PXG[hold?'h':g];const label=hold?'판정 보류':GR[g][0];let rects='';spec.rows.forEach((row,y)=>{for(let x=0;x<20;x++){const ch=row[x];if(ch!=='.')rects+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${spec[ch]}"/>`}});return `<span class="stamp ${hold?'hold':'g'+g}${big?' big':''}"><svg viewBox="0 0 20 20" shape-rendering="crispEdges" role="img" aria-label="${esc(label)}" focusable="false">${rects}</svg></span>`}
function organic(p){const wk=d=>Math.floor((d-S.day%7+70000)/7);if(!p.pats||!p.pats.length)return false;const w=new Set(p.pats.map(d=>Math.floor(d/7)));const cw=Math.floor(S.day/7);return (w.has(cw)&&w.has(cw-1))||(w.has(cw-1)&&w.has(cw-2))}
function visible(){return S.people.filter(p=>!p.hidden)}
function personTags(p){return [...new Set([].concat(p.memo||[],p.rep||[]).map(String))]}
function matchPerson(p,q){const s=String(q||'').trim().toLowerCase();if(!s)return true;return p.name.toLowerCase().includes(s)||personTags(p).some(t=>t.toLowerCase().includes(s))}
function searchPeople(){return visible().filter(p=>rated(p)||p.hold)}
function searchAll(q){return S.people.filter(p=>matchPerson(p,q))}
function searchAct(p){return p.hidden?'open':(!rated(p)||p.hold)?'write':'open'}
function searchFlags(p){let h='';if(!rated(p)&&!p.hold)h+='<span class="pill st-none">평가 전</span>';if(p.hidden)h+='<span class="pill st-none">숨김</span>';return h}
/* v22: 앱 설치 후 저장한 연락처만, 7일, 최근 저장 순 */function newOnes(){const ins=S.installDay??-Infinity;return visible().filter(p=>p.isNew&&!rated(p)&&!p.hold&&p.addedDay>=ins&&S.day-p.addedDay<7).sort((a,b)=>b.addedDay-a.addedDay||b.id-a.id)}
function nwList(){const s=ui.nwSess;if(!s)return newOnes();const ins=S.installDay??-Infinity;return s.ids.map(id=>P(id)).filter(p=>!!p&&!p.hidden&&(s.done[p.id]||(p.isNew&&!rated(p)&&!p.hold&&p.addedDay>=ins&&S.day-p.addedDay<7)))}
function todayList(){return visible().filter(p=>rated(p)&&!p.hold&&['today','aging','spoil'].includes(stage(p).k)).sort(sortFn)}
function holdList(){return visible().filter(p=>p.hold).sort((a,b)=>(a.ratedDay??0)-(b.ratedDay??0)||a.id-b.id)}
function byStage(k){return visible().filter(p=>rated(p)&&!p.hold&&stage(p).k==k).sort((a,b)=>(stage(b).d||0)-(stage(a).d||0))}
function holdStage(p){const c=p.cycle==='auto'?30:p.cycle;if(!c)return {o:99,d:0};const diff=S.day-(lastC(p)+c);if(diff<0)return {o:3,d:diff};if(diff==0)return {o:2,d:0};if(diff<14)return {o:1,d:diff};return {o:0,d:diff}}
function sortFn(a,b){if(!!a.hold!==!!b.hold)return a.hold?1:-1;const x=a.hold?holdStage(a):stage(a),y=b.hold?holdStage(b):stage(b);if(x.o!=y.o)return x.o-y.o;return x.o<=1?y.d-x.d:(x.d||0)-(y.d||0)}
function countN(){return todayList().length}

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2000)}
function go(v,dir){nav.push(v);render(dir||'fwd')}
function shelfSec(k){return k==='trim'||k==='nw'||k==='hold'}
function reopenSec(){const k=ui.backSec;if(!k||!(nav.length===1&&nav[0].v==='shelf'))return;ui.backSec=null;ui.sec=k;ui.secFocus=null;drawSec()}
function back(){if(nav.length>1)nav.pop();render('back');reopenSec()}
function tab(v){if(v=='verdict'){openVerdict();return}ui.backSec=null;nav=[{v}];render('fade')}

/* seed */
function mk(o){return Object.assign({id:S.seq++,name:'',phone:'',isNew:false,addedDay:S.day,grade:null,persona:null,hold:false,cycle:'auto',again:null,memo:[],rep:[],priv:false,contacts:[],ratedDay:S.day,hidden:false,kkul:[],pats:[]},o)}
function seed(){S=blank();const d=0;
 const add=o=>S.people.push(mk(o));
 add({name:'박철호 부장',phone:'010-****-1234',grade:5,persona:2,ratedDay:-60,contacts:[{day:-7,t:'전화'}],rep:['숫자에 강함','약속 칼같음'],memo:['여의도','골프'],pats:[-8,-2],pub:true});
 add({name:'김형준 대표',phone:'010-****-2231',grade:4,persona:5,ratedDay:-120,contacts:[{day:-51,t:'문자'}]});
 add({name:'이서연 과장',phone:'010-****-3412',grade:3,persona:0,ratedDay:-100,contacts:[{day:-93,t:'연락했어요'}],memo:['80s']});
 add({name:'윤지현 팀장',phone:'010-****-5520',grade:4,persona:1,cycle:7,ratedDay:-40,contacts:[{day:-9,t:'전화'}],pats:[-9,-3]});
 add({name:'최영수 상무',phone:'010-****-6604',grade:2,persona:3,ratedDay:-30,contacts:[{day:-10,t:'전화'}],rep:['말만 투뿔']});
 add({name:'정은주 차장',phone:'010-****-7781',grade:1,persona:6,ratedDay:-20,rep:['답장 냉동고','핑계 양념 범벅']});
 add({name:'최은정 이사',phone:'010-****-8890',grade:4,persona:5,ratedDay:-15,contacts:[{day:-5,t:'문자'}]});
 add({name:'서준호 대리',phone:'010-****-9012',grade:2,persona:4,ratedDay:-25,contacts:[{day:-20,t:'전화'}]});
 add({name:'한동욱 이사',phone:'010-****-1150',hold:true,ratedDay:-127});
 add({name:'김민준 과장',phone:'010-****-2267',hold:true,ratedDay:-3});
 add({name:'윤기석 대표',phone:'010-****-3378',isNew:true,addedDay:0,ratedDay:null});
 add({name:'강태현 차장',phone:'010-****-4489',isNew:true,addedDay:-3,ratedDay:null});
 /* v22 예시: 설치 후 새로 저장 6명 더(총 8명) */
 [['문지호 과장','6120',0],['배수아 대리','6231',-1],['홍재민 차장','6342',-2],['안소희 팀장','6453',-4],['류건우 부장','6564',-5],['임채원 대리','6675',-6]].forEach(x=>add({name:x[0],phone:'010-****-'+x[1],isNew:true,addedDay:x[2],ratedDay:null}));
 /* v22 예시: 설치 전부터 있던 연락처(새로 들어온 고기 아님, 진열대 검색으로 찾음) */
 [['송민호 상무','7011'],['장예린 과장','7122']].forEach(x=>add({name:x[0],phone:'010-****-'+x[1],isNew:false,addedDay:-400,ratedDay:null}));
 /* v30: 손질할 고기·판정 보류·상하기 직전 칸이 넘치도록 */
 add({name:'고명수 전무',phone:'010-****-8801',grade:5,persona:8,ratedDay:-40,contacts:[{day:-30,t:'전화'}]});
 add({name:'남기철 이사',phone:'010-****-8802',grade:3,persona:9,ratedDay:-200,contacts:[{day:-120,t:'문자'}]});
 add({name:'오나라 팀장',phone:'010-****-8803',hold:true,ratedDay:-10});
 add({name:'백승우 대리',phone:'010-****-8804',hold:true,ratedDay:-1});
 add({name:'오승민 대리',phone:'010-****-5591',grade:3,persona:0,ratedDay:-50,hidden:true});
 S.people.forEach(p=>{if(p.hold)p.cycle='auto';else if(p.cycle==='auto'&&p.grade!=null)p.cycle=DEFC[p.grade]});
 S.installDay=-30;S.firstWrite=true;morning();save()}
function morning(){const t=todayList(),sp=t.filter(p=>stage(p).k=='spoil').length;let s='오늘 손질할 고기 '+t.length+'개';if(sp)s+=' · 상하기 직전 '+sp+'개';const n=newOnes().length;if(n)s+=' · 새로 들어온 고기 '+n+'개';const h=holdList().length;if(h)s+=' · 판정 보류 '+h+'개';
 const re=visible().filter(p=>(rated(p)||p.hold)&&p.ratedDay!=null&&S.day-p.ratedDay>=90).length;if(re)s+=' · 다시 맛볼 고기 '+re+'개';
 S.notifs.unshift({day:S.day,kind:'아침 장보기',text:s,read:false});
 if(dateOf(S.day).getDay()==6){S.notifs.unshift({day:S.day,kind:'주간 조회',text:'이번 주 내가 평가한 사람들의 판정서가 4번 열렸어요.',read:false,test:true});S.notifs.unshift({day:S.day,kind:'쓰다듬기',text:'이번 주 당신을 쓰담쓰담 한 사람이 있어요.',read:false,test:true})}
 S.notifs=S.notifs.filter(n=>S.day-n.day<=30).slice(0,100);S.readBell=false}

/* render */
function render(dir){const v=nav[nav.length-1];if(v.v=='verdict'){$('#vlayer').innerHTML=verdict();return}const app=$('#app');let h='';
 const f={shelf,fridge,tags,verdict,person,write,notifs,settings,tagPeople,pubVerdict,addContact,salt:saltPage}[v.v];h=f(v);
 const tabs=['shelf','fridge','tags','verdict'];
 if(tabs.includes(v.v))h+=navBar(v.v);
 app.innerHTML=h;const sc=app.querySelector('.scr');if(sc&&dir&&dir!=='same'){sc.classList.add('enter');if(dir=='back')sc.classList.add('back');if(dir=='fade')sc.classList.add('fade')}
 if(dir&&dir!=='same')window.scrollTo(0,0);
 if(v.v=='shelf')fitStall();
 if(v.v=='fridge')fitFridge();
 if(v.v=='tags')requestAnimationFrame(tagFit);
 if(window.curlRest)curlRest();
 const n=countN();const ne=app.querySelector('#nnum');if(ne&&lastN!=null&&lastN!==n){ne.classList.add('bump')}lastN=n}
function fitStall(){if(!nav[nav.length-1]||nav[nav.length-1].v!='shelf')return;const w=$('.stallwrap'),app=$('#app');if(!w||!app)return;w.style.setProperty('--s',String(Math.min(1,app.clientWidth/376)))}
function fitFridge(){if(!nav[nav.length-1]||nav[nav.length-1].v!='fridge')return;const room=$('#flist .frz-room'),rest=$('#flist .fsv-rest');if(!room||!rest)return;const rb=room.getBoundingClientRect(),w=Math.round(rb.width);room.classList.toggle('cramped',rb.height<400);
 const svg=(h,a)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="4" height="8" fill="#44515D" opacity="${a}"/><rect x="${w-4}" width="4" height="8" fill="#44515D" opacity="${a}"/><rect x="4" y="2" width="${w-8}" height="2" fill="#FFFFFF" opacity="${a}"/><rect x="4" y="4" width="${w-8}" height="2" fill="#B7D8F0" opacity="${a}"/><rect x="4" y="6" width="${w-8}" height="2" fill="#44515D" opacity="${a}"/></svg>`;
 const uri=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
 const strow=$('.fstatus .fst');if(strow)strow.classList.toggle('fade',strow.scrollWidth>strow.clientWidth+1);
 const tier=$('#flist .frtier');
 if(tier){const th=Math.max(1,Math.round(tier.getBoundingClientRect().height));rest.style.backgroundImage=uri(svg(8,1))+','+uri(svg(th,.5));rest.style.backgroundSize=w+'px 8px,'+w+'px '+th+'px';rest.style.backgroundRepeat='';rest.style.backgroundPosition='';return}
 const k=Math.max(1,Math.round(rb.height/115)),t=rb.height/k,imgs=[],sizes=[],pos=[];
 for(let i=1;i<k;i++){imgs.push(uri(svg(8,1)));sizes.push(w+'px 8px');pos.push('center '+(i*t)+'px')}
 rest.style.minHeight='0';rest.style.backgroundImage=imgs.join(',');rest.style.backgroundSize=sizes.join(',');rest.style.backgroundRepeat='no-repeat';rest.style.backgroundPosition=pos.join(',')}
function navBar(c){const t=[['shelf','진열대','🥩'],['fridge','냉장고','🧊'],['tags','태그','🏷️'],['verdict','내 판정서','📋']];
 return `<nav class="tab">${t.map(x=>x[0]=='verdict'?`<button type="button" class="vt" data-a="tab" data-v="verdict" aria-label="내 판정서"></button>`:`<button type="button" data-a="tab" data-v="${x[0]}" class="${c==x[0]?'on':''}" aria-label="${x[1]}"><b data-ic="${x[0]}">${x[2]}</b><span>${x[1]}</span></button>`).join('')}</nav>`}
function info(k){return `<button class="info" data-a="info" data-k="${k}">i</button>`}
function saltChip(){const n=S.pts||0;return `<span class="saltchip" role="img" data-a="salt" aria-label="소금 ${n}"><span class="saltpill"><img src="art/salt.svg" alt="" aria-hidden="true"><span class="salt-n">${n}</span></span></span>`}
function saltTodayN(){const d=kstDay();return S.saltDay&&S.saltDay.d===d?Math.min(30,S.saltDay.n|0):0}
function saltCallLeft(){const d=kstDay();S.ptLog=S.ptLog||{};return todayList().filter(p=>S.ptLog[p.id]!==d)}
function saltFirstLeft(){S.firstEval=S.firstEval||{};return newOnes().concat(holdList()).filter(p=>!S.firstEval[p.id])}
const SALT_CHECK='<svg class="px" width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'+[[8,1],[9,1],[7,2],[8,2],[6,3],[7,3],[1,4],[5,4],[6,4],[0,5],[1,5],[4,5],[5,5],[1,6],[2,6],[3,6],[4,6],[2,7],[3,7]].map(p=>`<rect x="${p[0]}" y="${p[1]}" width="1" height="1" fill="#12843A"/>`).join('')+'</svg>';
function saltMission(title,sub,right,kind,go){const ico=kind==='done'?SALT_CHECK:'<img src="art/salt.svg" alt="" width="24" height="24">';const cls=kind==='open'?'mrow':'mrow '+kind;const rcls=kind==='later'?'right later':'right';return `<button type="button" class="${cls}" data-a="saltgo" data-k="${go}"><span class="ico">${ico}</span><span class="mid"><span class="t">${title}</span><span class="s">${sub}</span></span><span class="${rcls}">${right}<span class="chev" aria-hidden="true">›</span></span></button>`}
function saltPage(){const n=saltTodayN(),full=n>=30,held=S.pts||0;const cells=Array.from({length:30},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('');const msg=full?'<p class="today-msg">오늘 30개를 다 모았어요. 미션이 남아 있어도 오늘은 더 모이지 않아요. 전화와 평가는 할 수 있어요.</p>':'';const calls=saltCallLeft(),aging=calls.filter(p=>stage(p).k==='aging').length;const call=saltMission('전화걸기',`오늘 받을 수 있는 사람 ${calls.length}명 · 숙성 중 ${aging}명`,full?'내일 다시':'최대 +5',full?'later':'open','call');const left=saltFirstLeft();let first;if(!left.length&&Object.keys(S.firstEval||{}).length)first=saltMission('첫 평가','새로 들어온 고기·판정 보류를 다 평가했어요','완료','done','first');else if(!left.length)first=saltMission('첫 평가','지금은 대상 없음','','empty','first');else{const nw=left.filter(p=>!p.hold).length,hd=left.length-nw;const bits=[];if(nw)bits.push('새로 들어온 고기 '+nw+'명');if(hd)bits.push('판정 보류 '+hd+'명');first=saltMission('첫 평가',bits.join(' · '),full?'내일 다시':'+1',full?'later':'open','first')}const yeo=saltMission('여의도 인증','계정당 한 번','+100','open','yeo');return `<div class="scr saltpage"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1>소금</h1>${info('salt')}</div><section class="card hold" aria-label="보유"><p class="today-lab${full?' full':''}">오늘 ${n} / 30</p><div class="todaybar${full?' full':''}" role="img" aria-label="오늘 ${n} / 30">${cells}</div>${msg}<div class="bal"><img src="art/salt_jar.svg" alt="" width="32" height="30"><span class="n">${held}</span><span class="u">소금</span></div></section><h2>미션</h2><div class="missions">${call}${first}${yeo}</div><h2>구입</h2><div class="card buy">${LOCK}<p>지금은 이 앱에서 살 수 없어요</p></div></div>`}
function saltInfo(){const nw=s=>`<span class="nw">${s}</span>`;const items=[`${nw('전화걸기')}는 하루 한 번, ${nw('정해진 기간')} 안에는 소금 <b>5</b>개예요.<br>${nw('숙성 중')}이면 <b>3</b>개, ${nw('상하기 직전')}이면 <b>1</b>개예요.`,`${nw('첫 평가')}는 <b>1</b>개예요. ‘${nw('연락했어요')}’로는 모이지 않아요.`,`하루에 <b>30</b>개까지 모을 수 있어요.<br>${nw('여의도 인증')} <b>100</b>개는 따로예요.`,'모은 소금과 산 소금은 구분 없이 열람과 Pro에 써요.'];sheet(`<h3>소금은 이렇게 모여요</h3><ul class="saltinfo">${items.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn-r" data-a="sclose2">알겠어요</button>`)}

function shelf(){const nw=newOnes(),td=todayList(),hd=holdList(),fr=byStage('fresh'),ag=byStage('aging'),sp=byStage('spoil');const q=ui.q||'';
 const unread=S.notifs.some(x=>!x.read)&&!S.readBell;
 let h=`<div class="scr"><div class="hd"><h1 data-a="secret">진열대</h1>${info('shelf')}<span class="sp"></span><button class="ib" data-a="bell"><span class="bic">🔔</span>${unread?'<span class="dot"></span>':''}</button>${saltChip()}</div>
 <div class="search"><span class="sic">🔍</span><input id="q" type="search" placeholder="이름 / 태그 로 검색" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></div>`;
 if(q.trim()){const r=searchAll(q);
  h+=`<div class="card" style="margin-top:10px">${r.map(p=>`<div class="row tap" data-a="${searchAct(p)}" data-id="${p.id}">${stamp(p.grade)}<div class="grow"><div class="nm">${esc(p.name)}</div>${searchFlags(p)?`<div class="sflags">${searchFlags(p)}</div>`:''}<div class="meta">${p.phone}</div></div><span class="go">${rated(p)||p.hold?'›':'평가 쓰기 →'}</span></div>`).join('')}
  <div class="row tap" data-a="add"><div class="grow"><div class="nm">＋ 새 연락처로 추가</div><div class="meta">테스트용: 폰 연락처 대신 여기서 넣어요</div></div></div></div>`;
  return h+'</div>'}
 if(!nw.length&&!td.length&&!hd.length&&!fr.length&&!ag.length&&!sp.length)h+=`<div class="empty">오늘은 손질할 고기가 없어요.<br>이름이나 태그로 찾아 평가를 써 보세요.</div>`;
 /* sprite positions from build_base_c2.py / build_n1e.py (390 canvas, crop origin 8,136) */
 const SLOT={trim:{cx:[66,130,194,258],bottom:172,width:52},hold:{cx:[238,297],bottom:322,width:50},fresh:{cx:[82],bottom:466,width:50},aging:{cx:[186],bottom:466,width:50},spoil:{cx:[290],bottom:466,width:50}};
 const LAB={trim:{cx:187,cy:217},nw:{cx:108,cy:361},hold:{cx:266,cy:361},fresh:{cx:82,cy:505},aging:{cx:186,cy:505},spoil:{cx:290,cy:505}};
 const TW={trim:65,nw:94,hold:53,fresh:24,aging:41,spoil:65};
 const PAD={trim:4,nw:4,hold:4,fresh:2,aging:2,spoil:2};
 const ADV=[0,14,17,17,17,17,17,17,17,17,22,19,22,22,22,22,22,22,22,22,25,22,25,25,25];
 const BOX={trim:[0,96,376,150],nw:[0,255,188,125],hold:[188,255,188,125],fresh:[0,378,124,152],aging:[124,378,126,152],spoil:[250,378,126,152]};
 const art=(name,w,ht,style,alt,cls)=>`<img class="${cls||'px'}" src="art/${name}.png" srcset="art/${name}.png 1x, art/${name}@2x.png 2x, art/${name}@3x.png 3x" width="${w}" height="${ht}" alt="${alt||''}" draggable="false" style="${style}">`;
 const FA={hold:[29.5,52],p0:[29.5,52],p1:[31,52],p2:[29,52],p3:[29.5,52],p4:[30,52],p5:[29.5,52],p6:[29.5,52],p7:[29.5,52],p8:[29.5,52],p9:[29.5,53],p10:[29.5,52],p11:[29.5,52]};
 const face=(p,slot,i,box)=>{const id=p.hold||p.persona==null?'hold':'p'+p.persona;const a=FA[id];const left=Math.round(slot.cx[i]-box[0]-a[0]);const top=Math.round(slot.bottom-box[1]-a[1]);const src=cowSrc(p);const spoil=!p.hold&&rated(p)&&stage(p).k==='spoil';const fly=spoil?` data-fly="s" data-fly-phase="${((slot===SLOT.trim?i:3)*2800)}"`+(slot===SLOT.trim&&i===0?' data-fly-shift="1"':''):'';return `<img class="fc" src="${src}" alt="" draggable="false" style="left:${left}px;top:${top}px;width:60px;height:60px"${fly}>`};
 const sec=(k,title,list,n,inner)=>{const over=Math.max(0,list.length-n);const aria=over?`${title}, ${over}명 더 보기`:`${title}, ${list.length}명`;const m=LAB[k],box=BOX[k];
  const paper=TW[k]+PAD[k]*2;let left=m.cx-paper/2,chip='';
  if(over){const nch=Math.min(over,24);const wc=ADV[nch]+10;const gl=m.cx-Math.floor((paper+2+wc+2)/2);left=gl;const cL=gl+paper+3-box[0];const cT=m.cy-10-box[1];chip=`<span class="schip" style="left:${cL}px;top:${cT}px;width:${wc}px">+${nch}</span>`}
  const lab=`<span class="slabl" style="left:${left-box[0]}px;top:${m.cy-10-box[1]}px;width:${paper}px">${title}</span>`;
  return `<button type="button" class="sec" data-a="sec" data-k="${k}" aria-label="${esc(aria)}" style="left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px"><span class="pan">${inner}</span><span class="labg">${lab}${chip}</span></button>`};
 const packs=nw.slice(0,2).map((_,i)=>{const p=[{x:44,y:276},{x:112,y:276}][i];const b=BOX.nw;return art('pack',56,50,`left:${p.x-b[0]}px;top:${p.y-b[1]}px`,'새로 들어온 사람, 아직 판정 없음','pk px')}).join('');
 h+=`<div class="stallwrap"><div class="stall">${art('stall',376,530,'','','stallbg')}${art('sign',132,38,'','여의도 정육점','signboard px')}
 ${sec('trim','손질할 고기',td,4,td.slice(0,4).map((p,i)=>face(p,SLOT.trim,i,BOX.trim)).join(''))}
 ${sec('nw','새로 들어온 고기',nw,2,packs)}
 ${sec('hold','판정 보류',hd,2,hd.slice(0,2).map((p,i)=>face(p,SLOT.hold,i,BOX.hold)).join(''))}
 ${sec('fresh','신선',fr,1,fr.slice(0,1).map((p,i)=>face(p,SLOT.fresh,i,BOX.fresh)).join(''))}
 ${sec('aging','숙성 중',ag,1,ag.slice(0,1).map((p,i)=>face(p,SLOT.aging,i,BOX.aging)).join(''))}
 ${sec('spoil','상하기 직전',sp,1,sp.slice(0,1).map((p,i)=>face(p,SLOT.spoil,i,BOX.spoil)).join(''))}
 </div></div>`;
 return h+'</div>'}

function fridge(){const f=ui.ff||{st:[],gr:[],tg:[]};f.tg=[];/* v18: 냉장고 태그 필터 없앰(태그 탭이 따로 있음) */const sq=(ui.fs||'').trim().toLowerCase();let L=sq?searchAll(sq):searchPeople();
 if(f.st.length)L=L.filter(p=>!p.hold&&f.st.includes(stage(p).k));
 if(f.gr.length)L=L.filter(p=>f.gr.includes(p.hold?'hold':String(p.grade)));
 if(f.tg.length)L=L.filter(p=>f.tg.every(t=>p.memo.includes(t)||p.rep.includes(t)||(isBirthDecade(t)&&p.memo.some(m=>isFullBirth(m)&&decadeOfFull(m)===t))));
 L.sort(sortFn);const all=visible().filter(p=>rated(p)||p.hold).length;const none=!L.length||!all;
 const note=!all?`<div class="door-note"><div class="door-card"><i class="door-tape" aria-hidden="true"></i><p class="door-title">냉장고가 비어 있어요.</p><p class="door-body">진열대에서 연락처를 찾아 첫 평가를 써&nbsp;보세요.</p><button class="btn-red-sm" data-a="tab" data-v="shelf">진열대로 가기</button></div></div>`:(none?`<div class="door-note"><div class="door-card"><i class="door-tape" aria-hidden="true"></i><p class="door-title">맞는 사람이 없어요</p>${f.gr.length||f.st.length?'<button class="btn-o" data-a="fall">전체 보기</button>':''}</div></div>`:'');
 let h=`<div class="scr"><div class="hd"><h1>냉장고</h1><span class="sp"></span>${saltChip()}</div>
 <div class="search fsrch"><span class="sic">🔍</span><input id="fqs" type="search" placeholder="이름 / 태그 로 검색" value="${esc(ui.fs||'')}" autocomplete="off" enterkeyhint="search"></div>
 <div class="chips frow gst" style="margin:6px 0 8px"><button class="gsb gall ${f.gr.length||f.st.length?'':'on'}" data-a="fall" aria-pressed="${!(f.gr.length||f.st.length)}" aria-label="전체(등급·상태 선택 해제)">전체</button>${[5,4,3,2,1].map(g=>[String(g),GR[g][0],'g'+g]).concat([['hold','보류','ghd']]).map(x=>`<button class="gsb ${x[2]} ${f.gr.includes(x[0])?'on':''}" data-a="fq" data-k="gr" data-x="${x[0]}" aria-pressed="${f.gr.includes(x[0])}" aria-label="${x[0]=='hold'?'판정 보류':x[1]+' 등급'}">${esc(x[1])}</button>`).join('')}</div>
 <div class="fstatus"><div class="chips frow fst">${[['fresh','신선'],['today','오늘 손질'],['aging','숙성 중'],['spoil','상하기 직전']].map(x=>`<button class="chip sm ${f.st.includes(x[0])?'on':''}" data-a="fq" data-k="st" data-x="${x[0]}">${esc(x[1])}</button>`).join('')}</div><span class="sortlbl"${none?' hidden':''}>연락 임박순</span></div>`;
 const cell=p=>{const s=p.hold?{k:'none',t:'판정 보류'}:stage(p);const mt=sq?personTags(p).filter(t=>t.toLowerCase().includes(sq)):[];const org=!p.hold&&p.persona!=null&&organic(p);const bare=!rated(p)&&!p.hold;
  const lab=p.hold?'':cycLabel(p);const meta=p.hold?(mt.length?mt.map(esc).join(' · '):''):`${lab?lab+' 주기':''}${mt.length?(lab?' · ':'')+mt.map(esc).join(' · '):''}`;
  const fly=!bare&&!p.hold&&stage(p).k==='spoil'?' data-fly="f"':'';return `<div class="row tap frrow" data-a="${searchAct(p)}" data-id="${p.id}"><div class="tav"${fly}><img class="" src="${cowSrc(p)}" alt="">${bare||p.grade==null?'':stamp(p.grade)}</div><div class="grow"><div class="nm"><span class="nmt">${esc(p.name)}</span>${org?'<span class="org">유기농</span>':''}</div>${meta?`<div class="meta">${meta}</div>`:''}</div><div class="frchips">${bare?'':`<span class="pill st-${s.k}">${s.t}</span>`}${searchFlags(p)}</div></div>`};
 let tiers='';
 if(!none)for(let i=0;i<L.length;i+=2)tiers+=`<div class="frtier${L[i+1]?'':' solo'}">${cell(L[i])}${L[i+1]?cell(L[i+1]):'<div class="frpad"></div>'}</div>`;
 const decal=(n,c)=>`<img class="frz-${c}" alt="" aria-hidden="true" draggable="false" src="art/${n}.png" srcset="art/${n}.png 1x, art/${n}@2x.png 2x">`;
 return h+`<div id="flist"><div class="card frz">${decal('arc','arc')}${decal('spark','spark')}<div class="frz-room">${tiers}<div class="fsv-fill" aria-hidden="true"><div class="fsv-rest"></div></div>${decal('frost','frost')}${note}</div><i class="frz-shade" aria-hidden="true"></i><i class="frz-foot" aria-hidden="true"></i><i class="frz-foot r" aria-hidden="true"></i></div></div></div>`}

function allMemo(){const m={};GROUPS.forEach(g=>m[g[0]]=[...(g[0]=='생년'?[]:g[2])]);Object.entries(S.customTags).forEach(([g,a])=>a.forEach(t=>{if(!m[g].includes(t))m[g].push(t)}));S.people.forEach(p=>p.memo.forEach(t=>{const g=groupOf(t);if(g&&!m[g].includes(t))m[g].push(t)}));return m}
function groupOf(t){if(S.tagMove&&S.tagMove[t])return S.tagMove[t];if(isFullBirth(t)||isBirthDecade(t)||isBirthYear(t))return '생년';for(const g of GROUPS)if(g[2].includes(t))return g[0];for(const [g,a] of Object.entries(S.customTags||{}))if(a.includes(t))return g;return null}
function toggleBirth(arr,t){const wipe=()=>{for(let k=arr.length-1;k>=0;k--)if(isBirthDecade(arr[k])||isBirthYear(arr[k]))arr.splice(k,1)};if(isBirthDecade(t)){const on=arr.includes(t);wipe();if(!on)arr.push(t);return}if(!isBirthYear(t))return;const i=arr.indexOf(t);if(i>=0){arr.splice(i,1);return}for(let k=arr.length-1;k>=0;k--)if(isBirthYear(arr[k]))arr.splice(k,1);const dec=decadeOfYear(t);if(!arr.includes(dec))arr.push(dec);arr.push(t)}
function usedYears(dec){const ys=yearsOfDecade(dec),set=new Set();S.people.forEach(p=>(p.memo||[]).forEach(t=>{if(ys.includes(t))set.add(t)}));return ys.filter(y=>set.has(y))}
const TCOLORS=['#834AF4','#75C895','#88CBF0','#89D16F','#F4A259','#3F89F6','#7F7CF6','#EE8FC0','#2AAFB3','#A8937F'];
const MEMO_COLORS=TCOLORS.filter(c=>c.toUpperCase()!=='#7F7CF6');
function tagInit(){S.tagRecent=S.tagRecent||[];S.tagGroups=S.tagGroups||[];S.tagMove=S.tagMove||{};S.tagGone=S.tagGone||[];S.tagKept=S.tagKept||[];S.groupGone=S.groupGone||[];S.groupName=S.groupName||{};S.groupColor=S.groupColor||{};S.customTags=S.customTags||{};ui.tagSel=ui.tagSel||[];
 const base=new Set();GROUPS.forEach(g=>(g[2]||[]).forEach(t=>base.add(t)));let dirty=false;
 Object.keys(S.customTags).forEach(g=>{const next=(S.customTags[g]||[]).filter(t=>{if(!base.has(t)||tagUsed(t)||S.tagKept.includes(t))return true;dirty=true;return false});if(next.length!==(S.customTags[g]||[]).length)S.customTags[g]=next});
 if(dirty)save()}
function tagUsed(t){return S.people.some(p=>(p.memo||[]).includes(t)||(p.rep||[]).includes(t))}
function tagMine(t){const g=groupOf(t);return !!(g&&(S.customTags[g]||[]).includes(t))||tagUsed(t)}
function tagMatch(sel){sel=sel||ui.tagSel||[];if(!sel.length)return [];return S.people.filter(p=>sel.every(t=>(p.memo||[]).includes(t)||(p.rep||[]).includes(t)))}
function memoGroupList(){tagInit();const out=GROUPS.filter(g=>!S.groupGone.includes(g[0])).map(g=>({key:g[0],name:S.groupName[g[0]]||g[0],color:S.groupColor[g[0]]||g[1],base:g[2]}));
 S.tagGroups.forEach(g=>out.push({key:g.name,name:g.name,color:g.color,base:[],custom:1}));return out}
function defaultMemoGroup(){const list=memoGroupList();const home=list.find(g=>g.key==='사는 곳');if(home)return home.key;const other=list.find(g=>g.key!=='생년');if(other)return other.key;return (list[0]||{}).key||''}
function tagsIn(g){const gone=new Set(S.tagGone),set=[],push=t=>{if(!t||gone.has(t)||set.includes(t)||groupOf(t)!==g.key)return;set.push(t)};
 (g.base||[]).forEach(push);(S.customTags[g.key]||[]).forEach(push);Object.entries(S.tagMove).forEach(([t,k])=>{if(k===g.key)push(t)});S.people.forEach(p=>(p.memo||[]).forEach(push));return set}
function isRepTag(t){return REP_POS.includes(t)||REP_NEG.includes(t)}
function tagHit(t,q){return !q||t.toLowerCase().includes(q)}
function pill(t,kind){const on=(ui.tagSel||[]).includes(t);const rep=kind==='rep'||isRepTag(t);const neg=REP_NEG.includes(t);const g=groupOf(t);const col=(memoGroupList().find(x=>x.key===g)||{}).color||'#E6E6E6';
 const lock=ui.tagEdit&&rep;
 const cls=['tpill',on?'on':'',rep?'rep':'',neg?'neg':'',lock?'lock':'',ui.tagFlash===t?'flash':''].filter(Boolean).join(' ');
 return `<button type="button" class="${cls}" style="--gc:${col};--a3:${a3(col)}" data-a="tsel" data-t="${esc(t)}" data-k="${rep?'rep':'memo'}" aria-pressed="${on}" ${lock?'disabled':''}>${esc(t)}</button>`}
function onTagPage(){const v=nav[nav.length-1];return !!(v&&v.v==='tags')}
function shownInGroup(g){const grp=memoGroupList().find(x=>x.key===g);if(!grp)return [];return grp.key==='생년'?presentDecades().filter(tagMine):tagsIn(grp).filter(tagMine)}
function flashTag(t){const el=[...document.querySelectorAll('.tagpage .tbox-memo .tpill')].find(b=>b.dataset.t===t);if(!el)return;el.classList.add('flash');el.scrollIntoView({block:'nearest',inline:'nearest'})}
function commitTagMadd(inp,cancel){if(!inp||inp._done)return;inp._done=1;const g=inp.dataset.g;ui.memoAdd=null;ui.memoAddFresh=null;const v=cancel?'':(inp.value||'').trim().slice(0,20);if(!v||!g||g==='생년'){render('same');return}if(shownInGroup(g).includes(v)){ui.tagFlash=v;render('same');flashTag(v);clearTimeout(ui._flashT);ui._flashT=setTimeout(()=>{ui.tagFlash=null},700);return}if(isRepTag(v)){render('same');toast('평판 태그 이름은 메모 태그로 쓸 수 없어요');return}const home=groupOf(v);if(home&&home!==g){const nm=(memoGroupList().find(x=>x.key===home)||{}).name||home;render('same');toast("이미 '"+nm+"'에 있는 태그예요");return}S.tagGone=S.tagGone.filter(x=>x!==v);S.tagKept=S.tagKept||[];if(!S.tagKept.includes(v))S.tagKept.push(v);S.customTags[g]=S.customTags[g]||[];if(!S.customTags[g].includes(v))S.customTags[g].push(v);save();render('same')}
function commitTagGadd(inp,cancel){if(!inp||inp._done)return;const name=cancel?'':(inp.value||'').trim().slice(0,10);if(!name){inp._done=1;ui.gadd=null;render('same');return}if(memoGroupList().some(g=>g.name===name||g.key===name)){toast('이미 있는 그룹이에요');return}inp._done=1;ui.gadd=null;const color=nextMemoColor();S.tagGroups.push({name,color});S.customTags[name]=[];save();render('same')}
function tags(){tagInit();const sel=ui.tagSel;const n=tagMatch(sel).length;const edit=!!ui.tagEdit;const showEdit=!sel.length;
 const chips=sel.map(t=>`<button type="button" class="tschip" data-a="tsel" data-t="${esc(t)}" aria-label="${esc(t)} 빼기">${esc(t)} <span aria-hidden="true">×</span></button>`).join('');
 const recent=S.tagRecent.filter(t=>!S.tagGone.includes(t)&&(isRepTag(t)||tagMine(t)));
 const editBtn=showEdit?`<button type="button" class="teditlink" data-a="${edit?'teditdone':'tedit'}">${edit?'편집 끝내기':'전체 편집'}</button>`:'';
 let h=`<div class="scr tagpage${sel.length?' hasbar':''}${showEdit?' has-tedit':''}"><div class="hd"><h1>태그</h1>${info('tags')}<span class="sp"></span>${saltChip()}</div>${editBtn}<p class="thlead">여러 개 고르면 모두 붙은 사람만 찾아요</p>
 <div class="tbox tbox-recent tbox-first"><div class="trecent"><b>최근 검색 태그</b><button type="button" class="tclearh" data-a="treclear" ${recent.length?'':'disabled'}>최근 기록 삭제</button></div>
 ${recent.length?`<div class="chips tpills">${recent.map(t=>pill(t)).join('')}</div>`:'<p class="thint">아직 검색한 태그가 없어요</p>'}</div><img class="taghang" src="art/tag_trays.svg" alt="" aria-hidden="true">`;
 h+=`<div class="tbox tbox-memo"><div class="tsec"><b>메모 태그</b><span class="phsub"> · 나만 봐요</span></div>`;
 if(edit)h+=`<p class="thint">메모 태그를 누르면 이름을 바꾸거나 지울 수 있어요. ⋯를 누르면 그룹을 바꿀 수 있어요.</p>`;
 memoGroupList().forEach(g=>{let ts=g.key==='생년'?presentDecades().filter(tagMine):tagsIn(g).filter(tagMine);const more=edit?`<button type="button" class="t7more" data-a="tmore" data-g="${esc(g.key)}" aria-label="그룹 메뉴">⋯</button>`:'';
  const chipsHtml=ts.map(t=>pill(t,'memo'));
  const bare=edit&&!ts.length;
  let pills;
  if(edit&&ts.length){const last=chipsHtml.pop();pills=chipsHtml.join('')+`<span class="t7morewrap">${last}${more}</span>`}
  else if(!edit){const add=g.key==='생년'?(missingDecades().length?`<button type="button" class="tadd" data-a="baddopen">+ 추가</button>`:''):(ui.memoAdd===g.key?enterWrap(`<input class="madd" data-g="${esc(g.key)}" maxlength="20" enterkeyhint="done" autocomplete="off">`,'maddenter','maddwrap'):`<button type="button" class="tadd" data-a="memoadd" data-g="${esc(g.key)}">+ 추가</button>`);pills=chipsHtml.join('')+add;}
  else pills='';
  let yrs='';
  if(g.key==='생년'&&!edit){const ys=[];(ui.tagSel||[]).filter(isBirthDecade).forEach(d=>usedYears(d).forEach(y=>{if(!ys.includes(y))ys.push(y)}));if(ys.length)yrs=`<div class="chips tpills">${ys.map(y=>pill(y,'memo')).join('')}</div>`}
  const row=yrs?`<div class="tby">${pills?`<div class="chips tpills">${pills}</div>`:''}${yrs}</div>`:(pills?`<div class="chips tpills">${pills}</div>`:'');
  h+=`<section class="tcard${bare?' is-empty':''}" style="--gc:${g.color};--a3:${a3(g.color)}"><div class="tgh" data-g="${esc(g.key)}"><span class="gdot" aria-hidden="true"></span><h2>${esc(g.name)}</h2>${bare?more:''}</div>${row}</section>`});
 if(!edit)h+=ui.gadd?enterWrap(`<input class="gadd" maxlength="10" enterkeyhint="done" autocomplete="off" placeholder="새 그룹명을 입력하세요" style="--gadd:${nextMemoColor()}">`,'gaddenter','gaddwrap'):`<button type="button" class="gaddrow" data-a="gaddopen">+ 그룹 추가</button>`;
 const reps=[...REP_POS,...REP_NEG];
 h+=`</div><div class="tbox tbox-rep"><div class="tsec"><b>평판 태그</b><span class="phsub"> · 익명으로 모여요</span></div>${edit?'<p class="thint">정해진 목록이라 검색만 돼요</p>':''}<div class="chips tpills">${reps.map(t=>pill(t,'rep')).join('')}</div></div>`;
 let dock='';
 if(edit&&!sel.length)dock+=`<button type="button" class="btn-r teditend" data-a="teditdone">편집 끝내기</button>`;
 if(sel.length)dock+=`<div class="t7shade" aria-hidden="true"></div><div class="tagbar"><span class="tn">고른 태그를 모두 가진 사람 ${n}명</span><div class="tbchips" id="tbchips">${chips}</div><button type="button" class="btn-r" data-a="tsearch" ${n?'':'disabled'}>검색</button></div>`;
 return h+'</div>'+dock}
function drawTagSheet(){tagInit();const sel=ui.tagSel.slice();const L=tagMatch(sel);const x='<button type="button" class="secx" data-a="sclose2" aria-label="닫기"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
 const chips=`<div class="tpicks">${sel.map(t=>`<button type="button" class="tschip" data-a="tx" data-t="${esc(t)}" aria-label="${esc(t)} 빼기">${esc(t)} <span aria-hidden="true">×</span></button>`).join('')}</div>`;
 let body;
 if(!L.length)body=`<div class="tempty"><p>고른 태그를 모두 가진 사람이 없어요</p><p class="sub">위 칩의 ×를 눌러 태그를 하나씩 빼 보세요.</p><button type="button" class="tzero" data-a="tclear">고른 태그 모두 빼기</button></div>`;
 else body=L.map(p=>{const org=!p.hold&&p.persona!=null&&organic(p);const src=p.hold||p.persona==null?'emoji/hold.svg':(org?'emoji/o'+p.persona+'.svg':'emoji/p'+p.persona+'.svg');const flags=searchFlags(p);
  return `<div class="sline"><button type="button" class="who" data-a="${searchAct(p)}" data-id="${p.id}"><span class="tav"><img src="${src}" alt="">${p.grade==null?'':stamp(p.grade)}</span><span class="grow"><span class="nm"><span class="nmt">${esc(p.name)}</span>${flags?`<span class="sflags">${flags}</span>`:''}</span></span></button><button type="button" class="rb" data-a="tcall" data-t="전화" data-id="${p.id}">전화걸기</button></div>`}).join('');
 sheet(`<div class="sechead"><div class="sectitle"><h3 id="sec-title">고른 태그를 모두 가진 사람 ${L.length}명</h3>${x}</div>${chips}</div><div class="seclist">${body}</div>`);
 const sh=$('#sheet-root .sheet');if(sh){sh.classList.add('secsheet','tagres');sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','sec-title');sh.tabIndex=-1}bindSwipe();
 if(sh&&!sh.contains(document.activeElement)){const b=sh.querySelector('.secx');if(b)b.focus({focusVisible:false})}}
function tagFit(){const sc=$('#tbchips');if(!sc||!ui.tagScroll)return;sc.scrollLeft=sc.scrollWidth;ui.tagScroll=0}
function tagRemember(){tagInit();ui.tagSel.forEach(t=>{S.tagRecent=S.tagRecent.filter(x=>x!==t);S.tagRecent.unshift(t)});S.tagRecent=S.tagRecent.filter(t=>!S.tagGone.includes(t)).slice(0,12);save()}
function dropTag(t){S.people.forEach(p=>{p.memo=(p.memo||[]).filter(x=>x!==t)});Object.keys(S.customTags).forEach(g=>{S.customTags[g]=(S.customTags[g]||[]).filter(x=>x!==t)});
 delete S.tagMove[t];if(S.tagKept)S.tagKept=S.tagKept.filter(x=>x!==t);if(!S.tagGone.includes(t))S.tagGone.push(t);S.tagRecent=S.tagRecent.filter(x=>x!==t);ui.tagSel=ui.tagSel.filter(x=>x!==t)}
function memoNames(){const s=[];memoGroupList().forEach(g=>tagsIn(g).forEach(t=>{if(!s.includes(t))s.push(t)}));return s}
function renameTag(old,neu){const g=groupOf(old);S.people.forEach(p=>{p.memo=(p.memo||[]).map(t=>t===old?neu:t);p.memo=[...new Set(p.memo)]});
 Object.keys(S.customTags).forEach(k=>{S.customTags[k]=(S.customTags[k]||[]).map(t=>t===old?neu:t)});if(S.tagMove[old]){S.tagMove[neu]=S.tagMove[old];delete S.tagMove[old]}
 if(g){S.customTags[g]=S.customTags[g]||[];if(!S.customTags[g].includes(neu))S.customTags[g].push(neu)}if(S.tagKept&&S.tagKept.includes(old)){S.tagKept=S.tagKept.filter(t=>t!==old);if(!S.tagKept.includes(neu))S.tagKept.push(neu)}if(!S.tagGone.includes(old))S.tagGone.push(old);S.tagGone=S.tagGone.filter(t=>t!==neu);
 S.tagRecent=S.tagRecent.map(t=>t===old?neu:t);ui.tagSel=ui.tagSel.map(t=>t===old?neu:t)}
function mergeTag(a,b){if(!a||!b||a===b||isRepTag(a)||isRepTag(b))return;S.people.forEach(p=>{if((p.memo||[]).includes(a)){p.memo=p.memo.filter(t=>t!==a);if(!p.memo.includes(b))p.memo.push(b)}});dropTag(a)}
function birthTag(t){return groupOf(t)==='생년'}
const ENTERSVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 6v7H6"/><path d="M10 9l-4 4 4 4"/></svg>';
function enterBtn(a){return `<button type="button" class="enterbtn" data-a="${a}"><span class="enterdot">${ENTERSVG}</span></button>`}
function enterWrap(html,a,cls){return `<span class="enterwrap${cls?' '+cls:''}">${html}${enterBtn(a)}</span>`}
function syncEnter(){document.querySelectorAll('.enterwrap').forEach(w=>{const inp=w.querySelector('input');const b=w.querySelector('.enterbtn');if(inp&&b)b.classList.toggle('on',!!(inp.value||'').trim())});const ed=document.querySelector('#sheet-root [data-a="edsave"]');if(ed)ed.disabled=!!document.querySelector('#sheet-root .madd,#sheet-root .gadd');const ws=document.querySelector('[data-a="wsave"]');if(ws){const w=ui.w,ok=!!(w&&(w.hold||(w.grade!=null&&w.persona!=null)));ws.disabled=!ok||!!document.querySelector('.madd,.gadd')}}
function tagEditMenu(t){if(isBirthYear(t))return;if(isBirthDecade(t)){birthDeleteConfirm(t);return}sheet(`<h3>${esc(t)}</h3><button type="button" class="srow" data-a="trenamet" data-t="${esc(t)}">이름 바꾸기</button><button type="button" class="srow" data-a="tdel" data-t="${esc(t)}">지우기</button>`)}
function tagHoldMenu(t){if(!t||isRepTag(t)||isBirthYear(t))return;if(isBirthDecade(t)){birthDeleteConfirm(t);return}sheet(`<h3>${esc(t)}</h3><button type="button" class="srow" data-a="trenamet" data-t="${esc(t)}">이름 바꾸기</button><button type="button" class="srow" data-a="tmerge" data-t="${esc(t)}">다른 태그와 합치기</button><button type="button" class="srow" data-a="tmove" data-t="${esc(t)}">다른 그룹으로 옮기기</button><button type="button" class="srow" data-a="tdel" data-t="${esc(t)}">지우기</button>`)}
function groupHold(key){const g=memoGroupList().find(x=>x.key===key);if(!g)return;const birth=key==='생년';sheet(`<h3 style="--gc:${g.color}"><span class="t7sdot" aria-hidden="true"></span>${esc(g.name)}</h3>${birth?'':`<button type="button" class="srow" data-a="trenameg" data-g="${esc(key)}">이름 바꾸기</button>`}<button type="button" class="srow" data-a="trecolor" data-g="${esc(key)}" style="--gc:${g.color}">그룹 색 변경<span class="gsw" aria-hidden="true"></span></button>${birth?'':`<button type="button" class="srow" data-a="tdelg" data-g="${esc(key)}">지우기</button>`}`)}
function openGroupColor(key){ui.recolorG=key;ui.tagColor=(memoGroupList().find(g=>g.key===key)||{}).color||TCOLORS[0];secSheetWrap(`<div class="sechead"><div class="sectitle"><h3>그룹 색 변경</h3>${SECX}</div></div><div class="tform"><div class="sbody"><div class="tcolors">${TCOLORS.map(c=>`<button type="button" class="tcol ${c===ui.tagColor?'on':''}" style="background:${c}" data-a="tcol" data-c="${c}" aria-label="${c}"></button>`).join('')}</div></div><button type="button" class="btn-r" data-a="trecolorsave">저장</button></div>`)}
function tagRenameGroup(key){ui.renameG=key;const nm=(memoGroupList().find(g=>g.key===key)||{}).name||key;secSheetWrap(`<div class="sechead"><div class="sectitle"><h3>이름 바꾸기</h3>${SECX}</div></div><div class="tform"><div class="sbody"><label class="inp">그룹 이름${enterWrap(`<input id="tname" maxlength="20" value="${esc(nm)}">`,'nameenter')}</label><div class="small" id="tcnt">${nm.length}/20</div></div><button type="button" class="btn-r" data-a="trenamegok">저장</button></div>`);syncEnter()}
function secSheetWrap(inner){sheet(inner);const sh=$('#sheet-root .sheet');if(sh){sh.classList.add('secsheet');sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.tabIndex=-1}const b=$('#sheet-root .secx');if(b)b.focus({focusVisible:false})}
const SECX='<button type="button" class="secx" data-a="sclose2" aria-label="닫기"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
function tagPeople(v){const L=visible().filter(p=>p.memo.includes(v.t)||p.rep.includes(v.t));const isRep=REP_POS.includes(v.t)||REP_NEG.includes(v.t);
 return `<div class="scr"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1 style="font-size:1.1765rem">${esc(v.t)}</h1></div>${isRep?`<div class="small">내 연락처 ${L.length}명</div>`:''}<div class="card" style="margin-top:10px">${L.map(p=>`<div class="row tap" data-a="open" data-id="${p.id}">${stamp(p.grade)}<div class="grow"><div class="nm">${emo(p)} ${esc(p.name)}</div></div></div>`).join('')||'<div class="empty">아직 없어요</div>'}</div></div>`}

/* 판정서 (테스트용 예시) */
function fakeRaters(n){const out=[];const g=[5,4,4,5,3,4,5,4,2,4];const pe=[2,2,5,1,2,0,2,5,2,3];const reps=[['숫자에 강함','답장 냉동고'],['숫자에 강함'],['약속 칼같음','답장 냉동고'],['숫자에 강함','인맥왕'],['답장 냉동고','뒷심 부족'],['약속 칼같음'],['인맥왕','뒷심 부족'],['약속 칼같음'],[],['디테일 장인']];
 for(let i=0;i<n;i++)out.push({g:g[i%10],p:pe[i%10],r:reps[i%10]});return out}
function mode(a){const c={};a.forEach(x=>c[x]=(c[x]||0)+1);return +Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]}
function verdictBody(n,pub){const R=fakeRaters(n);const g=mode(R.map(r=>r.g)),pe=mode(R.map(r=>r.p));const c={};R.forEach(r=>new Set(r.r).forEach(t=>c[t]=(c[t]||0)+1));
 let tg=Object.keys(c).filter(t=>c[t]>=3);if(pub)tg=tg.filter(t=>!REP_NEG.includes(t));
 const sat=S.day-((dateOf(S.day).getDay()+1)%7);
 return `<div class="vcard"><div class="testbar">테스트용 예시</div><div class="small">${mdw(sat)} 기준 · 5명 이상의 익명 평가 종합</div><div style="margin:14px 0 6px">${stamp(g,true)}</div><div style="font-weight:800;font-size:1.1765rem">${GR[g][0]} ${GR[g][1]}</div>
 <div style="margin-top:16px"><img class="em-big" src="emoji/p${pe}.svg"></div><div style="margin-top:6px">사람들이 꼽은 대표 성격 · <b>${PERS[pe]} 타입</b></div>
 <div class="chips" style="justify-content:center;margin-top:14px">${tg.map(t=>`<span class="chip sm ${REP_NEG.includes(t)?'neg':''}">${esc(t)}</span>`).join('')}</div>
 <div class="small" style="margin-top:12px">결과는 매주 토요일 오전 9시에 갱신됩니다.</div></div>`}
function cornerMark(){let r='';for(let y=0;y<36;y++)for(let x=0;x<36;x++){if(x<2||y<2||(x>=5&&x<7&&y>=5)||(y>=5&&y<7&&x>=5))r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" shape-rendering="crispEdges"><g fill="#5A3520">${r}</g></svg>`)}
function meanderURI(w,h){const M=['####################','#........#.........#','#.######.#.#######.#','#.#....#.#.#.....#.#','#.#.##.#.#.#.###.#.#','#.#.#..#.#.#.#.#.#.#','#.#.#..###.#.#.#.#.#','#.#.#......#.#.#.#.#','#.#.########.#.#.###','####################'];
 const rot=(mat,dir)=>{const H=mat.length,W=mat[0].length,o=Array.from({length:W},()=>Array(H).fill('.'));mat.forEach((row,y)=>[...row].forEach((ch,x)=>{if(dir<0)o[W-1-x][y]=ch;else o[x][H-1-y]=ch}));return o.map(r=>r.join(''))};
 const c=document.createElement('canvas');c.width=w;c.height=h;const px=c.getContext('2d');px.fillStyle='#5A3520';
 const blit=(mat,x0,y0,maxw,maxh)=>{for(let y=0;y<mat.length;y++){if(maxh!=null&&y>=maxh)break;for(let x=0;x<mat[y].length;x++){if(maxw!=null&&x>=maxw)break;if(mat[y][x]==='#'&&x0+x>=0&&y0+y>=0&&x0+x<w&&y0+y<h)px.fillRect(x0+x,y0+y,1,1)}}};
 const inset=12,th=10,tw=20,hlen=w-2*inset-2*th,vlen=h-2*inset-2*th;
 const stampH=(tile,x0,y0,len)=>{for(let x=0;x<len;x+=tw)blit(tile,x0+x,y0,len-x,null)};
 const stampV=(tile,x0,y0,len)=>{for(let y=0;y<len;y+=tile.length)blit(tile,x0,y0+y,null,len-y)};
 stampH(M,inset+th,inset,hlen);stampH(M,inset+th,h-inset-th,hlen);stampV(rot(M,-1),inset,inset+th,vlen);stampV(rot(M,1),w-inset-th,inset+th,vlen);
 const tl=M.map(r=>r.slice(0,th)),tr=tl.map(r=>[...r].reverse().join('')),bl=tl.slice().reverse(),br=bl.map(r=>[...r].reverse().join(''));
 blit(tl,inset,inset);blit(tr,w-inset-th,inset);blit(bl,inset,h-inset-th);blit(br,w-inset-th,h-inset-th);return c.toDataURL()}
function fitCert(){const cert=document.querySelector('#vlayer .cert.n128');if(!cert)return;cert.style.paddingBottom='';
 const w=Math.round(cert.clientWidth),baseH=Math.round(cert.clientHeight);if(w<40||baseH<40)return;
 const inset=12,th=10,tw=20,vlen=baseH-2*inset-2*th,rem=((vlen%tw)+tw)%tw,pad=rem===0?0:tw-rem;
 const basePad=parseFloat(getComputedStyle(cert).paddingBottom)||0;
 if(pad)cert.style.paddingBottom=(basePad+pad)+'px';
 const frame=cert.querySelector('.n128-frame');if(frame)frame.src=meanderURI(w,Math.round(cert.clientHeight));
 const issuer=cert.querySelector('.n128-issuer'),seal=cert.querySelector('.n128-seal'),wrap=cert.querySelector('.n128-issuer-wrap');
 if(!issuer||!seal||!wrap||!issuer.firstChild)return;const text=issuer.firstChild,str=text.textContent||'',last=str.length-1;if(last<0)return;
 const range=document.createRange();range.setStart(text,last);range.setEnd(text,last+1);const gr=range.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
 const ls=parseFloat(getComputedStyle(issuer).letterSpacing)||0,inkW=Math.max(1,gr.width-ls),inkRight=gr.right-ls;
 seal.style.left=(inkRight-inkW*0.4-wr.left)+'px';seal.style.right='auto'}
function verdictCert(n){const R=fakeRaters(n);const g=mode(R.map(r=>r.g)),pe=mode(R.map(r=>r.p));const c={};R.forEach(r=>new Set(r.r).forEach(t=>c[t]=(c[t]||0)+1));
 const tg=Object.keys(c).filter(t=>c[t]>=3);const sat=S.day-((dateOf(S.day).getDay()+1)%7);const mark=cornerMark();
 const div=`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="8" viewBox="0 0 48 8" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="3" width="16" height="2" fill="#5A3520"/><rect x="28" y="3" width="16" height="2" fill="#5A3520"/><rect x="22" y="2" width="4" height="4" fill="#5A3520"/><rect x="23" y="1" width="2" height="6" fill="#5A3520"/></svg>`;
 return `<div class="cert n128"><img class="n128-frame" alt="" aria-hidden="true"><img class="n128-flourish tl" src="${mark}" alt="" aria-hidden="true"><img class="n128-flourish tr" src="${mark}" alt="" aria-hidden="true"><div class="n128-topspace" aria-hidden="true"></div><div class="n128-docno">제 2026-1024 호</div><h2 class="n128-title">여의도 등급판정서</h2><div class="n128-div" aria-hidden="true">${div}</div><div class="when">${mdw(sat)} 기준 · 5명 이상의 익명 평가 종합</div><p class="n128-body">위 사람의 등급을 아래와 같이 판정합니다.</p><div class="hero"><img src="emoji/p${pe}.svg" alt=""><div class="vstamp">${stamp(g)}</div></div><div class="grade">${GR[g][0]} ${GR[g][1]}</div><div class="pers">사람들이 꼽은 대표 성격 · <b>${PERS[pe]} 타입</b></div><div class="chips">${tg.map(t=>`<span class="chip sm ${REP_NEG.includes(t)?'neg':''}">${esc(t)}</span>`).join('')}</div><div class="upd">결과는 매주 토요일 오전 9시에 갱신됩니다.</div><div class="n128-issue"><div class="n128-date">2026년 10월 24일</div><div class="n128-issuer-wrap"><span class="n128-issuer">여의도 정육점장</span><div class="n128-seal" aria-hidden="true"><img src="art/stamp_square.svg" alt=""></div></div></div></div>`}
function verdict(){const head=`<div class="vd"><div class="vtop"><button type="button" class="vback" data-a="vback" aria-label="뒤로가기">${BACK}</button><h1>내 판정서</h1>${info('verdict')}</div>`;
 const bar=`<div class="testbar">테스트용 예시 · 휴대폰 번호 인증은 건너뛰어요</div>`;
 if(!S.accepted)return head+bar+`<h2 style="margin-top:20px">내 판정서 받기</h2><p class="note" style="font-size:0.8824rem;color:var(--ink)">평가가 5명 이상 모이면 익명 종합 결과만 볼 수 있어요. 누가 평가했는지는 알 수 없어요.</p>${S.reopen?'<p class="note">평가자들이 남긴 예전 평가까지 모두 다시 모여요.</p>':''}
  <label class="inp">이 번호를 언제부터 쓰셨나요?<input value="2019년 3월" readonly></label><div class="small" style="margin-top:6px">이 날짜 전에 쌓인 평가는 판정서에 넣지 않아요.</div><div style="height:20px"></div><button class="btn-r" data-a="accept">판정서 받기 시작</button></div>`;
 let h=head+bar;
 if(S.verdictN<5)h+=`<div class="vcard" style="margin-top:12px"><p style="line-height:1.6;margin:0 0 14px">판정 대기 중이에요. 등급 평가가 5명 미만이라 아직 보여드릴 수 없어요. 여의도 정육점을 주변에 알려주면 더 빨리 판정돼요!</p><button class="btn-r" data-a="invite">초대 링크 보내기</button><div class="small" style="margin-top:8px">링크에는 내 번호·계정 정보가 담기지 않아요.</div><div class="small" style="margin-top:12px">결과는 매주 토요일 오전 9시에 갱신돼요</div></div>
  <div class="sw" style="margin-top:16px"><div class="grow"><b>판정서 공개</b><span>판정서가 열리면 공개할 수 있어요.</span></div><span class="tog" style="opacity:.4"></span></div>`;
 else{requestAnimationFrame(fitCert);h=head+`<div style="margin-top:12px">${verdictCert(S.verdictN)}</div><div class="sw" style="margin-top:16px"><div class="grow"><b>판정서 공개</b><span>${S.pub?'내 번호를 아는 앱 사용자에게 보여지고 있어요. 누가 봤는지는 알려드리지 않아요.':'켜면 내 번호를 아는 앱 사용자가 이 판정서를 볼 수 있어요.'}</span></div><button class="tog ${S.pub?'on':''}" data-a="pubtog"></button></div>`}
 return h+`<button class="link-red" data-a="closev">판정서 닫기</button></div>`}
function pubVerdict(v){return `<div class="scr"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1 style="font-size:1.1765rem">공개된 판정서</h1></div>${verdictBody(7,true)}<p class="note">부정 태그는 공개된 판정서에 보이지 않아요.</p></div>`}

/* 사람 상세 */
function person(v){const p=P(v.id);if(!p){return shelf()}const hold=p.hold;
 const chips=(list,kind)=>`<span class="tlist">${list.length?list.map(t=>{const g=kind==='memo'?memoGroupList().find(x=>x.key===groupOf(t)):null;const st=g&&g.color?` style="--gc:${g.color};--a3:${a3(g.color)}"`:'';return `<span class="ptag ${kind}${kind==='rep'&&REP_NEG.includes(t)?' neg':''}"${st}>${esc(t)}</span>`}).join(''):'<span class="blank">아직 없어요</span>'}</span>`;
 let h=`<div class="scr pdetail"><div class="hd phd"><button type="button" class="pback" data-a="back" aria-label="뒤로가기"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M 11 5 L 4 12 L 11 19 M 4 12 H 21" fill="none" stroke="#252525" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="sp"></span>${saltChip()}</div>
 <div class="ph-head">${!hold&&!S.gintro?'<div class="gintro">캐릭터를 쓰다듬거나,<br>두 번 톡톡 꿀밤을 줘 보세요</div>':''}<div class="gz${hold?' nog':''}${p.persona==null?'':` gxf${p.persona}${(!hold&&organic(p))?' gxfo':''}`}" ${hold?'':`data-gid="${p.id}"`}>${!hold&&!S.gintro?'<span class="gh gh-l" aria-hidden="true">👆<br>⟷</span><span class="gh gh-r" aria-hidden="true">((👆</span>':''}<div class="av"><span class="face"${!hold&&stage(p).k==='spoil'?' data-fly="d"':''}>${!hold&&p.persona!=null&&organic(p)?`<img src="${cowSrc(p)}" alt="유기농">`:`<img class="" src="${cowSrc(p)}" alt="">`}<i class="fx"><span class="float pf"><img class="px h7" src="art/heart_v12.svg" alt=""><img class="px h5" src="art/heart_5_v12.svg" alt=""><img class="px h3" src="art/heart_3_v12.svg" alt=""></span><span class="float kf"><img class="px sa7" src="art/star_a_v12.svg" alt=""><img class="px sa5" src="art/star_b_v12.svg" alt=""><img class="px sa3" src="art/star_c_v12.svg" alt=""><img class="px sb5" src="art/star_b_v12.svg" alt=""><img class="px sb3" src="art/star_c_v12.svg" alt=""></span><img class="px blush bl" src="art/blush_v12.svg" alt=""><i class="bl3"></i><img class="px blush br" src="art/blush_v12.svg" alt=""><i class="bcover"></i><img class="px bump" src="${p.persona===7?'art/bump_n7.svg':'art/bump_n.svg'}" alt=""></i></span>${hold||p.grade==null||p.persona==null?'':`<button class="stampbtn" data-a="pgsheet" data-id="${p.id}" aria-label="성격·등급 고르기">${stamp(p.grade,true)}</button>`}</div>${hold?'':`<button class="sr" data-a="gpat" data-id="${p.id}">쓰담쓰담</button><button class="sr" data-a="gkkul" data-id="${p.id}">꿀밤 콩콩</button>`}</div><button class="plabel" data-a="pgsheet" data-id="${p.id}">${hold?'판정 보류':(p.grade==null||p.persona==null)?'아직 판정 없음':PERS[p.persona]+' · '+GR[p.grade][0]+'등급'} ›</button><h1>${esc(p.name)} ${hold&&organic(p)?'<span class="org" data-a="orgtip">유기농</span>':''}</h1><div class="small">${p.phone}</div></div>`;
 if(p.ratedDay!=null&&S.day-p.ratedDay>=90)h+=`<div class="recard"><span class="grow">${hold?'<span class="rt">이제 등급을 매겨 볼까요?</span>':`<span class="rt">지금도 ${esc(GR[p.grade][0])}등급인가요?</span><span class="rs">다시 평가해 보세요.</span>`}</span><button class="chip sm" data-a="stillok" data-id="${p.id}">${hold?'아직 보류할게요':'지금도 맞아요'}</button></div>`;
 h+=`<div class="three"><button class="bigb red" data-a="call" data-t="전화" data-id="${p.id}" aria-label="전화걸기, 소금 받기">전화걸기<span class="callsalt"><span aria-hidden="true">+${callSaltShown(p)}</span><img src="art/salt.svg" alt="" aria-hidden="true" width="16" height="16"></span></button><button class="bigb" data-a="call" data-t="연락했어요" data-id="${p.id}">연락했어요</button></div>`;
 const mine=(()=>{const rel=p.rel?`<span class="ptag memo">${esc(p.rel)}</span>`:'';const mem=(p.memo||[]).map(t=>{const g=memoGroupList().find(x=>x.key===groupOf(t));const st=g&&g.color?` style="--gc:${g.color};--a3:${a3(g.color)}"`:'';return `<span class="ptag memo"${st}>${esc(t)}</span>`}).join('');return rel||mem?`<span class="tlist">${rel}${mem}</span>`:'<span class="blank">아직 없어요</span>'})();
 const again=`<div class="kv kvtags" data-a="edit" data-f="again" data-id="${p.id}"><span class="k">다시 같이 일하기</span><span class="v tchips">${p.again?`<span class="tlist"><span class="chip sm on">${esc(p.again)}</span></span>`:'<span class="blank">아직 없어요</span>'}</span></div>`;
 const sw=`<div class="sw"><div class="grow"><b>이 평가는 나만 보기</b><span>끄면 상대가 평가 받기를 시작할 때 익명으로 반영돼요</span></div><button type="button" class="tog ${p.priv?'on':''}" data-a="ptog" data-id="${p.id}"></button></div>`;
 const rep=hold?`<div class="kv kvtags"><span class="k diml">평판 태그</span></div><div class="note wrepnote">성격과 등급을 고르면 평판 태그를 달 수 있어요.</div>`:`<div class="kv kvtags" data-a="edit" data-f="rep" data-id="${p.id}"><span class="k">평판 태그</span><span class="v tchips">${chips(p.rep,'rep')}</span></div>`;
 h+=`<h2>태그</h2><fieldset class="box mine"><legend class="leg">${LOCK}나만 봐요</legend><div class="kv kvtags" data-a="edit" data-f="memo" data-id="${p.id}"><span class="v tchips">${mine}</span></div></fieldset>`;
 h+=rep+(hold?'':again);
 if(!hold){const s=stage(p);const lab=cycLabel(p);h+=`<h2>신선도</h2><div class="card"><div class="kv" data-a="edit" data-f="cycle" data-id="${p.id}"><span class="k">${lab?'<span class="cycv">'+lab+'</span> 주기 · ':''}마지막 연락 ${lastC(p)!=null?md(lastC(p)):'없음'}</span><span class="pill st-${s.k}">${s.t}</span></div></div>`}
 h+=`<h2>연락 기록</h2><div class="card">${p.contacts.slice().reverse().map(c=>`<div class="kv ro"><span>${md(c.day)} ${c.t}</span></div>`).join('')||'<div class="kv ro"><span class="k">아직 없어요</span></div>'}</div>`;
 if(!hold)h+=sw;
 if(p.pub)h+=`<button class="btn-g" style="margin-top:14px" data-a="pubv">공개된 판정서 보기 <span class="badge test">테스트용 예시</span></button>`;
 h+=p.hidden?`<button class="btn-g" style="margin-top:14px" data-a="unhide" data-id="${p.id}">다시 보이기</button>`:`<button class="btn-g" style="margin-top:14px" data-a="hide" data-id="${p.id}">냉장고에서 숨기기</button>`;
 h+=`<button class="link-red" data-a="del" data-id="${p.id}">${hold?'이 기록 지우기':'이 평가 지우기'}</button></div>`;
 return h}

/* 평가 쓰기 */
function write(v){const p=P(v.id);const w=ui.w;const hold=w.hold;const ok=hold||(w.grade!=null&&w.persona!=null);
 let h=`<div class="scr nonav"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><div style="flex:1"><div style="font-weight:700;font-size:1.1765rem">${esc(p.name)}</div><div class="small">${p.phone}</div>${S.firstWrite?'<div class="small">이름은 이 폰에서만 읽어요</div>':''}</div>${info('write')}</div>
 <h2>한마디로 어떤 사람?<span class="req">필수</span></h2><div class="grid3">${PERS.map((n,i)=>`<button class="tile${i>=9?' tlast':''} ${w.persona===i?'on':''}" data-a="w" data-f="persona" data-x="${i}"><span class="tstack"><img src="emoji/p${i}.svg" alt="">${n}</span></button>`).join('')}</div>
 <h2>등급 판정<span class="req">필수</span></h2><div class="grades">${[5,4,3,2,1].map(g=>`<button class="g${g} ${w.grade===g?'on':''}" data-a="w" data-f="grade" data-x="${g}">${stamp(g)}${gradeDesc(g)}<span class="gcy">${defCycleLine(g)}</span></button>`).join('')}</div>
 <button class="holdbtn ${hold?'on':''}" data-a="w" data-f="hold">아직 판정 보류 · 성격·등급 없이 저장</button>`;
 if(!hold)h+=`<h2>연락 주기</h2><div class="chips">${CYC.map(c=>`<button class="chip c32 ${w.cycle===c[0]?'on':''}" data-a="w" data-f="cycle" data-x="${c[0]}">${c[1]}</button>`).join('')}</div>`;
 h+=`<h2>태그</h2><fieldset class="box mine"><legend class="leg">${LOCK}나만 봐요</legend><div class="relhead"><b>관계 태그</b><span>나랑 어떤 관계?</span></div><div class="chips relone">${REL.map(r=>`<button type="button" class="chip c32 ${w.rel===r?'on':''}" data-a="w" data-f="rel" data-x="${esc(r)}" aria-pressed="${w.rel===r}">${esc(r)}</button>`).join('')}</div><div class="relhead"><b>메모 태그</b></div>${memoGroups(w.memo)}</fieldset>`;
 h+=`<div class="subh${hold?' diml':''}">평판 태그</div>${hold?'<div class="note wrepnote">성격과 등급을 고르면 평판 태그를 달 수 있어요.</div>':writeRep(w.rep)}`;
 if(!hold)h+=`<h2>다시 같이 일하고 싶다?<span class="opt">선택</span></h2><div class="chips relone">${AGAIN.map(a=>`<button type="button" class="chip c32 ${w.again===a?'on':''}" data-a="w" data-f="again" data-x="${a}" aria-pressed="${w.again===a}">${a}</button>`).join('')}</div><div class="sw"><div class="grow"><b>이 평가는 나만 보기</b><span>끄면 상대가 평가 받기를 시작할 때 익명으로 반영돼요</span></div><button class="tog ${w.priv?'on':''}" data-a="w" data-f="priv"></button></div>${w.priv?'<div class="note">다음 토요일 오전 9시 갱신부터 판정서에서 빠져요. 이미 열린 지난 판정서에는 남을 수 있어요.</div>':''}`;
 h+=`</div>
 <div class="bar">${ok?'':'<div class="hint">성격·등급을 고르면 저장할 수 있어요</div>'}<button class="btn-r" data-a="wsave" ${ok?'':'disabled'}>저장</button></div>`;
 return h}
function a3(c){const m={'#834AF4':'#e3d7ff','#75C895':'#cdefd9','#88CBF0':'#d3eafb','#89D16F':'#ddf4c6','#F4A259':'#ffddbd','#3F89F6':'#d3e1ff'};const k=String(c||'').toUpperCase();return m[k]||(/^#[0-9A-F]{6}$/.test(k)?`color-mix(in srgb,${k} 40%,#fff)`:'#F4F4F4')}
function selStyle(g){const pair={'#834AF4':['#E6DBFD','#834AF4'],'#75C895':['#D2E5DA','#207F45'],'#88CBF0':['#D0E3EE','#1575AA'],'#89D16F':['#D7E5D2','#397E20'],'#F4A259':['#EFDECE','#AE580C'],'#3F89F6':['#CEE1FC','#0B67EF']};const c=String(g.color||'').toUpperCase();const p=pair[c];if(p)return `--selfill:${p[0]};--sel:${p[1]};--a3:${a3(c)}`;return /^#[0-9A-F]{6}$/.test(c)?`--sel:${c};--a3:${a3(c)}`:'--sel:#1A1A1A'}
function addChip(g,birth,lead){if(birth&&!missingDecades().length)return '';const gap=lead?' recgap':'';if(!birth&&ui.memoAdd===g.key)return enterWrap(`<input class="madd${ui.memoAddFresh===g.key?' fresh':''}" data-g="${esc(g.key)}" maxlength="20" enterkeyhint="done" autocomplete="off">`,'maddenter','maddwrap'+gap);return `<button type="button" class="chip sm dash${gap}" data-a="${birth?'baddopen':'memoadd'}" ${birth?'':`data-g="${esc(g.key)}"`}>+ 추가</button>`}
function draftsFor(sel){if(ui.ed&&ui.ed.f==='memo'&&ui.ed.val===sel){ui.ed.drafts=ui.ed.drafts||[];return ui.ed.drafts}if(ui.w&&ui.w.memo===sel){ui.w.drafts=ui.w.drafts||[];return ui.w.drafts}return []}
function activeDrafts(){if($('#sheet-root .sheet>.sfoot [data-a="edsave"]')&&ui.ed&&ui.ed.f==='memo'){ui.ed.drafts=ui.ed.drafts||[];return ui.ed.drafts}if(ui.w){ui.w.drafts=ui.w.drafts||[];return ui.w.drafts}return []}
function nextMemoColor(extra){const used=new Set();memoGroupList().forEach(g=>used.add(String(g.color||'').toUpperCase()));(extra||[]).forEach(g=>used.add(String(g.color||'').toUpperCase()));const free=MEMO_COLORS.find(c=>!used.has(c.toUpperCase()));if(free)return free;return MEMO_COLORS[(memoGroupList().length+(extra||[]).length)%MEMO_COLORS.length]}
function groupNameTaken(name){if(memoGroupList().some(g=>g.name===name||g.key===name))return true;return activeDrafts().some(g=>g.name===name)}
function redrawMemo(){if($('#sheet-root .sheet>.sfoot [data-a="edsave"]')&&ui.ed&&ui.ed.f==='memo')drawEdit();else render('same')}
function showGadd(){const inp=document.querySelector('.gadd');if(!inp)return;inp.focus();const sc=inp.closest('.sbody');const vv=window.visualViewport;const bottom=(vv?vv.offsetTop+vv.height:window.innerHeight)-12;const r=inp.getBoundingClientRect();if(r.bottom>bottom){const dy=r.bottom-bottom+12;if(sc)sc.scrollTop+=dy;else window.scrollBy(0,dy)}syncEnter()}
function openFreshMadd(anchor,name,color){const hold=document.createElement('div');hold.innerHTML=`<div class="grp" style="${selStyle({color})}"><div class="gn"><span class="gdot" style="background:${color}"></span>${esc(name)}</div><div class="chips">${enterWrap(`<input class="madd fresh" data-g="${esc(name)}" maxlength="20" enterkeyhint="done" autocomplete="off">`,'maddenter','maddwrap')}</div></div>`;const grp=hold.firstChild;const node=anchor.closest('.enterwrap')||anchor;node.parentNode.insertBefore(grp,node);const madd=grp.querySelector('.madd');sizeMadd(madd);madd._eatEnter=1;madd.focus();const btn=document.createElement('button');btn.type='button';btn.className='gaddrow';btn.setAttribute('data-a','gaddopen');btn.textContent='+ 그룹 추가';node.replaceWith(btn);const sc=madd.closest('.sbody');const vv=window.visualViewport;const bottom=(vv?vv.offsetTop+vv.height:window.innerHeight)-12;const r=madd.getBoundingClientRect();if(r.bottom>bottom){const dy=r.bottom-bottom+12;if(sc)sc.scrollTop+=dy;else window.scrollBy(0,dy)}madd.focus();syncEnter()}
function commitGadd(inp,cancel,keep){if(!inp||inp._done)return true;const name=cancel?'':(inp.value||'').trim().slice(0,10);if(!name){inp._done=1;ui.gadd=null;if(!keep){redrawMemo();syncEnter()}return true}if(groupNameTaken(name)){toast('이미 있는 그룹이에요');return false}inp._done=1;ui.gadd=null;const drafts=activeDrafts();const color=nextMemoColor(drafts);drafts.push({name,color,tags:[]});ui.memoAdd=name;ui.memoAddFresh=name;if(!keep){if(inp.isConnected)openFreshMadd(inp,name,color);else{redrawMemo();showMadd()}}return true}
function flushDrafts(drafts){if(!drafts||!drafts.length)return;tagInit();drafts.forEach(d=>{if(memoGroupList().some(g=>g.name===d.name||g.key===d.name))return;S.tagGroups.push({name:d.name,color:d.color});if(d.tags&&d.tags.length){S.customTags[d.name]=S.customTags[d.name]||[];d.tags.forEach(t=>{if(!S.customTags[d.name].includes(t))S.customTags[d.name].push(t)})}});drafts.length=0}
function isRecMemo(g,t){if(g.draft)return false;if((S.customTags[g.key]||[]).includes(t))return false;const base=g.key==='생년'?DECADE_BASE:(g.base||[]);return base.includes(t)&&!(S.people||[]).some(p=>(p.memo||[]).includes(t))}
function memoChip(t,on,rec){return `<button class="chip sm${on?' on':''}${!on&&rec?' rec':''}" data-a="memo" data-t="${esc(t)}">${esc(t)}</button>`}
function memoGroups(sel){const drafts=draftsFor(sel);const list=memoGroupList().slice();drafts.forEach(d=>{if(!list.some(g=>g.key===d.name||g.name===d.name))list.push({key:d.name,name:d.name,color:d.color,base:[],draft:1,tags:d.tags||[]})});const editing=(ui.ed&&ui.ed.f==='memo'&&ui.ed.val===sel)||(ui.w&&ui.w.memo===sel);const body=list.map(g=>{const birth=g.key==='생년';const ts=g.draft?(g.tags||[]):(birth?presentDecades():tagsIn(g));const mine=[],rec=[];ts.forEach(t=>(isRecMemo(g,t)?rec:mine).push(t));const shown=birth?sel.filter(isBirthDecade).concat(sel.filter(isBirthYear)):[];const dec=birth?sel.find(isBirthDecade):null;const right=shown.length?`<span style="margin-left:auto;display:inline-flex;gap:6px">${shown.map(t=>`<span class="chip sm on" data-a="memo" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</span>`:'';const years=dec?`<div class="chips">${yearsOfDecade(dec).map(y=>`<button class="chip sm ${sel.includes(y)?'on':''}" data-a="memo" data-t="${y}">${y}</button>`).join('')}</div>`:'';const chips=mine.map(t=>memoChip(t,sel.includes(t),0)).join('')+addChip(g,birth,rec.length)+rec.map(t=>memoChip(t,sel.includes(t),1)).join('');return `<div class="grp" style="${selStyle(g)}"><div class="gn"><span class="gdot" style="background:${g.color}"></span>${esc(g.name)}${right}</div><div class="chips">${chips}</div>${years}</div>`}).join('');const row=editing?(ui.gadd?enterWrap(`<input class="gadd" maxlength="10" enterkeyhint="done" autocomplete="off" placeholder="새 그룹명을 입력하세요" style="--gadd:${nextMemoColor(drafts)}">`,'gaddenter','gaddwrap'):'<button type="button" class="gaddrow" data-a="gaddopen">+ 그룹 추가</button>'):'';return body+row}
function sizeMadd(el){const s=document.createElement('span');s.textContent=el.value||'+ 추가';s.style.cssText='position:absolute;left:-9999px;visibility:hidden;white-space:pre;font:400 13px/30px P,-apple-system,sans-serif;padding:0 30px 0 10px;box-sizing:border-box';document.body.appendChild(s);const w=Math.max(76,Math.ceil(s.getBoundingClientRect().width));s.remove();el.style.width=w+'px'}
function showMadd(){const inp=document.querySelector('.madd');if(!inp)return;sizeMadd(inp);inp.focus();const sc=inp.closest('.sbody');const vv=window.visualViewport;const bottom=(vv?vv.offsetTop+vv.height:window.innerHeight)-12;const r=inp.getBoundingClientRect();if(r.bottom>bottom){const dy=r.bottom-bottom+12;if(sc)sc.scrollTop+=dy;else window.scrollBy(0,dy)}syncEnter()}
function commitMadd(inp,cancel,keep){if(!inp||inp._done)return;inp._done=1;const g=inp.dataset.g;ui.memoAdd=null;ui.memoAddFresh=null;const v=cancel?'':(inp.value||'').trim().slice(0,20);if(v){const d=activeDrafts().find(x=>x.name===g);if(d){d.tags=d.tags||[];if(!d.tags.includes(v))d.tags.push(v)}else{S.customTags[g]=S.customTags[g]||[];if(!S.customTags[g].includes(v))S.customTags[g].push(v);save()}const sheetOn=!!$('#sheet-root .sheet>.sfoot [data-a="edsave"]');const arr=sheetOn&&ui.ed&&ui.ed.f==='memo'?ui.ed.val:ui.w&&ui.w.memo;if(arr&&!arr.includes(v))arr.push(v)}if(keep){syncEnter();return}const sheetOn=!!$('#sheet-root .sheet>.sfoot [data-a="edsave"]');sheetOn?drawEdit():render('same');syncEnter()}
function memoBox(sel){return `<div class="box"><div class="boxh">메모 태그</div>${memoGroups(sel)}</div>`}

function notifs(){S.readBell=true;save();const g={};S.notifs.forEach(n=>(g[n.day]=g[n.day]||[]).push(n));
 let h=`<div class="scr"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1 style="font-size:1.1765rem">알림</h1><span class="sp"></span><button class="chip sm" data-a="readall" ${S.notifs.length?'':'disabled'}>모두 읽음</button><button class="ib" data-a="settings">⚙️</button></div>`;
 if(!S.notifs.length)return h+'<div class="empty">아직 알림이 없어요.</div></div>';
 Object.keys(g).sort((a,b)=>b-a).forEach(d=>{d=+d;h+=`<h2 style="font-size:0.8824rem">${d==S.day?'오늘':d==S.day-1?'어제':mdw(d)}</h2>`+g[d].map((n,i)=>`<div class="ntf row tap" data-a="ntf" data-i="${S.notifs.indexOf(n)}"><span class="d ${n.read?'off':''}"></span><div class="grow"><div class="t">${n.kind} · ${d==S.day?'방금':'오전 9:00'} ${n.test?'<span class="badge test">테스트용 예시</span>':''}</div><div>${esc(n.text)}</div></div></div>`).join('')});
 return h+'</div>'}
function settings(){const hid=S.people.filter(p=>p.hidden);return `<div class="scr"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1 style="font-size:1.1765rem">설정</h1></div>
 <div class="testbar">테스트용 예시 · 알림 스위치는 실제로 보내지 않아요</div>
 <div class="kv" id="ptrow"><b>소금</b><span><span id="pts">${S.pts||0}</span>개 · 테스트 값</span></div>
 ${[['아침 장보기 알림','오전 9:00',1],['주간 조회 알림','',1],['월간 조회 권유 알림','',0],['판정서 변화 알림','토요일 갱신 때 내 판정서가 바뀌면 알려드려요.',1],['쓰다듬기 알림','누군가 쓰담쓰담 하면 토요일에 모아서 알려드려요.',1],['이벤트 알림','',0]].map((x,i)=>{const on=(S.sets||{})[i]??x[2];return `<div class="sw srow"><div class="grow"><b>${x[0]}</b><span>${x[1]}</span></div><button class="tog ${on?'on':''}" data-a="settog" data-i="${i}"></button></div>`}).join('')}
 <h2>숨긴 연락처</h2><div class="card">${hid.map(p=>`<div class="row"><div class="grow nm">${esc(p.name)}</div><button class="chip sm" data-a="unhide" data-id="${p.id}">다시 보이기</button></div>`).join('')||'<div class="empty">숨긴 연락처가 없어요.</div>'}</div></div>`}
function addContact(){return `<div class="scr"><div class="hd"><button type="button" class="back" data-a="back" aria-label="뒤로가기">${BACK}</button><h1 style="font-size:1.1765rem">새 연락처</h1></div><div class="testbar">테스트용: 실제 앱은 폰 연락처를 읽어요</div>
 <label class="inp">이름<input id="cn" maxlength="20" value="${esc(ui.q||'')}"></label><label class="inp">번호<input id="cp" inputmode="numeric" placeholder="010-0000-0000" maxlength="13"></label><div style="height:20px"></div><button class="btn-r" data-a="addsave">저장</button></div>`}

/* sheets */
let sheetHeld=0,sheetY=0,sheetVL=null;
function lockPage(){if(sheetHeld)return;sheetHeld=1;sheetY=window.scrollY||document.documentElement.scrollTop||0;const b=document.body;b.classList.add('sheetlock');b.style.position='fixed';b.style.top=(-sheetY)+'px';b.style.left='0';b.style.right='0';b.style.width='100%';document.documentElement.style.overflow='hidden';const vl=$('#vlayer');if(vl&&vl.classList.contains('on')){sheetVL=vl.scrollTop;vl.style.overflow='hidden'}}
function unlockPage(){if(!sheetHeld||$('#sheet-root .dim'))return;sheetHeld=0;const b=document.body;b.classList.remove('sheetlock');b.style.position='';b.style.top='';b.style.left='';b.style.right='';b.style.width='';document.documentElement.style.overflow='';window.scrollTo(0,sheetY);const vl=$('#vlayer');if(vl&&sheetVL!=null){vl.style.overflow='';vl.scrollTop=sheetVL;sheetVL=null}}
function sheetScroller(t){if(!t||!t.closest)return null;const inner=t.closest('.seclist,.sbody');if(inner)return inner;const hit=t.closest('.sheet,.dialog');if(!hit)return null;const box=hit.querySelector('.sbody')||(hit.classList.contains('secsheet')&&!hit.querySelector('.tform')?hit.querySelector('.seclist'):null);return box||hit}
function fitSheet(){const dim=$('#sheet-root .dim');if(!dim||!window.visualViewport)return;const sh=dim.querySelector('.sheet');if(!sh)return;const pin=!!sh.querySelector('.sfoot, .hsheet, .tform .btn-r');const vv=window.visualViewport;if(!pin){dim.style.top='';dim.style.bottom='';sh.style.maxHeight='';return}const kb=Math.max(0,window.innerHeight-(vv.offsetTop+vv.height));dim.style.top=(vv.offsetTop||0)+'px';dim.style.bottom=kb+'px';sh.style.maxHeight=Math.max(160,Math.floor(vv.height*0.88))+'px'}
function sheet(html,center){const r=$('#sheet-root');const had=!!r.querySelector('.dim');r.innerHTML=`<div class="dim ${center?'center':''}" data-a="sclose">${center?`<div class="dialog">${html}</div>`:`<div class="sheet">${html}</div>`}</div>`;if(!had)lockPage();fitSheet()}
if(window.visualViewport){visualViewport.addEventListener('resize',fitSheet);visualViewport.addEventListener('scroll',fitSheet)}
function closeSheet(){const back=ui.secFocus;ui.sec=null;ui.secFocus=null;const d=$('#sheet-root .dim');if(!d||d._closing)return;d._closing=1;d.classList.add('out');setTimeout(()=>{if(!d.isConnected)return;d.remove();unlockPage();if(nav[nav.length-1]&&nav[nav.length-1].v=='shelf'&&back&&document.contains(back))back.focus()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:200)}
let sheetTY=0;
document.addEventListener('touchstart',e=>{if(e.touches&&e.touches[0])sheetTY=e.touches[0].clientY},{passive:true});
document.addEventListener('touchmove',e=>{if(!document.body.classList.contains('sheetlock'))return;const box=sheetScroller(e.target);const y=e.touches&&e.touches[0]?e.touches[0].clientY:sheetTY;const dy=y-sheetTY;sheetTY=y;if(!box){e.preventDefault();return}const max=box.scrollHeight-box.clientHeight;if(max<=1||(box.scrollTop<=0&&dy>0)||(box.scrollTop>=max-1&&dy<0))e.preventDefault()},{passive:false});
document.addEventListener('wheel',e=>{if(!document.body.classList.contains('sheetlock'))return;const box=sheetScroller(e.target);if(!box){e.preventDefault();return}const max=box.scrollHeight-box.clientHeight;if(max<=1||(box.scrollTop<=0&&e.deltaY<0)||(box.scrollTop>=max-1&&e.deltaY>0))e.preventDefault()},{passive:false});
function openSec(k,el){if(k=='fresh'||k=='aging'||k=='spoil'){goFridge(k,el);return}if(k==='nw')ui.nwSess={ids:newOnes().map(p=>p.id),done:{},last:null};ui.sec=k;ui.secFocus=el&&el.closest?el.closest('button.sec')||el:el;drawSec()}
function drawSec(){const k=ui.sec;if(!k)return;const title={trim:'손질할 고기',nw:'새로 들어온 고기',hold:'판정 보류'}[k];
 const L=k=='trim'?todayList():k=='nw'?nwList():holdList();let body='';
 if(!L.length)body='<div class="empty">아직 없어요</div>';
 else if(k=='trim')body=L.map(p=>{const s=stage(p);const src=cowSrc(p);
  const fly=s.k==='spoil'?` data-fly="s" data-fly-phase="${(L.indexOf(p)*2800)}"`:'';return `<div class="sline"><button type="button" class="who" data-a="open" data-id="${p.id}"><span class="tav"><img src="${src}" alt=""${fly}>${p.grade==null?'':stamp(p.grade)}</span><span class="grow"><span class="nm"><span class="nmt">${esc(p.name)}</span></span><span class="meta"><span class="pill st-${s.k}">${s.t}</span></span></span></button><button type="button" class="rb" data-a="call" data-t="전화" data-id="${p.id}">전화걸기</button><button type="button" class="btn-o" data-a="call" data-t="연락했어요" data-id="${p.id}">연락했어요</button></div>`}).join('');
 else if(k=='nw')body=L.map(p=>{const when=S.day==p.addedDay?'오늘':(S.day-p.addedDay)+'일 전';const d=ui.nwSess&&ui.nwSess.done[p.id];if(d)return `<div class="sline sline-done"><button type="button" class="who" data-a="open" data-id="${p.id}"><span class="grow"><span class="meta">${when}</span><span class="nm"><span class="nmt">${esc(p.name)}</span></span></span></button><button type="button" class="go" data-a="open" data-id="${p.id}">입력 완료 <span class="goarr">→</span></button></div>`;return `<div class="sline"><button type="button" class="who" data-a="write" data-id="${p.id}"><span class="grow"><span class="meta"><b>NEW</b> · ${when}</span><span class="nm"><span class="nmt">${esc(p.name)}</span></span></span></button><button type="button" class="go" data-a="write" data-id="${p.id}">등급 매기기 →</button></div>`}).join('');
 else body=L.map(p=>`<div class="sline"><button type="button" class="who" data-a="write" data-id="${p.id}"><img class="hface" src="emoji/hold.svg" alt=""><span class="grow"><span class="nm"><span class="nmt">${esc(p.name)}</span></span><span class="meta">${md(p.ratedDay)} 판정 보류</span></span></button><button type="button" class="go" data-a="write" data-id="${p.id}">등급 매기기 →</button></div>`).join('');
 const x='<button type="button" class="secx" data-a="sclose2" aria-label="닫기"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
 let note='';if(k==='nw'&&ui.nwSess&&ui.nwSess.last!=null){const lp=P(ui.nwSess.last),ld=ui.nwSess.done[ui.nwSess.last];if(lp&&ld)note=`<div class="secbanner">${esc((ld.hold?lp.name+eul(lp.name)+' 판정 보류로 저장했어요':lp.name+' 평가를 저장했어요')+saltBit(ld.salt))}</div>`}
 sheet(`<div class="sechead"><div class="sectitle"><h3 id="sec-title">${title} ${L.length}명</h3>${x}</div></div>${note}<div class="seclist">${body}</div>`);
 const sh=$('#sheet-root .sheet');if(sh){sh.classList.add('secsheet');sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','sec-title');sh.tabIndex=-1}bindSwipe();
 if(sh&&!sh.contains(document.activeElement)){const b=sh.querySelector('.secx');if(b)b.focus({focusVisible:false})}}
function bindSwipe(){const sh=$('#sheet-root .sheet');if(!sh||sh._sw)return;sh._sw=1;const list=sh.querySelector('.seclist');let y0=null;
 const arm=e=>{if(e.target.closest('.secx'))return;if(list&&list.scrollTop>0)return;y0=e.clientY};
 sh.querySelector('.sectitle').addEventListener('pointerdown',arm);
 sh.addEventListener('pointermove',e=>{if(y0==null)return;const dy=e.clientY-y0;sh.style.transform=dy>0?`translateY(${dy}px)`:''});
 sh.addEventListener('pointerup',()=>{if(y0==null)return;const dy=parseFloat((sh.style.transform.match(/[\d.]+/)||[0])[0]);y0=null;if(dy>64)closeSheet();else sh.style.transform=''});
 sh.addEventListener('pointercancel',()=>{y0=null;sh.style.transform=''})}
function goFridge(k){if(ui._xslide)return;
 const land=()=>{ui.ff={st:[k],gr:[],tg:[]};nav=[{v:'fridge'}];ui._xslide=0;render();window.scrollTo(0,0)};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){land();return}
 const app=$('#app'),scr=app.querySelector('.scr');if(!scr){land();return}
 ui._xslide=1;ui.ff={st:[k],gr:[],tg:[]};
 const tabnav=app.querySelector('nav.tab'),shelfB=tabnav&&tabnav.querySelector('button[data-v="shelf"]'),fridgeB=tabnav&&tabnav.querySelector('button[data-v="fridge"]');
 let mark=null,dx=0;
 if(shelfB&&fridgeB){const nr=tabnav.getBoundingClientRect(),sr=shelfB.getBoundingClientRect(),fr=fridgeB.getBoundingClientRect();
  mark=document.createElement('i');mark.className='tabglide';mark.style.left=(sr.left-nr.left+sr.width*.28)+'px';mark.style.width=(sr.width*.44)+'px';
  dx=fr.left-sr.left;tabnav.classList.add('xslide');tabnav.appendChild(mark)}
 const y=window.scrollY||0;
 const stage=document.createElement('div');stage.className='xpush';
 stage.innerHTML='<div class="xrail"><div class="xpane out"></div><div class="xpane inn"></div></div>';
 const out=stage.querySelector('.out'),inn=stage.querySelector('.inn');
 scr.style.marginTop=(-y)+'px';out.appendChild(scr);inn.innerHTML=fridge();
 const block=document.createElement('div');block.className='xpush-block';
 document.body.appendChild(block);app.appendChild(stage);
 let done=false;
 const end=()=>{if(done)return;done=true;stage.remove();block.remove();land()};
 out.addEventListener('transitionend',e=>{if(e.propertyName==='transform')end()});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.classList.add('go');if(mark){mark.style.transform='translateX('+dx+'px)';tabnav.classList.add('go')}}));
 setTimeout(end,1000)}
const INFO={shelf:['진열대는 이렇게 봐요',['새로 들어온 고기는 폰에 새로 저장한 연락처예요. 7일 동안 남아요.','손질할 고기는 연락할 때가 됐거나 지난 사람이에요.','판정 보류 고기는 판정 보류로 저장한 사람이에요.','신선·숙성 중·상하기 직전 칸을 누르면 냉장고의 그 상태로 넘어가요.','전화 버튼을 누르면 연락 기록이 저절로 남아요.']],
 write:['평가는 이렇게 써요',['이름은 이 폰에서만 읽어요',"아직 판단하기 이르면 '판정 보류'를 골라요. 성격과 등급 없이 저장돼요.",'평판 태그는 같은 태그를 3명 이상 달아야 판정서에 보여요.','성격과 등급만 고르면 저장돼요. 나머지 질문과 태그는 선택이에요.']],
 tags:['태그는 이렇게 써요',['태그를 골라 검색하면 그 태그를 모두 가진 사람을 모아 봐요.','메모 태그를 길게 누르면 이름 바꾸기, 합치기, 옮기기, 지우기를 할 수 있어요. 생년 태그는 지우기만 할 수 있어요.','평판 태그는 같은 태그를 3명 이상 달았을 때만 익명으로 보여요.']],
 verdict:['',['결과는 매주 토요일 오전 9시에 갱신돼요','언제든 판정서를 닫을 수 있어요.']]};
function infoSheet(k){const x=INFO[k];sheet(`${x[0]?`<h3>${x[0]}</h3>`:''}<ul>${x[1].map(l=>`<li>${l}</li>`).join('')}</ul><button class="btn-r" data-a="sclose2">알겠어요</button>`);if(k=='write'){S.firstWrite=false;save()}}
function repChips(sel,act,key){const neg=sel.filter(t=>REP_NEG.includes(t)).length;const btn=(t,n)=>`<button class="chip sm ${n?'neg':''} ${sel.includes(t)?'on':''}" data-a="${act}" data-${key}="${t}" ${n&&!sel.includes(t)&&neg>=3?'disabled style="opacity:.35"':''}>${t}</button>`;return `<div class="chips">${REP_POS.map(t=>btn(t,0)).join('')}</div><div class="small" style="margin:14px 0 6px">부정 태그는 한 사람에게 3개까지</div><div class="chips">${REP_NEG.map(t=>btn(t,1)).join('')}</div>`}
function writeRep(sel){const neg=sel.filter(t=>REP_NEG.includes(t)).length;const btn=(t,n)=>{const on=sel.includes(t),off=n&&!on&&neg>=3;return `<button type="button" class="tpill rep${n?' neg':''}${on?' on':''}" data-a="wrep" data-t="${esc(t)}" ${off?'disabled aria-disabled="true"':''}>${esc(t)}</button>`};return `<div class="chips tpills wrep">${REP_POS.map(t=>btn(t,0)).join('')}</div><div class="small" style="margin:14px 0 6px">부정 태그는 한 사람에게 3개까지</div><div class="chips tpills wrep">${REP_NEG.map(t=>btn(t,1)).join('')}</div>`}
function holdSheet(id){const p=P(id);ui.hs=p.hold?{id,grade:null,persona:null,hold:false}:{id,grade:p.grade,persona:p.persona,hold:false};drawHold()}
function drawHold(){const h=ui.hs,ok=h.hold||(h.grade!=null&&h.persona!=null);sheet(`<div class="hsheet"><h3>성격·등급 고르기</h3><div class="sbody"><div class="grid3">${PERS.map((n,i)=>`<button class="tile${i>=9?' tlast':''} ${h.persona===i?'on':''}" data-a="hsx" data-f="persona" data-x="${i}"><span class="tstack"><img src="emoji/p${i}.svg" alt="">${n}</span></button>`).join('')}</div><div style="height:14px"></div><div class="grades">${[5,4,3,2,1].map(g=>`<button class="g${g} ${h.grade===g?'on':''}" data-a="hsx" data-f="grade" data-x="${g}">${stamp(g)}${gradeDesc(g)}</button>`).join('')}</div>${ok?'':'<div class="hint">성격·등급을 고르면 저장할 수 있어요</div>'}</div><div class="hsrow"><button class="holdbtn ${h.hold?'on':''}" data-a="hsx" data-f="hold">판정 보류</button><button class="btn-r" data-a="hssave" ${ok?'':'disabled'}>저장</button></div></div>`)}
function editSheet(id,f){const p=P(id);ui.gadd=null;ui.memoAdd=null;ui.memoAddFresh=null;ui.ed={id,f,val:JSON.parse(JSON.stringify(f=='memo'||f=='rep'?p[f]:p[f]))};if(f==='memo')ui.ed.rel=p.rel||null;drawEdit()}
function drawEdit(){const e=ui.ed,p=P(e.id);let b='';const T={grade:'등급',persona:'성격',again:'다시 같이 일하기',memo:'나만 봐요',rep:'평판 태그',cycle:'연락 주기'}[e.f];
 if(e.f=='grade')b=`<div class="grades">${[5,4,3,2,1].map(g=>`<button class="g${g} ${e.val===g?'on':''}" data-a="edx" data-x="${g}">${stamp(g)}${gradeDesc(g)}</button>`).join('')}</div>`;
 if(e.f=='persona')b=`<div class="grid3">${PERS.map((n,i)=>`<button class="tile${i>=9?' tlast':''} ${e.val===i?'on':''}" data-a="edx" data-x="${i}"><span class="tstack"><img src="emoji/p${i}.svg" alt="">${n}</span></button>`).join('')}</div>`;
 if(e.f=='again')b=`<div class="chips">${AGAIN.map(a=>`<button class="chip ${e.val===a?'on':''}" data-a="edx" data-x="${a}">${a}</button>`).join('')}</div>`;
 if(e.f=='cycle')b=`<div class="chips">${CYC.map(c=>`<button class="chip c32 ${e.val===c[0]?'on':''}" data-a="edx" data-x="${c[0]}">${c[1]}</button>`).join('')}</div>`;
 if(e.f=='memo')b=`<div class="relhead"><b>관계 태그</b><span>나랑 어떤 관계?</span></div><div class="chips relone">${REL.map(r=>`<button type="button" class="chip c32 ${e.rel===r?'on':''}" data-a="edx" data-f="rel" data-x="${esc(r)}" aria-pressed="${e.rel===r}">${esc(r)}</button>`).join('')}</div><div class="relhead"><b>메모 태그</b></div>${memoGroups(e.val)}`;
 if(e.f=='rep')b=repChips(e.val,'edx','x');
 sheet(`<h3>${T}</h3><div class="sbody">${b}</div><div class="sfoot"><button class="btn-r" data-a="edsave">저장</button></div>`);syncEnter()}
function confirmDel(id){const p=P(id);sheet(p.hold?`<h3>이 기록을 지울까요?</h3><p>메모·태그·관계가 지워져요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="delok" data-id="${id}">지우기</button></div>`:`<h3>이 평가를 지울까요?</h3><p>지운 평가는 다음 토요일 오전 9시 갱신부터 빠져요. 이미 열린 지난 판정서에는 남을 수 있어요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="delok" data-id="${id}">지우기</button></div>`,true)}

function testMenu(){sheet(`<h3>테스트 메뉴</h3><div class="small">지금 날짜: ${mdw(S.day)}</div><div style="display:grid;gap:8px;margin-top:12px">
 <button class="btn-g" data-a="t" data-x="1">하루 넘기기</button><button class="btn-g" data-a="t" data-x="7">7일 넘기기</button><button class="btn-g" data-a="t" data-x="newc">새 연락처 들어오게 하기</button>
 <button class="btn-g" data-a="t" data-x="vn">판정서 예시 인원: ${S.verdictN}명 (바꾸기)</button><button class="btn-g" data-a="t" data-x="seed">예시 데이터 넣기</button><button class="btn-g" data-a="t" data-x="reset" style="color:var(--red)">초기화</button></div>`)}

/* events */
let taps=[];
document.addEventListener('input',e=>{if(e.target.classList&&e.target.classList.contains('madd')){sizeMadd(e.target);syncEnter();return}if(e.target.id=='fqs'){ui.fs=e.target.value;const d=document.createElement('div');d.innerHTML=fridge();const n=d.querySelector('#flist'),o=$('#flist');if(n&&o)o.replaceWith(n);return}if(e.target.id=='q'){ui.q=e.target.value;const pos=e.target.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(pos,pos);return}if(e.target.id=='tnew'||e.target.id=='tname'||e.target.id=='gnew'){const n=$('#tcnt');if(n)n.textContent=e.target.value.length+'/20'}if((e.target.classList&&e.target.classList.contains('gadd'))||e.target.id==='tnew'||e.target.id==='gnew'||e.target.id==='tname')syncEnter()});
document.addEventListener('click',e=>{if(ui._lp){ui._lp=0;e.preventDefault();e.stopPropagation();return}const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,id=el.dataset.id;
 if(a=='sclose'&&e.target!==el)return;e.stopPropagation();
 const p=id?P(id):null;
 switch(a){
 case 'tab':if(ui._xslide)break;ui.q='';tab(el.dataset.v);break;
 case 'qset':{const q=P(+id),f=el.dataset.f,x=el.dataset.x;q[f]=q[f]===x?null:x;save();render('same');break}
 case 'ptog':{p.priv=!p.priv;save();render('same');if(p.priv)toast('다음 토요일 오전 9시 갱신부터 판정서에서 빠져요. 이미 열린 지난 판정서에는 남을 수 있어요.');break}
 case 'vopen':openVerdict();break;
 case 'vback':closeVerdict();break;
 case 'back':back();break;
 case 'info':if(el.dataset.k==='salt'){saltInfo();break}infoSheet(el.dataset.k);break;
 case 'salt':go({v:'salt'});break;
 case 'saltgo':{const k=el.dataset.k;if(k==='call'){nav=[{v:'shelf'}];render();openSec('trim');break}if(k==='first'){S.firstEval=S.firstEval||{};const nw=newOnes().filter(x=>!S.firstEval[x.id]).length,hd=holdList().filter(x=>!S.firstEval[x.id]).length;nav=[{v:'shelf'}];render();openSec(nw||!hd?'nw':'hold');break}if(k==='yeo')go({v:'settings'});break}
 case 'sclose':case 'sclose2':{const backEdit=ui.birthAdd==='edit'&&ui.ed;const drop=!!($('#sheet-root .sheet>.sfoot [data-a="edsave"]')&&ui.ed&&ui.ed.f==='memo');const dropNw=ui.sec==='nw';ui.birthAdd=null;closeSheet();if(dropNw)ui.nwSess=null;if(backEdit)drawEdit();else{if(drop){ui.ed.drafts=[];ui.gadd=null;ui.memoAdd=null;ui.memoAddFresh=null}if(ui.w&&nav[nav.length-1]&&nav[nav.length-1].v=='write')render('same')}break}
 case 'secret':taps=taps.filter(t=>Date.now()-t<1500);taps.push(Date.now());if(taps.length>=5){taps=[];testMenu()}break;
 case 'bell':go({v:'notifs'});break;
 case 'settings':go({v:'settings'});break;
 case 'readall':S.notifs.forEach(n=>n.read=true);save();render('same');break;
 case 'ntf':{const n=S.notifs[+el.dataset.i];n.read=true;save();if(['판정서 변화','쓰다듬기'].includes(n.kind))tab('verdict');else tab('shelf');break}
 case 'settog':S.sets=S.sets||{};const i=el.dataset.i;S.sets[i]=!(S.sets[i]??[1,1,0,1,1,0][i]);save();render('same');break;
 case 'unhide':p.hidden=false;save();render('same');toast('냉장고에 다시 보여요.');break;
 case 'sec':openSec(el.dataset.k,el);break;
 case 'open':{const k=ui.sec;closeSheet();if(shelfSec(k))ui.backSec=k;else ui.backSec=null;go({v:'person',id});break}
 case 'write':{const k=ui.sec;closeSheet();if(shelfSec(k))ui.backSec=k;ui.gadd=null;ui.memoAdd=null;ui.memoAddFresh=null;ui.w={grade:null,persona:null,hold:false,cycle:null,again:null,memo:p&&p.hold?(p.memo||[]).slice():[],rep:[],priv:false,rel:p&&p.rel||null};go({v:'write',id});break}
 case 'add':go({v:'addContact'});break;
 case 'addsave':{const n=$('#cn').value.trim();if(!n){toast('이름을 넣어 주세요');break}const ph=$('#cp').value.trim()||'010-****-'+String(1000+S.seq*37%9000);
  const np=mk({name:n,phone:ph,isNew:true,addedDay:S.day,ratedDay:null});S.people.push(np);save();ui.q='';ui.fresh=np.id;tab('shelf');toast('새로 들어온 고기에 넣었어요');setTimeout(()=>ui.fresh=null,500);break}
 case 'w':{const w=ui.w,f=el.dataset.f,x=el.dataset.x;
  if(f=='hold'){w.hold=!w.hold;if(w.hold){w._g=w.grade;w._p=w.persona;w.grade=null;w.persona=null}else{w.grade=w._g??null;w.persona=w._p??null}}
  else if(f=='priv')w.priv=!w.priv;
  else if(f=='persona'||f=='grade'){w[f]=+x;if(f=='grade')w.cycle=DEFC[+x];if(w.hold){w.hold=false;if(f=='grade')w.persona=w._p??null;else w.grade=w._g??null}}
  else if(f=='cycle')w.cycle=+x;
  else w[f]=w[f]===x?null:x;render('same');break}
 case 'memo':{const sheetOn=!!$('#sheet-root .sheet');const arr=sheetOn?ui.ed.val:ui.w.memo;const t=el.dataset.t;if(isBirthDecade(t)||isBirthYear(t))toggleBirth(arr,t);else{const i=arr.indexOf(t);if(i>=0)arr.splice(i,1);else arr.push(t)}sheetOn?drawEdit():render('same');break}
 case 'memoadd':{ui.memoAdd=el.dataset.g;ui.memoAddFresh=null;redrawMemo();showMadd();syncEnter();break}
 case 'gaddopen':{ui.gadd=1;redrawMemo();showGadd();syncEnter();break}
 case 'baddopen':{ui.birthAdd=!!$('#sheet-root .sheet')?'edit':'write';sheet(`<h3>태그 추가</h3><div class="chips">${missingDecades().map(d=>`<button type="button" class="chip sm" data-a="badd" data-t="${esc(d)}">${esc(d)}</button>`).join('')}</div>`);break}
 case 'badd':{const t=el.dataset.t;if(!isBirthDecade(t)||!missingDecades().includes(t))break;addDecade(t);const mode=ui.birthAdd;ui.birthAdd=null;if(mode==='edit'||mode==='write'){const arr=mode==='edit'?ui.ed.val:ui.w.memo;if(arr)toggleBirth(arr,t)}save();if(mode==='edit')drawEdit();else{closeSheet();render('same')}break}
 case 'bdelok':{if(!isBirthDecade(el.dataset.t))break;deleteDecade(el.dataset.t);save();closeSheet();render('same');break}
 case 'wrep':{const t=el.dataset.t,r=ui.w.rep,i=r.indexOf(t);if(i>=0)r.splice(i,1);else if(!(REP_NEG.includes(t)&&r.filter(x=>REP_NEG.includes(x)).length>=3))r.push(t);render('same');break}
 case 'wsave':{const gi=$('.gadd');if(gi&&commitGadd(gi,false,true)===false)break;const mi=$('.madd');if(mi)commitMadd(mi,false,true);const v=nav[nav.length-1],q=P(v.id),w=ui.w;flushDrafts(w.drafts);
  const salt=!w.hold&&w.grade!=null?firstEvalSalt(q):0;
  Object.assign(q,{hold:w.hold,grade:w.hold?null:w.grade,persona:w.hold?null:w.persona,cycle:w.hold?'auto':w.cycle,again:w.hold?null:w.again,memo:w.memo,rep:w.hold?[]:w.rep,priv:w.hold?false:w.priv,rel:w.rel||null,isNew:false,ratedDay:S.day});
  S.firstWrite=false;save();const direct=shelfSec(ui.backSec)&&nav.length===2&&nav[0].v==='shelf'&&nav[1].v==='write';const nwBack=direct&&ui.backSec==='nw';if(nwBack){if(!ui.nwSess)ui.nwSess={ids:newOnes().map(p=>p.id),done:{},last:null};if(!ui.nwSess.ids.includes(q.id))ui.nwSess.ids.unshift(q.id);ui.nwSess.done[q.id]={hold:!!w.hold,salt};ui.nwSess.last=q.id}nav.pop();if(direct){render('back');reopenSec()}else{nav.push({v:'person',id:q.id});render('fade')}if(!nwBack)toast((w.hold?'판정 보류로 저장했어요':'평가를 저장했어요')+saltBit(salt));break}
 case 'call':{const t=el.dataset.t;const row=document.getElementById('r'+id);const sec=ui.sec;
  const doit=()=>{const sk=p.hold?'hold':stage(p).k;const got=t=='전화'?callSalt(p):0;p.contacts.push({day:S.day,t});save();render('same');
   let msg=t=='연락했어요'?'연락을 기록했어요':t+' 기록을 남겼어요'+saltBit(got);
   if(sec==='trim'&&t=='전화'&&got>0){if(sk==='fresh'||sk==='today')msg='전화 기록을 남겼어요 · 소금 +5';else if(sk==='aging')msg='전화 기록을 남겼어요 · 소금 +3';else if(sk==='spoil')msg='전화 기록을 남겼어요 · 소금 +1'}
   toast(msg);if(sec){ui.sec=sec;drawSec()}};
  if(row&&nav[nav.length-1].v=='shelf'&&!sec){row.classList.add('out');setTimeout(doit,matchMedia('(prefers-reduced-motion:reduce)').matches?0:280)}else doit();break}
 case 'gpat':doGesture(id,'pat');break;
 case 'gkkul':doGesture(id,'kkul');break;
 case 'orgtip':toast('2주 연속 쓰담쓰담한 사람이에요. 4주 동안 안 하면 떼요.');break;
 case 'stillok':p.ratedDay=S.day;save();render('same');break;
 case 'hide':sheet(`<h3>냉장고에서 숨길까요?</h3><p>냉장고, 진열대, 아침 장보기에서 빠져요. 진열대 검색으로는 찾을 수 있고, 설정의 숨긴 연락처에서 되돌릴 수 있어요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="hideok" data-id="${id}">숨기기</button></div>`,true);break;
 case 'hideok':p.hidden=true;save();closeSheet();back();toast('냉장고에서 숨겼어요');break;
 case 'del':confirmDel(id);break;
 case 'delok':S.people=S.people.filter(x=>x.id!=id);save();closeSheet();ui.backSec=null;nav=[{v:'shelf'}];render('back');toast('지웠어요');break;
 case 'edit':if(el.dataset.f==='priv'||(el.dataset.f==='cycle'&&p&&p.hold))break;editSheet(id,el.dataset.f);break;
 case 'edx':{const e2=ui.ed,x=el.dataset.x;if(e2.f=='memo'&&el.dataset.f==='rel'){e2.rel=e2.rel===x?null:x;drawEdit();break}if(e2.f=='grade'||e2.f=='persona')e2.val=+x;else if(e2.f=='cycle')e2.val=x=='auto'?'auto':+x;else if(e2.f=='priv')e2.val=!e2.val;else if(e2.f=='rep'){const i=e2.val.indexOf(x);if(i>=0)e2.val.splice(i,1);else if(!(REP_NEG.includes(x)&&e2.val.filter(t=>REP_NEG.includes(t)).length>=3))e2.val.push(x)}else e2.val=e2.val===x?null:x;drawEdit();break}
 case 'edsave':{const e2=ui.ed,q=P(e2.id);if(e2.f==='rel'){closeSheet();break}if(e2.f==='memo'){const gi=$('.gadd');if(gi&&commitGadd(gi,false,true)===false)break;const mi=$('.madd');if(mi)commitMadd(mi,false,true);flushDrafts(e2.drafts);q.memo=e2.val;q.rel=e2.rel||null;save();closeSheet();render('same');toast('저장했어요');break}const salt=e2.f==='grade'&&e2.val!=null?firstEvalSalt(q):0;const prevG=q.grade;q[e2.f]=e2.val;if(e2.f==='grade'&&prevG!==e2.val)q.cycle=DEFC[e2.val];if(e2.f=='grade'||e2.f=='persona')q.ratedDay=S.day;save();closeSheet();render('same');toast('저장했어요'+saltBit(salt));break}
 case 'hsx':{const h=ui.hs;if(el.dataset.f=='hold'){h.hold=!h.hold;if(h.hold){h.grade=null;h.persona=null}}else{h[el.dataset.f]=+el.dataset.x;h.hold=false}drawHold();break}
 case 'pgsheet':holdSheet(id);break;
 case 'hssave':{const q=P(ui.hs.id),hs=ui.hs;const salt=!hs.hold&&hs.grade!=null?firstEvalSalt(q):0;if(hs.hold){Object.assign(q,{hold:true,grade:null,persona:null,again:null,rep:[],priv:false,cycle:'auto',ratedDay:S.day})}else{const was=q.hold,prev=q.grade;Object.assign(q,{hold:false,grade:hs.grade,persona:hs.persona,ratedDay:S.day});if(was||prev!==hs.grade)q.cycle=DEFC[hs.grade]}save();closeSheet();render('same');toast((hs.hold?'판정 보류로 저장했어요':'평가를 저장했어요')+saltBit(salt));break}
 case 'tagp':go({v:'tagPeople',t:el.dataset.t});break;
 case 'tsel':{if(ui._lp)break;tagInit();const t=el.dataset.t;if(ui.tagEdit&&el.dataset.k==='memo'){tagEditMenu(t);break}if(ui.tagEdit&&el.dataset.k==='rep')break;const i=ui.tagSel.indexOf(t);if(i>=0){ui.tagSel.splice(i,1);if(isBirthDecade(t))ui.tagSel=ui.tagSel.filter(x=>!isBirthYear(x)||decadeOfYear(x)!==t)}else{ui.tagSel.push(t);ui.tagScroll=1}save();render('same');break}
 case 'tsearch':{if(!tagMatch().length)break;tagRemember();drawTagSheet();break}
 case 'tx':{tagInit();const tx=el.dataset.t;ui.tagSel=ui.tagSel.filter(t=>t!==tx);if(isBirthDecade(tx))ui.tagSel=ui.tagSel.filter(t=>!isBirthYear(t)||decadeOfYear(t)!==tx);if(!ui.tagSel.length){closeSheet();render('same');break}render('same');drawTagSheet();break}
 case 'tclear':{ui.tagSel=[];closeSheet();render('same');break}
 case 'tcall':{const got=callSalt(p);p.contacts.push({day:S.day,t:'전화'});save();toast('전화 기록을 남겼어요'+saltBit(got));break}
 case 'treclear':S.tagRecent=[];save();render('same');break;
 case 'tcol':ui.tagColor=el.dataset.c;document.querySelectorAll('#sheet-root .tcol').forEach(b=>b.classList.toggle('on',b.dataset.c===ui.tagColor));break;
 case 'maddenter':{const inp=el.closest('.enterwrap')&&el.closest('.enterwrap').querySelector('.madd');if(!inp)break;onTagPage()?commitTagMadd(inp,false):commitMadd(inp,false);break}
 case 'gaddenter':{const inp=el.closest('.enterwrap')&&el.closest('.enterwrap').querySelector('.gadd');if(!inp)break;if(onTagPage()){commitTagGadd(inp,false);break}commitGadd(inp,false);const m=document.querySelector('.madd.fresh');if(m)m.focus();break}
 case 'nameenter':{const btn=document.querySelector('#sheet-root [data-a="trenametok"],#sheet-root [data-a="trenamegok"]');if(btn)btn.click();break}
 case 'tedit':ui.tagEdit=1;render('same');break;
 case 'teditdone':ui.tagEdit=0;render('same');break;
 case 'trenameg':if(el.dataset.g==='생년')break;tagRenameGroup(el.dataset.g);break;
 case 'trenamegok':{const neu=($('#tname').value||'').trim().slice(0,20),key=ui.renameG;if(!neu||key==='생년'||memoGroupList().some(g=>g.key!==key&&(g.name===neu||g.key===neu)))break;const cg=S.tagGroups.find(x=>x.name===key);
  if(cg){const old=cg.name;cg.name=neu;if(S.customTags[old]){S.customTags[neu]=S.customTags[old];delete S.customTags[old]}Object.keys(S.tagMove).forEach(t=>{if(S.tagMove[t]===old)S.tagMove[t]=neu})}else S.groupName[key]=neu;save();closeSheet();render('same');break}
 case 'tmore':if(el.dataset.g==='생년')openGroupColor(el.dataset.g);else groupHold(el.dataset.g);break;
 case 'trecolor':openGroupColor(el.dataset.g);break;
 case 'trecolorsave':{const g=ui.recolorG;const cg=S.tagGroups.find(x=>x.name===g);if(cg)cg.color=ui.tagColor;else S.groupColor[g]=ui.tagColor;save();closeSheet();render('same');break}
 case 'tdelg':{const g=el.dataset.g;if(g==='생년')break;const nm=(memoGroupList().find(x=>x.key===g)||{}).name||g;sheet(`<h3>'${esc(nm)}' 그룹을 지울까요?</h3><p>이 그룹의 태그가 붙은 사람에게서도 빠져요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="tdelgok" data-g="${esc(g)}">지우기</button></div>`,true);break}
 case 'tdelgok':{const g=el.dataset.g;if(g==='생년')break;tagsIn({key:g,base:[]}).concat((GROUPS.find(x=>x[0]===g)||[])[2]||[]).forEach(dropTag);S.tagGroups=S.tagGroups.filter(x=>x.name!==g);delete S.customTags[g];if(!S.groupGone.includes(g))S.groupGone.push(g);save();closeSheet();render('same');break}
 case 'thold':tagHoldMenu(el.dataset.t);break;
 case 'trenamet':if(birthTag(el.dataset.t))break;ui.renameT=el.dataset.t;secSheetWrap(`<div class="sechead"><div class="sectitle"><h3>이름 바꾸기</h3>${SECX}</div></div><div class="tform"><div class="sbody"><label class="inp">태그 이름 (20자까지)${enterWrap(`<input id="tname" maxlength="20" value="${esc(el.dataset.t)}">`,'nameenter')}</label><div class="small" id="tcnt">${[...el.dataset.t].length}/20</div></div><button type="button" class="btn-r" data-a="trenametok">저장</button></div>`);syncEnter();break;
 case 'trenametok':{const neu=($('#tname').value||'').trim().slice(0,20),old=ui.renameT;if(!neu||neu===old||birthTag(old)||isRepTag(neu)||(groupOf(neu)&&neu!==old))break;renameTag(old,neu);save();closeSheet();render('same');break}
 case 'tmerge':if(birthTag(el.dataset.t))break;ui.mergeT=el.dataset.t;secSheetWrap(`<div class="sechead"><div class="sectitle"><h3>다른 태그와 합치기</h3>${SECX}</div></div><div class="seclist">${memoNames().filter(t=>t!==el.dataset.t&&!birthTag(t)).map(t=>`<button type="button" class="srow" data-a="tmergeok" data-t="${esc(t)}">${esc(t)}</button>`).join('')||'<div class="empty">합칠 태그가 없어요</div>'}</div>`);break;
 case 'tmergeok':{if(birthTag(ui.mergeT)||birthTag(el.dataset.t))break;mergeTag(ui.mergeT,el.dataset.t);save();closeSheet();render('same');break}
 case 'tmove':if(birthTag(el.dataset.t))break;ui.moveT=el.dataset.t;secSheetWrap(`<div class="sechead"><div class="sectitle"><h3>다른 그룹으로 옮기기</h3>${SECX}</div></div><div class="seclist">${memoGroupList().filter(g=>g.key!=='생년'&&g.key!==groupOf(el.dataset.t)).map(g=>`<button type="button" class="srow" data-a="tmoveok" data-g="${esc(g.key)}">${esc(g.name)}</button>`).join('')}</div>`);break;
 case 'tmoveok':{const t=ui.moveT,g=el.dataset.g;if(birthTag(t)||g==='생년')break;const og=groupOf(t);if(og&&S.customTags[og])S.customTags[og]=S.customTags[og].filter(x=>x!==t);S.tagMove[t]=g;S.customTags[g]=S.customTags[g]||[];if(!S.customTags[g].includes(t))S.customTags[g].push(t);if(S.tagGone.includes(t))S.tagGone=S.tagGone.filter(x=>x!==t);save();closeSheet();const nm=(memoGroupList().find(x=>x.key===g)||{}).name||g;render('same');toast("'"+nm+"' 그룹으로 옮겼어요.");break}
 case 'tdel':if(birthTag(el.dataset.t))break;sheet(`<h3>'${esc(el.dataset.t)}' 태그를 지울까요?</h3><p>이 태그가 붙은 사람에게서도 빠져요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="tdelok" data-t="${esc(el.dataset.t)}">지우기</button></div>`,true);break;
 case 'tdelok':if(birthTag(el.dataset.t))break;dropTag(el.dataset.t);save();closeSheet();render('same');break;
 case 'newmore':ui.newAll=true;render('same');break;
 case 'fall':{ui.ff={st:[],gr:[],tg:[]};render('same');break}
 case 'fq':{ui.ff=ui.ff||{st:[],gr:[],tg:[]};const f=ui.ff,k=el.dataset.k,x=el.dataset.x,i=f[k].indexOf(x);f[k]=i>=0?[]:[x];render('same');break}
 case 'accept':S.accepted=true;S.reopen=false;save();render('same');break;
 case 'invite':toast('테스트용 예시: 실제로 보내지 않아요');break;
 case 'pubtog':if(S.pub){S.pub=false;save();render('same')}else sheet(`<h3>내 판정서를 공개할까요?</h3><p>연락처에 저장한 사용자 누구나 볼 수 있어요.<br>대표 등급·대표 성격·평판 태그만 보이고 누가 어떻게 평가했는지는 안 보여요.<br>누가 봤는지 알리지 않아요.<br>끄면 바로 안 보이고, 판정서를 닫으면 공개가 꺼져요.</p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="pubok">공개하기</button></div>`,true);break;
 case 'pubok':S.pub=true;save();closeSheet();render('same');break;
 case 'pubv':go({v:'pubVerdict'});break;
 case 'closev':sheet(`<h3>판정서를 닫을까요?</h3><p>지금까지 모인 결과가 나에게도 보이지 않고 새 평가도 모이지 않아요. 다시 열면 평가자들이 남긴 예전 평가까지 모두 다시 모여요<br><span class="warn">지난 판정서도 함께 지워져요</span></p><div class="dbtn"><button data-a="sclose2">취소</button><button class="r" data-a="closeok">닫기</button></div>`,true);break;
 case 'closeok':S.accepted=false;S.pub=false;S.reopen=true;save();closeSheet();render('same');break;
 case 't':{const x=el.dataset.x;if(x=='1'||x=='7'){for(let i=0;i<+x;i++){S.day++;morning()}save();closeSheet();render('same');toast(mdw(S.day)+'로 넘어갔어요')}
  if(x=='seed'){seed();closeSheet();nav=[{v:'shelf'}];render('fade');toast('예시 데이터를 넣었어요')}
  if(x=='reset'){localStorage.removeItem(KEY);S=blank();save();closeSheet();nav=[{v:'shelf'}];render('fade');toast('초기화했어요')}
  if(x=='vn'){S.verdictN=S.verdictN>=5?3:7;save();testMenu();render('same')}
  if(x=='newc'){const n=['남궁민 과장','도현우 차장','변소라 대리'][S.seq%3];const np=mk({name:n,phone:'010-****-'+(2000+S.seq*53%7000),isNew:true,addedDay:S.day,ratedDay:null});S.people.push(np);save();closeSheet();ui.fresh=np.id;tab('shelf');setTimeout(()=>ui.fresh=null,500)}break}
 }});

/* v7 제스처 */
function doGesture(id,k){const p=P(id);if(!p||p.hold)return;const z=document.querySelector('.gz[data-gid="'+id+'"]');
 if(z){z.classList.remove('r-pat','r-kkul');void z.offsetWidth;z.classList.add('r-'+k);clearTimeout(z._t);z._t=setTimeout(()=>z.classList.remove('r-'+k),k=='pat'?6000:5900)}
 if(!S.gintro){S.gintro=1;document.querySelectorAll('.gintro,.gh').forEach(x=>x.remove())}
 if(typeof flyScatter==='function')flyScatter()
 const t=S.day,arr=k=='pat'?(p.pats=p.pats||[]):(p.kkul=p.kkul||[]);let ok=!arr.includes(t);if(k=='kkul'&&arr.filter(d=>t-d<7&&d<=t).length>=3)ok=false;
 if(ok){arr.push(t);toast(k=='pat'?'쓰담쓰담이 오늘 한 번 기록되었어요':'꿀밤 콩콩이 오늘 한 번 기록되었어요')}save()}
(function(){let st=null,lastTap=0,lastId=null;
 document.addEventListener('pointerdown',e=>{const hold=e.target.closest('.tpill[data-k="memo"], .tgh');if(hold&&!e.target.closest('.tga,.tschip,.t7more')&&!(hold.classList.contains('tpill')&&isBirthYear(hold.dataset.t))){const x0=e.clientX,y0=e.clientY;let kill=false;const timer=setTimeout(()=>{kill=true;ui._lp=1;if(hold.classList.contains('tpill'))tagHoldMenu(hold.dataset.t);else if(hold.dataset.g)groupHold(hold.dataset.g)},550);
  const stop=ev=>{if(ev&&ev.type==='pointermove'&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<8)return;clearTimeout(timer);hold.removeEventListener('pointermove',stop);hold.removeEventListener('pointerup',stop);hold.removeEventListener('pointercancel',stop)};
  hold.addEventListener('pointermove',stop);hold.addEventListener('pointerup',stop);hold.addEventListener('pointercancel',stop)}
 const z=e.target.closest('.gz[data-gid]');if(!z||e.target.closest('.stampbtn,.sr'))return;st={z,id:z.dataset.gid,x0:e.clientX,y0:e.clientY,lx:e.clientX,ly:e.clientY,dx:0,dy:0,vx:null,vy:null,ch:0,tr:0,t0:Date.now(),mode:null,moved:false}},{passive:true});
 document.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x0,dy=e.clientY-st.y0;
  if(Math.hypot(dx,dy)>6)st.moved=true;
  const mx=e.clientX-st.lx,my=e.clientY-st.ly,seg=Math.hypot(mx,my);if(seg<3)return;st.tr+=seg;st.lx=e.clientX;st.ly=e.clientY;
  const sx=Math.abs(mx)>=2?Math.sign(mx):0,sy=Math.abs(my)>=2?Math.sign(my):0;let rev=false;
  if(sx&&st.dx&&sx!=st.dx)rev=true;if(sy&&st.dy&&sy!=st.dy)rev=true;
  if(st.vx!=null){const c=(mx*st.vx+my*st.vy)/(seg*Math.hypot(st.vx,st.vy));if(c<-0.5)rev=true}
  if(rev)st.ch++;if(sx)st.dx=sx;if(sy)st.dy=sy;st.vx=mx;st.vy=my;
  if(st.ch>=2&&st.tr>=80&&Date.now()-st.t0<=1200&&!st.done){st.done=1;doGesture(st.id,'pat')}},{passive:true});
 document.addEventListener('pointerup',e=>{if(!st)return;const s=st;st=null;if(s.moved)return;const n=Date.now();
  if(lastId==s.id&&n-lastTap<=300){lastTap=0;doGesture(s.id,'kkul')}else{lastTap=n;lastId=s.id}});
 document.addEventListener('pointercancel',()=>st=null);})();
document.addEventListener('keydown',e=>{const inp=e.target;if(inp&&inp.id==='tname'&&e.key==='Enter'){e.preventDefault();const b=inp.closest('.enterwrap')&&inp.closest('.enterwrap').querySelector('.enterbtn');if(b)b.click();return}if(inp&&inp.classList&&inp.classList.contains('gadd')){if(e.key==='Enter'){e.preventDefault();if(onTagPage())commitTagGadd(inp,false);else{commitGadd(inp,false);const m=document.querySelector('.madd.fresh');if(m)m.focus()}}else if(e.key==='Escape'){e.preventDefault();onTagPage()?commitTagGadd(inp,true):commitGadd(inp,true)}return}if(inp&&inp.classList&&inp.classList.contains('madd')){if(e.key==='Enter'){e.preventDefault();if(inp._eatEnter){inp._eatEnter=0;return}onTagPage()?commitTagMadd(inp,false):commitMadd(inp,false)}else if(e.key==='Escape'){e.preventDefault();onTagPage()?commitTagMadd(inp,true):commitMadd(inp,true)}return}if(e.key!='Escape'||!document.querySelector('.secsheet'))return;e.preventDefault();closeSheet()});
document.addEventListener('focusout',e=>{const t=e.target;if(!t||!t.classList)return;if(t.classList.contains('gadd')){const to=e.relatedTarget;if(to&&to.closest&&to.closest('[data-a="edsave"],[data-a="wsave"],.madd,.enterbtn'))return;onTagPage()?commitTagGadd(t,false):commitGadd(t,false);return}if(t.classList.contains('madd')){const to=e.relatedTarget;if(to&&to.closest&&to.closest('.enterbtn'))return;onTagPage()?commitTagMadd(t,false):commitMadd(t,false)}});
document.addEventListener('pointerdown',e=>{const enter=e.target.closest&&e.target.closest('.enterbtn');if(enter){e.preventDefault();return}const save=e.target.closest&&e.target.closest('[data-a="edsave"],[data-a="wsave"]');if(!save||save.disabled||!document.querySelector('.gadd,.madd'))return;e.preventDefault()},true);
addEventListener('resize',()=>{fitStall();fitFridge()});
addEventListener('orientationchange',()=>{fitStall();fitFridge()});
function maybeLanding(){
 if(window.__landed)return;
 let seen=false;try{seen=sessionStorage.getItem('yjp-landed')==='1'}catch(e){}
 if(seen){window.__landed=1;return}
 if(!$('.stall'))return;
 window.__landed=1;try{sessionStorage.setItem('yjp-landed','1')}catch(e){}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const land=document.createElement('div');
 land.id='land';land.className='land';land.tabIndex=0;land.setAttribute('role','button');
 land.setAttribute('aria-label','등급으로 관리하는 내 인맥. 탭하면 진열대로 넘어갑니다');
 land.innerHTML='<div class="land-bg"></div><img class="land-awn px" alt="" width="376" height="60" draggable="false" src="art/awning.png" srcset="art/awning.png 1x, art/awning@2x.png 2x, art/awning@3x.png 3x"><i class="land-str"></i><i class="land-str"></i><img class="land-sign px" alt="" width="264" height="76" draggable="false" src="art/sign-land.png"><p class="land-copy">등급으로 관리하는 내 인맥</p>';
 document.body.appendChild(land);
 document.documentElement.classList.add('landing');
 const app=$('#app');if(app)app.setAttribute('aria-hidden','true');
 const awn=land.querySelector('.land-awn'),sg=land.querySelector('.land-sign'),strs=[...land.querySelectorAll('.land-str')],bg=land.querySelector('.land-bg'),copy=land.querySelector('.land-copy');
 const rnd=v=>Math.round(v);
 const geo=()=>{const stall=$('.stall');if(!stall)return null;const sr=stall.getBoundingClientRect();if(!sr.width)return null;const s=sr.width/376;
  const end={x:sr.left+122*s,y:sr.top+63*s,w:132*s,h:38*s};
  const start={x:end.x-66*s,y:end.y+48*s,w:end.w*2,h:end.h*2};
  return {s,start,end,as:{x:sr.left,y:sr.top+33*s,w:sr.width,h:60*s},ae:{x:sr.left,y:sr.top,w:sr.width,h:60*s}}};
 const paint=(o,k)=>{
  const x=o.start.x+(o.end.x-o.start.x)*k,y=o.start.y+(o.end.y-o.start.y)*k,w=o.start.w+(o.end.w-o.start.w)*k,h=o.start.h+(o.end.h-o.start.h)*k;
  sg.style.left=rnd(x)+'px';sg.style.top=rnd(y)+'px';sg.style.width=rnd(w)+'px';sg.style.height=rnd(h)+'px';
  const mul=w/132,len=9*mul,sw=Math.max(1,rnd(2*o.s));
  [18,112].forEach((lx,i)=>{const el=strs[i];el.style.left=rnd(x+lx*mul)+'px';el.style.top=rnd(y-len)+'px';el.style.height=Math.max(1,rnd(len))+'px';el.style.width=sw+'px'});
  awn.style.left=rnd(o.as.x)+'px';awn.style.top=rnd(o.as.y+(o.ae.y-o.as.y)*k)+'px';awn.style.width=rnd(o.as.w)+'px';awn.style.height=rnd(o.as.h)+'px';
  if(k===0)copy.style.top=rnd(o.start.y+o.start.h+28*o.s)+'px'};
 const layout=k=>{const o=geo();if(o)paint(o,reduce?0:k);return o};
 let raf=0,timer=0,running=false,done=false;
 const close=()=>{if(done)return;done=true;cancelAnimationFrame(raf);clearTimeout(timer);removeEventListener('resize',onResize);
  document.documentElement.classList.remove('landing');land.remove();const a=$('#app');if(a)a.removeAttribute('aria-hidden')};
 const frame=k=>{layout(k);if(!reduce){bg.style.opacity=String(1-k);copy.style.opacity=String(Math.max(0,1-k*2.2))}};
 const run=()=>{if(running||done)return;running=true;clearTimeout(timer);
  if(reduce){document.documentElement.classList.remove('landing');land.classList.add('out');timer=setTimeout(close,320);return}
  const t0=performance.now();
  const step=now=>{const k=Math.min(1,(now-t0)/1200);frame(1-Math.pow(1-k,3));if(k<1)raf=requestAnimationFrame(step);else close()};
  raf=requestAnimationFrame(step)};
 const skip=()=>{if(done)return;if(!running){run();return}if(reduce){close();return}cancelAnimationFrame(raf);frame(1);close()};
 function onResize(){if(!running&&!done)layout(0)}
 land.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();skip()});
 land.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();skip()}});
 addEventListener('resize',onResize);
 layout(0);requestAnimationFrame(()=>{if(!running&&!done)layout(0)});
 try{land.focus({preventScroll:true})}catch(e){}
 timer=setTimeout(run,1500)}
const had=localStorage.getItem(KEY);load();if(!had)seed();render('fade');
if(location.hash=='#test')testMenu();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
maybeLanding();
