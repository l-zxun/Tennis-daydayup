
import React, { useState } from 'react';
import { Stats, Player, Action, HistoryEvent, Choice } from './types';
import { ACTIONS, INITIAL_PLAYER, LOCATIONS, STARS, HUMOR_FEEDBACK, TITLES } from './constants';
import { User, Activity, Heart, DollarSign, Calendar, TrendingUp, Trophy, RefreshCcw, BookOpen, X, Award } from 'lucide-react';

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER);
  const [gameStarted, setGameStarted] = useState(false);
  const [eventLog, setEventLog] = useState<HistoryEvent[]>([]);
  const [currentFeedback, setCurrentFeedback] = useState<{title: string, msg: string, choices?: Choice[]} | null>(null);
  const [showReview, setShowReview] = useState(false);

  const generateRandomName = () => {
    const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const star = STARS[Math.floor(Math.random() * STARS.length)];
    return `${loc}${star}`;
  };

  const handleStartGame = (name: string) => {
    if (!name.trim()) name = generateRandomName();
    setPlayer(prev => ({ ...prev, name }));
    setGameStarted(true);
    addLog("职业生涯开始了！目前的你只是一个挥拍像在赶苍蝇的小白。", "neutral");
  };

  const addLog = (message: string, type: HistoryEvent['type'] = 'neutral') => {
    setEventLog(prev => [{ day: player.days, message, type }, ...prev]);
  };

  const checkEvents = (currentPlayer: Player): { player: Player, eventMsg: string | null, choices?: Choice[] } => {
    const rand = Math.random();
    let eventMsg: string | null = null;
    let choices: Choice[] | undefined = undefined;
    let nextPlayer = { ...currentPlayer };
    
    // 消费预警
    if (nextPlayer.spent > 15000 && Math.random() < 0.2) {
      eventMsg = "【预警】近期花费较多，你已经没钱点外卖了，只能天天吃泡面补充碳水。体力稍微下降。";
      nextPlayer.stats.health = Math.max(0, nextPlayer.stats.health - 8);
      addLog(eventMsg, "loss");
    }

    // 里程碑事件：网坛第一与大满贯
    if (nextPlayer.level >= 7.0 && !nextPlayer.achievements.includes("世界第一")) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "奇迹发生了！你不仅获得了大满贯冠军，世界排名也上升到了网坛第一！整个网球界都在为你疯狂！";
      nextPlayer.achievements.push("世界第一", "大满贯冠军", "收到澳网外卡");
      addLog("达成历史性成就：网坛世界第一！", "gain");
    } else if (nextPlayer.level >= 6.5 && !nextPlayer.achievements.includes("收到澳网外卡")) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "由于你在巡回赛的出色表现，你收到了一张宝贵的澳网外卡邀请！";
      nextPlayer.achievements.push("收到澳网外卡");
      addLog("收到澳网外卡邀请！", "gain");
    } else if (nextPlayer.level >= 5.5 && !nextPlayer.achievements.includes("业余比赛冠军")) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "恭喜！你在当地规模最大的业余网球公开赛中勇夺冠军，奖杯沉甸甸的！";
      nextPlayer.achievements.push("业余比赛冠军");
      addLog("获得业余比赛冠军！", "gain");
    }

    // 伤病事件 (增加7天冷却)
    const injuryRisk = nextPlayer.stats.health < 35 ? 0.4 : 0.08;
    if (rand < injuryRisk && !choices) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "糟糕！你在刚才的奔跑中用力过猛，脚踝严重扭伤。医生强制要求你休息7天。";
      choices = [
        {
          label: "乖乖休息7天 (健康↑↑)",
          action: () => {
            setPlayer(p => ({ 
              ...p, 
              days: p.days + 7, 
              stats: { ...p.stats, health: Math.min(100, p.stats.health + 50) } 
            }));
            addLog("休养生息7天，感觉灵魂又回到了身体里。", "neutral");
            setCurrentFeedback(null);
          }
        }
      ];
      addLog("训练受伤，休战7天。", "event");
      return { player: nextPlayer, eventMsg, choices };
    }

    // 各种偶然干扰事件
    const dailyEvent = Math.random();
    if (dailyEvent < 0.08) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "球搭子突然爽约，说要陪女朋友逛街。你一个人在空旷的球场上凌乱，心态大崩。";
      nextPlayer.stats.mentality = Math.max(0, nextPlayer.stats.mentality - 20);
      addLog("球搭子爽约，心态下降。", "loss");
    } else if (dailyEvent < 0.16) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "咔嚓一声！你的球拍线断了。训练被迫暂停，你还得去花一笔换线费。";
      nextPlayer.spent += 120;
      nextPlayer.stats.mentality = Math.max(0, nextPlayer.stats.mentality - 5);
      addLog("球拍断线，产生额外开销。", "loss");
    } else if (dailyEvent < 0.22) {
      eventMsg = (eventMsg ? eventMsg + "\n\n" : "") + "昨晚看比赛，你喜欢的球星竟然爆冷输球了，你气得整晚睡不着觉，今天整个人都虚了。";
      nextPlayer.stats.health = Math.max(0, nextPlayer.stats.health - 15);
      nextPlayer.stats.mentality = Math.max(0, nextPlayer.stats.mentality - 10);
      addLog("偶像输球心情郁闷，身体透支。", "loss");
    }
    
    return { player: nextPlayer, eventMsg, choices };
  };

  const handleAction = (action: Action) => {
    let feedbackList = HUMOR_FEEDBACK[action.id] || ["今天也是努力挥拍的一天。"];
    let decisionFeedback = feedbackList[Math.floor(Math.random() * feedbackList.length)];

    setPlayer(prev => {
      let newStats = { ...prev.stats };
      Object.entries(action.statsGain).forEach(([key, val]) => {
        const k = key as keyof Stats;
        newStats[k] = Math.min(100, Math.max(0, newStats[k] + (val as number)));
      });

      newStats.health = Math.min(100, Math.max(0, newStats.health + action.healthImpact));
      let newSpent = prev.spent + action.cost;
      let newDays = prev.days + 1;

      const techAvg = (newStats.forehand + newStats.backhand + newStats.serve + newStats.volley + newStats.footwork) / 5;
      let newLevel = 1.0 + Math.floor(techAvg / 10) * 0.5;
      newLevel = Math.min(7.0, Math.max(1.0, newLevel));
      
      if (newLevel > prev.level) {
        addLog(`进阶！等级提升至 ${newLevel.toFixed(1)}！`, "gain");
      }

      const preEventPlayer = { ...prev, stats: newStats, spent: newSpent, days: newDays, level: newLevel };
      const { player: postEventPlayer, eventMsg, choices } = checkEvents(preEventPlayer);

      const finalMsg = decisionFeedback + (eventMsg ? "\n\n" + eventMsg : "");
      setCurrentFeedback({ title: action.name, msg: finalMsg, choices });
      
      return postEventPlayer;
    });
  };

  const getTitle = () => TITLES.find(t => player.level >= t.min && player.level <= t.max)?.title || "无名小卒";

  if (!gameStarted) return <StartScreen onStart={handleStartGame} onRandomName={generateRandomName} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* 头部状态栏 */}
      <div className="bg-emerald-800 text-white p-4 shadow-xl sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <TrendingUp size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black">网球涨球模拟器</h1>
              <p className="text-[10px] opacity-70 tracking-widest">{getTitle()}</p>
            </div>
          </div>
          <button onClick={() => setShowReview(true)} className="bg-yellow-400 text-emerald-900 px-4 py-1.5 rounded-full text-xs font-black shadow-lg active:scale-95 transition-all">
            生涯总结
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* 数据面板 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<User size={16}/>} label="当前球手" value={player.name} color="bg-blue-50 text-blue-700 border-blue-200" />
          <StatCard icon={<Trophy size={16}/>} label="球技等级" value={player.level.toFixed(1)} color="bg-yellow-50 text-yellow-700 border-yellow-200" />
          <StatCard icon={<Calendar size={16}/>} label="练习天数" value={`${player.days} 天`} color="bg-purple-50 text-purple-700 border-purple-200" />
          <StatCard icon={<DollarSign size={16}/>} label="累计花费" value={`¥${player.spent}`} color="bg-emerald-50 text-emerald-700 border-emerald-200" />
        </div>

        {/* 属性与健康 */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-black text-sm mb-4 flex items-center gap-2 text-slate-500 uppercase tracking-widest">
              <Activity size={18} className="text-emerald-600"/> 技能熟练度
            </h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <ProgressBar label="正手" value={player.stats.forehand} />
              <ProgressBar label="反手" value={player.stats.backhand} />
              <ProgressBar label="发球" value={player.stats.serve} />
              <ProgressBar label="截击" value={player.stats.volley} />
              <ProgressBar label="步伐" value={player.stats.footwork} />
              <ProgressBar label="心态" value={player.stats.mentality} color="bg-orange-500" />
            </div>
          </div>
          
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
            <div className={`p-4 rounded-full mb-3 ${player.stats.health < 30 ? 'bg-red-100' : 'bg-rose-50'}`}>
              <Heart size={40} className={`${player.stats.health < 30 ? 'text-red-600 animate-pulse' : 'text-rose-500'}`} />
            </div>
            <h3 className="font-bold text-slate-400 text-xs uppercase tracking-widest">身体健康度</h3>
            <div className="text-5xl font-black my-1 text-slate-800">{player.stats.health}%</div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
               <div className={`h-full transition-all duration-1000 ${player.stats.health < 40 ? 'bg-red-500' : 'bg-rose-400'}`} style={{width: `${player.stats.health}%`}}></div>
            </div>
          </div>
        </div>

        {/* 今日决策 */}
        <div>
          <h3 className="font-black text-sm mb-4 px-2 text-slate-500 uppercase tracking-widest">今日决策</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {ACTIONS.map(action => (
              <ActionItem key={action.id} action={action} onClick={() => handleAction(action)} />
            ))}
          </div>
        </div>

        {/* 生涯日志 */}
        <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 shadow-2xl">
          <h3 className="font-black text-sm mb-4 flex items-center gap-2 text-emerald-400 uppercase tracking-widest">
            <BookOpen size={18}/> 网球日志 (历史滚动)
          </h3>
          <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar pr-2">
            {eventLog.length === 0 && <p className="text-slate-600 italic text-sm">还没有任何记录，快去决定今天怎么过！</p>}
            {eventLog.map((log, idx) => (
              <div key={idx} className={`text-[11px] leading-relaxed border-l-2 pl-3 py-1 ${getLogStyle(log.type)}`}>
                <span className="opacity-30 mr-2 font-mono">D.{log.day}</span> {log.message}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 反馈与事件弹窗 */}
      {currentFeedback && (
        <Modal onClose={() => !currentFeedback.choices && setCurrentFeedback(null)}>
          <div className="p-8">
            <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black inline-block mb-3 uppercase tracking-widest">
              决策反馈
            </div>
            <h2 className="text-2xl font-black mb-4 text-slate-800 leading-tight">{currentFeedback.title}</h2>
            <div className="text-slate-600 leading-relaxed mb-8 whitespace-pre-wrap text-sm border-l-4 border-slate-100 pl-4 py-2 italic">
              {currentFeedback.msg}
            </div>
            <div className="space-y-3">
              {currentFeedback.choices ? (
                currentFeedback.choices.map((choice, i) => (
                  <button key={i} onClick={choice.action} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-700 active:scale-[0.98] transition-all">
                    {choice.label}
                  </button>
                ))
              ) : (
                <button onClick={() => setCurrentFeedback(null)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg shadow-slate-200 hover:bg-slate-800 active:scale-[0.98] transition-all">
                  我准备好迎接明天了
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* 生涯回顾弹窗 */}
      {showReview && (
        <Modal onClose={() => setShowReview(false)}>
          <div className="p-8 relative">
            <button onClick={() => setShowReview(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-600 transition-colors"><X size={24} /></button>
            <h2 className="text-3xl font-black mb-8 text-center text-slate-800 tracking-tighter">运动生涯总结报告</h2>
            
            <div className="space-y-4 mb-8">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase">总坚持时间</p>
                    <p className="text-2xl font-black text-slate-700">{player.days} 天</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase">总投入资金</p>
                    <p className="text-2xl font-black text-emerald-600">¥{player.spent}</p>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-800 p-6 rounded-3xl text-center text-white shadow-xl shadow-emerald-200">
                <p className="text-[10px] opacity-60 font-black uppercase mb-1">最终球技造诣</p>
                <p className="text-3xl font-black tracking-tighter">{getTitle()}</p>
                <div className="mt-2 text-emerald-300 text-xs font-bold">NTRP 等级: {player.level.toFixed(1)}</div>
              </div>

              {player.achievements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-black uppercase ml-2">解锁成就</p>
                  <div className="flex flex-wrap gap-2">
                    {player.achievements.map((ach, idx) => (
                      <span key={idx} className="bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 border border-yellow-200">
                        <Award size={12}/> {ach}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <button onClick={() => window.location.reload()} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-3 shadow-xl hover:bg-slate-800 transition-all"><RefreshCcw size={20}/> 重启一段网球人生</button>
              <button onClick={() => setShowReview(false)} className="w-full text-slate-400 font-bold py-2 text-sm">暂时留在此刻</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

const StatCard: React.FC<{icon: React.ReactNode, label: string, value: string, color: string}> = ({icon, label, value, color}) => (
  <div className={`p-4 rounded-2xl flex items-center gap-3 border shadow-sm ${color}`}>
    <div className="bg-white/50 p-2 rounded-xl shrink-0">{icon}</div>
    <div className="min-w-0">
      <p className="text-[9px] uppercase font-black opacity-50 leading-none mb-1 truncate">{label}</p>
      <p className="text-sm font-black truncate">{value}</p>
    </div>
  </div>
);

const ProgressBar: React.FC<{label: string, value: number, color?: string}> = ({label, value, color = "bg-emerald-500"}) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
      <span>{label}</span>
      <span className="text-slate-800">{value.toFixed(0)}</span>
    </div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${value}%` }}></div>
    </div>
  </div>
);

const ActionItem: React.FC<{action: Action, onClick: () => void}> = ({action, onClick}) => {
  const getImpactArrows = () => {
    const list: string[] = [];
    const statNames: Record<string, string> = {
      forehand: '正手', backhand: '反手', serve: '发球', volley: '截击', footwork: '步伐', mentality: '心态'
    };
    
    Object.entries(action.statsGain).forEach(([k, v]) => {
      const val = v as number;
      let arrows = "";
      if (val >= 10) arrows = "↑↑↑";
      else if (val >= 5) arrows = "↑↑";
      else if (val > 0) arrows = "↑";
      else if (val < 0) arrows = "↓";
      
      if (arrows) list.push(`${statNames[k]}${arrows}`);
    });
    
    if (action.healthImpact <= -25) list.push("体力↓↓");
    else if (action.healthImpact < 0) list.push("体力↓");
    else if (action.healthImpact > 0) list.push("体力↑");
    
    return list;
  };

  const isCost = action.cost > 0;
  const isFree = action.cost === 0;

  return (
    <button onClick={onClick} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 active:scale-[0.97] group text-left relative overflow-hidden">
      <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
        <Activity size={40} />
      </div>
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-black text-slate-800 text-base">{action.name}</h4>
        <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg border ${isCost ? 'text-rose-500 border-rose-100 bg-rose-50' : 'text-emerald-600 border-emerald-100 bg-emerald-50'}`}>
          {isFree ? '免费' : action.cost < 0 ? `赚 ¥${Math.abs(action.cost)}` : `¥${action.cost}`}
        </span>
      </div>
      <p className="text-[10px] text-slate-400 mb-4 leading-relaxed line-clamp-2 h-8 font-medium italic">"{action.description}"</p>
      <div className="flex flex-wrap gap-1">
        {getImpactArrows().map((desc, i) => (
          <span key={i} className="text-[9px] bg-slate-50 text-slate-600 px-2 py-1 rounded-lg font-black border border-slate-100 shadow-inner">
            {desc}
          </span>
        ))}
      </div>
    </button>
  );
};

const Modal: React.FC<{onClose: () => void, children: React.ReactNode}> = ({children}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-300">
    <div className="bg-white rounded-[2.5rem] w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-8 duration-500">
      {children}
    </div>
  </div>
);

const StartScreen: React.FC<{onStart: (name: string) => void, onRandomName: () => string}> = ({onStart, onRandomName}) => {
  const [name, setName] = useState('');
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-950 text-white overflow-hidden relative">
      {/* 装饰背景 */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      
      <div className="max-w-xs w-full text-center space-y-12 relative z-10">
        <div className="space-y-4">
          <div className="text-8xl mb-4 inline-block drop-shadow-2xl animate-bounce">🎾</div>
          <h1 className="text-5xl font-black tracking-tighter leading-none italic uppercase">
            网球涨球<br/>
            <span className="text-yellow-400">模拟器</span>
          </h1>
          <p className="text-xs text-emerald-300 font-bold tracking-widest opacity-80">在这里，金钱可以换来私教，但换不来世界排名。</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/10">
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="输入你的网坛名号..." 
              className="flex-1 bg-transparent border-none rounded-xl px-4 py-3 outline-none focus:ring-0 text-white placeholder:text-white/20 text-sm font-bold" 
            />
            <button onClick={() => setName(onRandomName())} className="bg-white/10 hover:bg-white/20 p-3 rounded-xl transition-all">🎲</button>
          </div>
          <button 
            onClick={() => onStart(name)} 
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-emerald-950 font-black py-5 rounded-[2rem] transition-all shadow-2xl active:scale-95 text-lg tracking-tighter uppercase"
          >
            开启职业生涯
          </button>
        </div>

        <div className="pt-8 opacity-40 text-[9px] font-bold uppercase tracking-widest">
          V2.5 Professional Edition
        </div>
      </div>
    </div>
  );
};

const getLogStyle = (type: HistoryEvent['type']) => {
  switch(type) {
    case 'gain': return 'border-emerald-500 text-emerald-500';
    case 'loss': return 'border-rose-500 text-rose-500';
    case 'event': return 'border-yellow-400 text-yellow-400 font-black';
    default: return 'border-slate-700 text-slate-500';
  }
};

export default App;
