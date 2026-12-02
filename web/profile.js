'use strict';

const PROFILE_LEVELS=[
 {xp:0,title:'p010'}, {xp:75,title:'p011'}, {xp:200,title:'p012'},
 {xp:400,title:'p013'}, {xp:700,title:'p014'}, {xp:1050,title:'p015'},
 {xp:1500,title:'p016'}, {xp:1950,title:'p017'}, {xp:2400,title:'p018'}
];

function getProfile(){
 const records=Battle.profileStats();
 const completed=new Set(progress);
 const both=(first,second)=>completed.has(first-1)&&completed.has(second-1);
 const distinctWins=Object.keys(records.bestByTask).length;
 const battleXP=Object.values(records.bestByTask).reduce((sum,level)=>sum+BATTLE_LEVELS[level].xp,0);
 const lessonXP=missionXP(),xp=lessonXP+battleXP;
 const index=PROFILE_LEVELS.findLastIndex(level=>level.xp<=xp);
 const level=PROFILE_LEVELS[index],next=PROFILE_LEVELS[index+1];
 const foundations=MISSIONS.slice(0,12).every((_,mission)=>completed.has(mission));
 const advancedWins=BATTLE_TASKS.filter(task=>task.advanced).every(task=>records.bestByTask[task.id]);
 const lessons=[
  ['🌱','m085','p030',completed.size>=1],
  ['🧩','m084','p031',completed.size>=6],
  ['🏆','m083','p032',foundations],
  ['⏳','p033','p034',both(13,14)],
  ['📋','p035','p036',both(15,16)],
  ['📡','p037','p038',both(17,18)],
  ['🤖','p039','p040',both(19,20)],
  ['🎓','p041','p042',completed.size===MISSIONS.length]
 ];
 const battles=[
  ['⚔','p043','p044',records.wins>=1],
  ['🥇','p045','p046',records.wins>=5],
  ['🌟','p047','p048',records.wins>=10],
  ['🧭','p049','p050',distinctWins>=3],
  ['🎯','p051','p052',records.expertWon],
  ['✧','p053','p054',records.customWon],
  ['◈','p055','p056',advancedWins]
 ];
 return {xp,lessonXP,battleXP,index,level,next,records,lessons,battles};
}

function renderAchievements(cards){
 return cards.map(([symbol,name,criteria,earned])=>`<li class="profile-achievement ${earned?'earned':''}">
  <span class="profile-medal" aria-hidden="true">${symbol}</span>
  <div><strong>${tr(name)}</strong><p>${tr(criteria)}</p><span class="profile-status">${tr(earned?'p019':'p020')}</span></div>
 </li>`).join('');
}

function showProfile(){
 const {xp,lessonXP,battleXP,index,level,next,records,lessons,battles}=getProfile();
 const earned=[...lessons,...battles].filter(card=>card[3]).length;
 const progressBar=next?`<progress class="profile-meter" value="${xp-level.xp}" max="${next.xp-level.xp}" aria-label="${tr('p021')}"></progress>
  <p class="profile-next">${tr('p022',[next.xp-xp,tr(next.title)])}</p>`:`<p class="profile-next">${tr('p023')}</p>`;
 showModal(`<div class="profile-dialog">
  <h2>${tr('p001')}</h2>
  <div class="profile-rank">
   <div class="profile-level-icon" aria-hidden="true">${index+1}</div>
   <div><span>${tr('p002',[index+1])}</span><h3>${tr(level.title)}</h3><span>${xp} XP</span></div>
   ${progressBar}
  </div>
  <dl class="profile-stats">
   <div><dt>${tr('m010')}</dt><dd>${progress.length}/${MISSIONS.length}</dd></div>
   <div><dt>${tr('p024')}</dt><dd>${records.wins}</dd></div>
   <div><dt>${tr('p025')}</dt><dd>${earned}/${lessons.length+battles.length}</dd></div>
  </dl>
  <p class="profile-xp">${tr('p026',[lessonXP,battleXP])}</p>
  <p class="profile-xp">${tr('p027',[BATTLE_LEVELS.easy.xp,BATTLE_LEVELS.normal.xp,BATTLE_LEVELS.hard.xp])}</p>
  <section><h3>${tr('p028')}</h3><ul class="profile-achievement-grid">${renderAchievements(lessons)}</ul></section>
  <section><h3>${tr('p029')}</h3><ul class="profile-achievement-grid">${renderAchievements(battles)}</ul></section>
  <p class="info-note">${tr('m087')}</p>
 </div>`);
}

onProgressChange=()=>{
 const {index,level,xp}=getProfile();
 $('xp').textContent=xp;
 const button=$('profileBtn');
 button.textContent=tr('p003',[index+1]);
 button.title=tr('p004',[index+1,tr(level.title)]);
 button.setAttribute('aria-label',button.title);
};
$('profileBtn').onclick=showProfile;
onProgressChange();
