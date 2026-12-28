/* TIME:CODE PARTY. Локальная игра; никаких сетевых запросов или хранения имён. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleInfo={
 mafia:{title:'Мафия · саботажник эфира',desc:'Ты в тайной команде. Ночью выбирайте, кого снять с эфира. Днём делай вид, что спасаешь выпуск.'},
 editor:{title:'Главред · комиссар',desc:'Ты за редакцию. Ночью проверяешь одного участника: саботажник он или нет. Не раскрой себя раньше времени.'},
 tech:{title:'Доктор · техдир',desc:'Ты за редакцию. Каждую ночь страхуешь одного игрока: если мафия выбрала его, он остаётся в эфире. Можно спасти себя.'},
 reporter:{title:'Скандальный корреспондент',desc:'Ты за редакцию. Ночью выбираешь другого игрока: завтра он обсуждает, но не голосует.'},
 crew:{title:'Мирный · редакция',desc:'Ночью спишь. Днём ищешь саботажников, обсуждаешь и голосуешь. Твоя задача — довести новогодний эфир до конца.'}
};
const jokes={
 night:['Редакция уснула. Монтажёр наконец закрыл проект. Даже чайник перестал шуметь.','В студии погас свет. Кто не успел сделать резервную копию — сочувствуем.','Ночь. По коридору ходит только тот, кто сказал «я буквально на пять минут».','Смена закончена. Титры не готовы, но сейчас это не ваша проблема.'],
 mafia:['Саботажники, откройте глаза. Время творчески испортить программу. Молча договоритесь, кого убрать из эфира, и покажите ведущему.','Мафия просыпается. У вас ровно один шанс испортить чужой рабочий день. Выберите участника и покажите ведущему.','Саботажники, у вас вечерняя планёрка. Без лишних слов выберите, кого отправить с эфира на диван.'],
 editor:['Главред, откройте глаза. У вас фактчекинг: укажите на одного подозреваемого. Ведущий покажет результат молча.','Просыпается главред. Не верьте красивым подводкам: проверьте одного участника.','Главред, внимание. Кто-то слишком уверенно говорил «это согласовано». Проверьте одного человека.'],
 tech:['Техдир, откройте глаза! У вас одна запасная линия эфира. Выберите, кого подстраховать сегодня. Можно себя.','Техдир просыпается. У нас есть резервный канал, и он способен спасти одного участника. Укажите на него.','Просыпается техдир. Героически спасаем эфир — выберите одного человека для страховки.'],
 reporter:['Скандальный корреспондент, открывайте глаза. Редакция выделила вам одну сенсацию на ночь: выберите, чей голос завтра останется за кадром.','Просыпается скандальный корреспондент. У одного героя вашей будущей публикации завтра не будет права голоса. Укажите на него.','Корреспондент, ваша рубрика «Без комментариев» в эфире. Выберите одного игрока, который завтра обсуждает, но не голосует.'],
 muted:['Экстренное сообщение! У [ИМЯ] временно отключён микрофон для голосования. Говорить и спорить можно, голосовать сегодня нельзя.','Из протокола голосования выпал один голос: [ИМЯ]. Версия пресс-службы — творческая командировка в отдел мандаринов. Обсуждение разрешено.','В редакции новый регламент: [ИМЯ] сегодня участвует в расследовании, но не отдаёт голос. Документ, разумеется, никто не читал.'],
 dawn:['Доброе утро, редакция! Налейте чай, откройте глаза. Проверяем, что случилось с ночным эфиром.','Режиссёр дал команду «мотор». Просыпаемся. Подозрительно, но камера пока работает.','Утренний выпуск. Откройте глаза: ночь прошла не без приключений.'],
 discuss:['Итак, кто здесь изображает невинного стажёра? У каждого есть право на аргумент. Обсуждаем, без личных выпадов!','На редакционной планёрке начинается любимое: все всё знают, но у каждого своя версия. Ищем саботажников.','Редакция, готовим расследование. Не путайте уверенный голос с убедительным доказательством.'],
 vote:['Переходим к голосованию. Это не опрос «какой мандарин вкуснее»: каждый голос важен.','Внимание, редакционный совет! Каждый участник называет одного подозреваемого. Сайт считает голоса.','Камера, мотор, голосуем. Без подглядывания в сценарий соседей.'],
 tie:['Два режиссёра — три версии монтажа. Голоса разделились! Обсуждаем только лидеров и голосуем ещё раз.','Редакция не смогла определиться. У нас ничья, как у двух ведущих за последний мандарин. Переголосуем.'],
 safe:['Никого не сняли с эфира. Резервный канал сработал — техдир сегодня явно заслуживает чай с печеньем.','Ночная попытка сорвать выпуск провалилась. В эфире все! Технический отдел загадочно молчит.'],
 out:['Сегодня из эфира выбывает','Редакция ищет замену в студии. Из эфира выбывает','Срочное изменение в эфирном листе: выбывает']
};
Object.assign(jokes,window.TC_MAFIA_LINES||{});
let scriptOffset=Math.floor(Math.random()*10);
const pick=(xs,r=1)=>xs[(r-1+scriptOffset)%xs.length];
const namedLine=(key,name,r,fallback)=>jokes[key]?pick(jokes[key],r).replace(/\[ИМЯ\]/g,()=>name):fallback;
function shuffle(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function makeState(names,rng=Math.random){
 const mafia=names.length<=6?1:2;
 const special=['editor','tech',...(names.length>=7?['reporter']:[])];
 const deck=shuffle([...Array(mafia).fill('mafia'),...special,...Array(names.length-mafia-special.length).fill('crew')],rng);
 return {phase:'intro',players:names.map((name,i)=>({name,role:deck[i],alive:true})),round:1,dealer:0,shown:false,target:null,shield:null,silenceTarget:null,mutedPlayer:null,check:null,checkShown:false,nightOut:null,dayOut:null,ballot:[],voters:[],voter:0,candidates:[],runoff:false,tied:[],winner:null,logs:[],noElim:false};
}
const alive=s=>s.players.map((p,i)=>p.alive?i:-1).filter(i=>i>=0);
const team=s=>alive(s).filter(i=>s.players[i].role==='mafia');
const eligible=(s,r)=>alive(s).some(i=>s.players[i].role===r);
const win=s=>team(s).length===0?'crew':team(s).length>=alive(s).length-team(s).length?'mafia':null;
function checkWin(s){const w=win(s);if(w){s.winner=w;s.phase='end';return true}return false}
function beginNight(s){s.phase='night';s.target=null;s.shield=null;s.silenceTarget=null;s.mutedPlayer=null;s.check=null;s.checkShown=false;s.nightOut=null;s.dayOut=null;s.noElim=false;s.ballot=[];s.runoff=false;s.tied=[]}
function afterMafia(s){if(eligible(s,'editor'))s.phase='check';else afterCheck(s)}
function afterCheck(s){s.checkShown=false;if(eligible(s,'tech'))s.phase='protect';else afterProtect(s)}
function reporterTargets(s){return alive(s).filter(i=>s.players[i].role!=='reporter')}
function afterProtect(s){if(eligible(s,'reporter')&&reporterTargets(s).length)s.phase='report';else resolveNight(s)}
function resolveNight(s){s.nightOut=s.target!==null&&s.target!==s.shield?s.target:null;if(s.nightOut!==null){s.players[s.nightOut].alive=false;s.logs.push({round:s.round,when:'Ночь',player:s.nightOut})}s.mutedPlayer=s.silenceTarget!==null&&s.players[s.silenceTarget]?.alive?s.silenceTarget:null;s.winner=null;s.phase='dawn'}
function beginVote(s,runoff=false){s.runoff=runoff;s.ballot=[];s.voters=alive(s).filter(i=>i!==s.mutedPlayer);s.voter=0;s.candidates=runoff?s.tied.filter(i=>s.players[i].alive):alive(s);s.phase='vote'}
function countVote(s){const counts=new Map();s.candidates.forEach(i=>counts.set(i,0));s.ballot.forEach(i=>{if(counts.has(i))counts.set(i,counts.get(i)+1)});const top=Math.max(...counts.values()),leaders=[...counts].filter(x=>x[1]===top).map(x=>x[0]);s.tally=[...counts].sort((a,b)=>b[1]-a[1]);if(leaders.length>1&&!s.runoff){s.tied=leaders;s.phase='tie';return}if(leaders.length!==1){s.dayOut=null;s.noElim=true;s.phase='result';return}s.dayOut=leaders[0];s.players[s.dayOut].alive=false;s.logs.push({round:s.round,when:'День',player:s.dayOut});s.noElim=false;s.phase='result'}
function vote(s,i){if(s.phase!=='vote'||!s.candidates.includes(i)||i===s.voters[s.voter])return false;s.ballot.push(i);s.voter++;if(s.voter>=s.voters.length)countVote(s);return true}
let state=null,count=7,setupNames='',error='',selected=null,confirmReset=false,discussionDeadline=0,discussionTimer=null,roleTimer=null,roleDeadline=0,repaint=null;
const shortRoles={mafia:'Ночью выбирай, кого снять с эфира.',editor:'Ночью проверяй одного игрока.',tech:'Ночью страхуй одного игрока.',reporter:'Ты за редакцию. Ночью лиши другого игрока голоса на день.',crew:'Днём вычисляй саботажников.'};
const cues=['mafia_intro','night','mafia_shot','morning','investigation','rescue','voting','elimination','crew_win','mafia_win','reporter'];
const cueNames=['Заставка','Ночь','Оркестровый удар','Утро','Проверка','Спасение','Голосование','Выбывание','Победа редакции','Победа мафии','Скандальный корреспондент'];
const builtInSounds=Object.fromEntries(cues.map(k=>[k,{url:'audio/'+k+'.mp3?v=4',name:k+'.mp3',builtIn:true}]));
let soundFiles={...builtInSounds},sound=null,soundKey='',soundGeneration=0,muted=false,soundStatus='Все 11 отбивок готовы.',soundOpen=false;
function showSoundStatus(message){soundStatus=message;const e=document.getElementById('mfSoundStatus');if(e)e.textContent=message}
function stopSound(){soundGeneration++;if(sound){sound.pause();sound.remove?.();sound=null}soundKey='';showSoundStatus('Звук готов.')}
function playCue(key,loop=false,next=[]){
 if(muted)return;if(loop&&soundKey===key&&sound&&!sound.paused)return;stopSound();if(!soundFiles[key]){if(next.length)playCue(next[0],false,next.slice(1));return}
 const a=new Audio(soundFiles[key].url),generation=soundGeneration;sound=a;soundKey=key;a.volume=loop?.30:.67;a.loop=loop;a.id='mfAudioPlayback';a.hidden=true;document.body.appendChild(a);
 a.addEventListener('ended',()=>{if(generation!==soundGeneration)return;if(next.length)playCue(next[0],false,next.slice(1));else stopSound()});
 a.addEventListener('error',()=>{if(generation===soundGeneration)showSoundStatus('Не удалось загрузить '+key+'.')});
 a.play().then(()=>{if(generation===soundGeneration)showSoundStatus('Сейчас звучит: '+cueNames[cues.indexOf(key)]+'.')}).catch(()=>{if(generation===soundGeneration)showSoundStatus('Не удалось включить '+key+'. Проверьте настройки звука.')});
}
function cuePhase(before,after){if(before===after)return;if(after==='intro')playCue('mafia_intro');else if(after==='night')playCue('night',true);else if(after==='mafia'||after==='protect'){if(soundKey!=='night')playCue('night',true)}else if(after==='report'){if(soundFiles.reporter)playCue('reporter');else if(soundKey!=='night')playCue('night',true)}else if(after==='check')playCue('investigation');else if(after==='checkResult'){}else if(after==='dawn')playCue('mafia_shot',false,state.nightOut===null?['rescue','morning']:['morning']);else if(after==='vote')playCue('voting',true);else if(after==='result'){if(state.noElim)stopSound();else playCue('elimination')}else if(after==='end')playCue(state.winner==='crew'?'crew_win':'mafia_win');else if(after==='tie'||after==='discussion'||after==='setup'||after==='deal')stopSound()}
function soundSetup(){return '<details class="setup" id="mfSoundSetup" '+(soundOpen?'open':'')+'><summary>Звук игры · '+Object.keys(soundFiles).length+' / '+cues.length+'</summary><p class="quiet">Все 11 отбивок из предоставленной музыки уже подключены: нажмите на любое название для проверки. При необходимости можно заменить отдельные файлы локально; после обновления вернутся встроенные.</p><input type="file" id="mfSoundFiles" class="file" multiple accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"><div class="actions">'+button('pickSounds','Заменить звуки')+button('stopPreview','Остановить звук')+button('mute',muted?'Включить звук':'Выключить звук')+'</div><div class="song-list">'+cues.map((k,i)=>'<button type="button" class="song-slot '+(soundFiles[k]?'loaded':'')+'" data-mafia="previewSound" data-value="'+k+'"><b>▶ '+cueNames[i]+'</b><span>'+esc(soundFiles[k]?.name||k+'.mp3')+'</span></button>').join('')+'</div><p class="status" id="mfSoundStatus" role="status">'+esc(soundStatus)+'</p></details>'}
function loadSounds(files){let n=0;for(const f of files){let key=f.name.replace(/\.[^.]+$/,'').toLowerCase();if(!cues.includes(key))continue;if(soundFiles[key]&&!soundFiles[key].builtIn)URL.revokeObjectURL(soundFiles[key].url);soundFiles[key]={url:URL.createObjectURL(f),name:f.name};n++}soundStatus=n?'Добавлено файлов: '+n+'.':'Имена файлов не совпали с указанными. Проверьте названия.';soundOpen=true;repaint?.()}
function clearRoleTimer(){if(roleTimer){clearInterval(roleTimer);roleTimer=null}roleDeadline=0}
function endRole(){if(!state||state.phase!=='deal'||!state.shown)return;clearRoleTimer();state.shown=false;state.dealer++;if(state.dealer>=state.players.length)state.phase='readyNight';repaint?.()}
function paintRole(){if(!state||state.phase!=='deal'||!state.shown)return;const left=Math.max(0,Math.ceil((roleDeadline-Date.now())/1000));const el=document.getElementById('mfRoleCountdown');if(el)el.textContent=left+' сек.';if(left===0)endRole()}

const button=(a,t,c='',val='')=>'<button type="button" class="btn '+c+'" data-mafia="'+a+'"'+(val!==''?' data-value="'+esc(val)+'"':'')+'>'+esc(t)+'</button>';
const say=t=>'<section class="mf-say"><p class="eyebrow">Дмитрий Витальевич, читаем вслух</p><p>'+esc(t)+'</p></section>';
const controls=(...buttons)=>'<div class="actions mf-actions">'+buttons.join('')+'</div>';
const title=(name,caption='')=>'<h2>'+esc(name)+'</h2>'+(caption?'<p class="quiet">'+esc(caption)+'</p>':'');
const roleTitle=i=>roleInfo[state.players[i].role].title;
function players(){return '<div class="mf-roster">'+state.players.map((p,i)=>'<span class="mf-player '+(p.alive?'':'out')+'">'+esc(p.name)+(p.alive?(i===state.mutedPlayer?' · без голоса':''):' · снят с эфира')+'</span>').join('')+'</div>'}
function targetGrid(ids,action,marked=null){return '<div class="mf-targets">'+ids.map(i=>button(action,state.players[i].name,i===marked?'primary':'',String(i))).join('')+'</div>'}
function selection(label,ids){return title(label,'Ведущий выбирает имя после жеста игрока. Не произносите выбор вслух.')+targetGrid(ids,'select',selected)+controls(button('confirm','Подтвердить выбор','primary'))}
function status(){return '<div class="mf-status"><span>В эфире <b>'+alive(state).length+' / '+state.players.length+'</b></span><span>Раунд <b>'+state.round+'</b></span><span>Мафия <b>'+team(state).length+'</b></span></div>'}
function tally(){return state.tally?'<div class="mf-tally">'+state.tally.map(([i,n])=>'<span>'+esc(state.players[i].name)+' <b>'+n+'</b></span>').join('')+'</div>':''}
function render(){
 if(!state)return '<div class="mf-intro"><div class="mf-cover" role="img" aria-label="Ночная телевизионная аппаратная"></div><div class="playbox">'+title('В эфире что-то пошло не так','Игра для 5–10 участников. Сайт распределяет роли случайно и ведёт все этапы.')+say(jokes.intro?pick(jokes.intro):'Внимание, редакция! Кто-то решил сорвать новогодний эфир. Разберёмся, кто тут пишет сценарий с подвохом!')+'<label class="mf-label">Сколько человек играет? (Без ведущего)</label><div class="mf-targets">'+[5,6,7,8,9,10].map(n=>button('count',String(n),count===n?'primary':'',String(n))).join('')+'</div><details class="setup"><summary>Указать имена игроков (необязательно)</summary><p class="quiet">По одному имени на строку. Иначе сайт пронумерует игроков.</p><textarea id="mfNames" rows="5" spellcheck="false" placeholder="Игрок 1\nИгрок 2…">'+esc(setupNames)+'</textarea></details><p class="quiet">Для '+count+' игроков: '+(count<=6?'1 саботажник':'2 саботажника')+', главред, доктор'+(count>=7?', скандальный корреспондент':'')+' и '+(count-(count<=6?1:2)-2-(count>=7?1:0))+' мирных журналистов.</p><p class="status" id="mfError" role="alert">'+esc(error)+'</p>'+controls(button('start','Начать игру · '+count+' игроков','primary'))+'</div></div>'+soundSetup();
 const s=state,r=s.round;let body='';
 if(s.phase==='intro')body=title('Секретные роли','На время раздачи ролей отключите дублирование экрана на телевизор или поверните устройство к одному игроку.')+say('Каждый получит личную роль. Подглядывать запрещено — даже если вы оператор и привыкли видеть всё. Передаём устройство по очереди. Роль видна 5 секунд, потом исчезает автоматически. Ночью мафия выбирает, кого снять с эфира, главред проверяет игрока, техдир страхует одного. '+(s.players.some(p=>p.role==='reporter')?'Корреспондент ночью выбирает другого игрока, который завтра не голосует, но обсуждает и может быть выбран остальными. ':'')+'Днём голосуют все оставшиеся в эфире с правом голоса. Мирные выигрывают, если вычислят всех саботажников; мафия — если её становится не меньше остальных.')+controls(button('deal','Раздать роли','primary'));
 else if(s.phase==='deal'){const p=s.players[s.dealer];body=title('Роль '+(s.dealer+1)+' из '+s.players.length,'Экран видит только '+p.name+'. Остальные отворачиваются.')+'<div class="mf-private">'+(s.shown?'<p class="eyebrow">Твоя секретная роль · <span id="mfRoleCountdown">5 сек.</span></p><h2>'+esc(roleInfo[p.role].title)+'</h2><p>'+esc(shortRoles[p.role])+'</p>':'<p class="eyebrow">Передайте экран</p><h2>'+esc(p.name)+'</h2><p>Нажми кнопку. Роль исчезнет через 5 секунд.</p>')+'</div>'+controls(s.shown?button('hideRole','Скрыть сейчас','primary'):button('showRole','Показать роль','primary'))}
 else if(s.phase==='readyNight')body=title('Все роли розданы!','Теперь можно вернуть общий экран.')+say('Итак, роли получили все. Никто ничего не рассказывает. Ставим новогодний эфир на паузу и готовимся к первой ночи!')+controls(button('beginNight','Начать ночь','primary'));
 else if(s.phase==='night')body=title('Ночь '+r)+say(pick(jokes.night,r)+' Все закрывают глаза. Напоминаю: не подглядываем, даже если у вас отличный операторский глаз.')+controls(button('mafia','Мафия просыпается','primary'));
 else if(s.phase==='mafia')body=title('Мафия просыпается')+say(pick(jokes.mafia,r))+selection('Кого снять с эфира?',alive(s).filter(i=>s.players[i].role!=='mafia'));
 else if(s.phase==='check')body=title('Проверка главреда')+say('Мафия закрывает глаза. '+pick(jokes.editor,r))+selection('Кого проверить?',alive(s));
 else if(s.phase==='checkResult')body=title('Результат проверки','Только для ведущего и главреда. Остальные глаза не открывают.')+(s.checkShown?'<div class="mf-private"><h2>'+esc(s.players[s.check].name)+'</h2><p>'+ (s.players[s.check].role==='mafia'?'САБОТАЖНИК.':'НЕ МАФИЯ.')+'</p></div>':'<div class="mf-private"><p>Результат скрыт.</p></div>')+controls(s.checkShown?button('finishCheck','Скрыть, главред засыпает','primary'):button('revealCheck','Показать результат','primary'));
 else if(s.phase==='protect')body=title('Ночная страховка')+say('Все спят. '+pick(jokes.tech,r))+selection('Кого подстраховать?',alive(s));
 else if(s.phase==='report')body=title('Скандальный корреспондент')+say('Все остальные закрывают глаза. '+pick(jokes.reporter,r))+selection('Кто завтра не голосует?',reporterTargets(s));
 else if(s.phase==='dawn'){let news=s.nightOut===null?pick(jokes.safe,r):namedLine('nightOut',s.players[s.nightOut].name,r,pick(jokes.out,r)+' '+s.players[s.nightOut].name+'.')+' Роль: '+roleTitle(s.nightOut)+'. Можно наблюдать за эфиром, но больше не голосовать.';body=title('Утренний выпуск')+say(pick(jokes.dawn,r)+' '+news+(s.mutedPlayer!==null?' '+namedLine('muted',s.players[s.mutedPlayer].name,r,'Сегодня '+s.players[s.mutedPlayer].name+' не голосует, но может обсуждать.'):''))+controls(button('afterDawn','Проверить эфир и перейти к обсуждению','primary'))}
 else if(s.phase==='discussion')body=title('Редакционная планёрка')+say(pick(jokes.discuss,r)+' На обсуждение — полторы минуты. Затем голосуем.'+(s.mutedPlayer!==null?' '+s.players[s.mutedPlayer].name+' участвует в обсуждении, но сегодня не голосует.':'') )+'<div class="mf-debate"><span id="mfClock" class="clock">1:30</span><p class="quiet" id="mfClockStatus">Готовы?</p>'+controls(button('debateTimer','Запустить таймер'),button('vote','К голосованию','primary'))+'</div>';
 else if(s.phase==='vote'){const v=s.voters[s.voter];body=title('Голосование '+(s.runoff?'· повторное':''),'Голос '+(s.voter+1)+' из '+s.voters.length)+say((s.voter===0?pick(jokes.vote,r)+' ':'')+'Голосует '+s.players[v].name+'. Кого вы подозреваете?')+targetGrid(s.candidates.filter(i=>i!==v),'voteFor')}
 else if(s.phase==='tie')body=title('Ничья!')+say(pick(jokes.tie,r)+' Подозреваемые: '+s.tied.map(i=>s.players[i].name).join(', ')+'.')+tally()+controls(button('runoff','Переголосование','primary'));
 else if(s.phase==='result'){let line=s.noElim?'Повторная ничья. Никого не снимаем с эфира — весь спор уходит в следующую серию.':namedLine('dayOut',s.players[s.dayOut].name,r,pick(jokes.out,r)+' '+s.players[s.dayOut].name+'.')+' Роль: '+roleTitle(s.dayOut)+'. Спасибо за работу! Переходите в зрительский зал и не подсказывайте.';body=title('Итоги голосования')+say(line)+tally()+controls(button('afterDay','Проверить результат','primary'))}
 else if(s.phase==='end'){let line=s.winner==='crew'?(jokes.crewWin?pick(jokes.crewWin,r):'Редакция спасла новогодний эфир! Все саботажники вычислены.'):(jokes.mafiaWin?pick(jokes.mafiaWin,r):'Саботажники захватили эфирную сетку! Вместо праздника — бесконечная заставка «Технический перерыв».');body=title(s.winner==='crew'?'Редакция победила!':'Мафия победила!')+say(line)+'<div class="mf-final">'+s.players.map(p=>'<div><b>'+esc(p.name)+'</b><span>'+esc(roleInfo[p.role].title)+'</span></div>').join('')+'</div>'+controls(button('new','Новая партия','primary'))}
 let privatePhase=['intro','deal','readyNight','mafia','check','checkResult','protect','report'].includes(s.phase);
 return '<div class="mf-layout"><div class="playbox mf-main">'+body+(s.phase==='end'?'':'<p class="status" id="mfError" role="alert">'+esc(error)+'</p>')+'</div><aside class="mf-side"><div class="mf-cover" role="img" aria-label="Ночная телевизионная аппаратная"></div>'+(!privatePhase?status()+players():'<div class="mf-privacy"><b>Секретный этап</b><p>Не показывайте экран тем, кто должен спать или не знать роль.</p></div>')+'<div class="mf-reset">'+(confirmReset?'<p class="quiet">Завершить текущую партию и сбросить роли?</p>'+controls(button('restart','Да, сбросить','danger'),button('cancelReset','Продолжить')):button('askReset','Новая партия'))+controls(button('mute',muted?'Включить звук':'Выключить звук'))+'</div></aside></div>';
}
function stopClock(){if(discussionTimer){clearInterval(discussionTimer);discussionTimer=null}}
function paintClock(){if(!state||state.phase!=='discussion'){stopClock();return}const el=document.getElementById('mfClock'),message=document.getElementById('mfClockStatus');if(!el)return;let left=discussionDeadline?Math.max(0,Math.ceil((discussionDeadline-Date.now())/1000)):90;el.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');el.classList.toggle('urgent',left<=10);message.textContent=left===0?'Время! Переходим к голосованию.':discussionDeadline?'Обсуждение идёт':'Готовы?';if(left===0)stopClock()}
function afterRender(fn){repaint=fn;paintClock();paintRole();const f=document.getElementById('mfSoundFiles');if(f)f.addEventListener('change',()=>loadSounds(f.files));const d=document.getElementById('mfSoundSetup');if(d)d.addEventListener('toggle',()=>{soundOpen=d.open})}
function perform(a,value){
 error='';const s=state;let i=Number(value);
 if(a==='pickSounds'){document.getElementById('mfSoundFiles')?.click();return false}
 if(a==='previewSound'&&!s&&cues.includes(value)){if(muted){muted=false;repaint?.()}if(soundKey===value&&sound&&!sound.paused)stopSound();else playCue(value);return false}
 if(a==='stopPreview'){stopSound();return false}
 if(a==='mute'){muted=!muted;if(muted)stopSound();else if(s)cuePhase('',s.phase);return true}
 if(a==='count'&&!s){count=i;setupNames=document.getElementById('mfNames')?.value||'';return true}
 if(a==='start'){
  let field=document.getElementById('mfNames');setupNames=field?.value||'';let names=setupNames.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean);if(!names.length)names=Array.from({length:count},(_,i)=>'Игрок '+(i+1));
  if(names.length!==count){error='Введите ровно '+count+' имён или оставьте поле пустым.';return true}if(new Set(names.map(x=>x.toLowerCase())).size!==names.length){error='Имена должны различаться. Добавьте номер или фамилию.';return true}if(names.some(x=>x.length>35)){error='Сократите длинные имена до 35 символов.';return true}
  state=makeState(names);selected=null;confirmReset=false;return true
 }
 if(!s)return false;
 if(a==='askReset'){confirmReset=true;return true}
 if(a==='cancelReset'){confirmReset=false;return true}
 if(a==='restart'||a==='new'){clearRoleTimer();stopSound();stopClock();discussionDeadline=0;state=null;scriptOffset=Math.floor(Math.random()*10);confirmReset=false;selected=null;return true}
 if(a==='deal'&&s.phase==='intro'){s.phase='deal';return true}
 if(a==='showRole'&&s.phase==='deal'&&!s.shown){s.shown=true;clearRoleTimer();roleDeadline=Date.now()+5000;roleTimer=setInterval(paintRole,100);return true}
 if(a==='hideRole'&&s.phase==='deal'&&s.shown){endRole();return true}
 if(a==='beginNight'&&s.phase==='readyNight'){beginNight(s);return true}
 if(a==='mafia'&&s.phase==='night'){s.phase='mafia';selected=null;return true}
 if(a==='select'&&['mafia','check','protect','report'].includes(s.phase)){const ids=s.phase==='mafia'?alive(s).filter(i=>s.players[i].role!=='mafia'):s.phase==='report'?reporterTargets(s):alive(s);if(ids.includes(i))selected=i;return true}
 if(a==='confirm'&&['mafia','check','protect','report'].includes(s.phase)){
  if(selected===null){error='Сначала выберите имя.';return true}
  if(s.phase==='mafia'){s.target=selected;afterMafia(s)}
  else if(s.phase==='check'){s.check=selected;s.checkShown=false;s.phase='checkResult'}
  else if(s.phase==='protect'){s.shield=selected;afterProtect(s)}
  else{s.silenceTarget=selected;resolveNight(s)}
  selected=null;return true
 }
 if(a==='revealCheck'&&s.phase==='checkResult'){s.checkShown=true;return true}
 if(a==='finishCheck'&&s.phase==='checkResult'&&s.checkShown){afterCheck(s);return true}
 if(a==='afterDawn'&&s.phase==='dawn'){if(!checkWin(s)){s.phase='discussion';discussionDeadline=0;stopClock()}return true}
 if(a==='debateTimer'&&s.phase==='discussion'){discussionDeadline=Date.now()+90000;stopClock();discussionTimer=setInterval(paintClock,150);return true}
 if(a==='vote'&&s.phase==='discussion'){stopClock();discussionDeadline=0;beginVote(s);return true}
 if(a==='voteFor'&&s.phase==='vote'){vote(s,i);return true}
 if(a==='runoff'&&s.phase==='tie'){beginVote(s,true);return true}
 if(a==='afterDay'&&s.phase==='result'){if(!checkWin(s)){s.round++;beginNight(s)}selected=null;return true}
 return false
}
function action(a,value){const before=state?.phase||'setup';const result=perform(a,value);const after=state?.phase||'setup';if(result)cuePhase(before,after);return result}
function hide(){clearRoleTimer();stopSound();stopClock();discussionDeadline=0;confirmReset=false;if(state&&state.phase==='deal')state.shown=false;if(state&&state.phase==='checkResult')state.checkShown=false}
window.TC_MAFIA={render,action,afterRender,hide,model:{makeState,alive,team,win,beginNight,afterMafia,afterCheck,afterProtect,reporterTargets,resolveNight,beginVote,vote,checkWin}};
})();
