
import React, { useState, useEffect } from 'react';
import { Stats, Player, Action, HistoryEvent, Choice } from './types';
import { ACTIONS, INITIAL_PLAYER, LOCATIONS, STARS, HUMOR_FEEDBACK, TITLES, RANDOM_DAILY_STORIES } from './constants';
import { User, Activity, Heart, DollarSign, Calendar, TrendingUp, Trophy, RefreshCcw, BookOpen, X, Award, PartyPopper } from 'lucide-react';

const App: React.FC = () => {
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER);
  const [gameStarted, setGameStarted] = useState(false);
  const [eventLog, setEventLog] = useState<HistoryEvent[]>([]);
  const [currentFeedback, setCurrentFeedback] = useState<{
    title: string, 
    msg: string, 
    choices?: Choice[], 
    type?: 'normal' | 'level' | 'milestone' 
  } | null>(null);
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
    
    // 伤病事件 (强制休息7天)
    const injuryRisk = nextPlayer.stats.health < 35 ? 0.35 : 0.05;
    if (rand < injuryRisk) {
      eventMsg = "糟糕！你在刚才的训练中用力过猛，脚踝发生严重扭伤。医生强制要求你休息7天。";
      choices = [
        {
          label: "无奈接受现实 (强制休息7天)",
          action: () => {
            setPlayer(p => ({ 
              ...p, 
              days: p.days + 7, 
              stats: { ...p.stats, health: Math.min(100, p.stats.health + 60) } 
            }));
            addLog("训练受伤，休战7天，感觉球拍都要生锈了。", "event");
            setCurrentFeedback(null);
          }
        }
      ];
      return { player: nextPlayer, eventMsg, choices };
    }

    // 偶然干扰事件池
    const dailyEvent = Math.random();
    if (dailyEvent < 0.3) {
      const story = RANDOM_DAILY_STORIES[Math.floor(Math.random() * RANDOM_DAILY_STORIES.length)];
      eventMsg = story;
      
      // 数值联动
      if (story.includes('花费') || story.includes('球拍') || story.includes('换线')) nextPlayer.spent += 180;
      if (story.includes('心态') || story.includes('输了') || story.includes('怀疑')) nextPlayer.stats.mentality = Math.max(0, nextPlayer.stats.mentality - 12);
      if (story.includes('身体') || story.includes('气') || story.includes('滑')) nextPlayer.stats.health = Math.max(0, nextPlayer.stats.health - 10);
      
      addLog(story, "neutral");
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

      let levelUpType: 'normal' | 'level' | 'milestone' = 'normal';
      let levelUpTitle = action.name;
      let levelUpMsg = "";

      // 里程碑逻辑 (最高优先级)
      if (newLevel >= 7.0 && !prev.achievements.includes("网坛第一")) {
        levelUpType = 'milestone';
        levelUpTitle = "🏆 网坛巅峰：世界第一！";
        levelUpMsg = `这简直是网球史上最大的冷门！你在打球的第${newDays}天，终于成为了世界第一！甚至收到了澳网的外卡直通邀请！大满贯奖杯正在向你招手！\n\n【累计花费：¥${newSpent}】`;
        prev.achievements.push("网坛第一", "大满贯外卡", "澳网外卡");
        addLog("达成神迹：世界排名第一！", "gain");
      } else if (newLevel >= 5.5 && !prev.achievements.includes("职业巡回赛邀请")) {
        levelUpType = 'milestone';
        levelUpTitle = "🌟 职业巡回赛外卡邀请";
        levelUpMsg = `你的名号已经响彻球友圈。今天，职业巡回赛的主办方竟然给了你一张外卡！在经历了${newDays}天的‘菜鸟’生活后，你终于要踏上职业赛场了！\n\n【总投入：¥${newSpent}】`;
        prev.achievements.push("职业巡回赛邀请");
        addLog("收到职业巡回赛外卡邀请！", "gain");
      } else if (newLevel >= 4.0 && !prev.achievements.includes("业余公开赛冠军")) {
        levelUpType = 'milestone';
        levelUpTitle = "🥇 获得首个业余比赛冠军！";
        levelUpMsg = `恭喜！在经历了无数次‘一轮游’后，你在今日成功捧起了冠军奖杯！虽然奖金还不够报销你的打车费，但这种成就感值千金！\n\n【历时：${newDays}天 | 花费：¥${newSpent}】`;
        prev.achievements.push("业余公开赛冠军");
        addLog("斩获业余比赛冠军！", "gain");
      } else if (newLevel > prev.level) {
        // 普通等级提升 (次高优先级)
        levelUpType = 'level';
        levelUpTitle = `🎉 球技进阶：${newLevel.toFixed(1)}`;
        const humorLevelMsgs = [
          `不容易啊！在喝了无数瓶运动饮料，砸了¥${newSpent}后，你的球技终于又涨了0.5！现在你挥拍的样子，终于不像是在‘打苍蝇’了。`,
          `奇迹发生了！经过${newDays}天的磨炼，你终于掌握了某种名为‘发球不双误’的魔法。球技突破！`,
          `教练流下了感动的泪水，他说这是他带过最难涨球的一届，但你竟然升级了！他决定下节课多送你10分钟捡球时间。`,
          `你的银行卡余额在减少，但你的NTRP等级在上升。这是一个多么‘合理’的交换！`
        ];
        levelUpMsg = humorLevelMsgs[Math.floor(Math.random() * humorLevelMsgs.length)] + 
                     ` \n\n【历时：${newDays}天 | 累计投入：¥${newSpent}】`;
        addLog(`进阶！球技等级提升至 ${newLevel.toFixed(1)}！`, "gain");
      }

      const preEventPlayer = { ...prev, stats: newStats, spent: newSpent, days: newDays, level: newLevel };
      const { player: postEventPlayer, eventMsg, choices } = checkEvents(preEventPlayer);

      // 如果有里程碑或等级提升，强制显示独立弹窗
      if (levelUpType !== 'normal') {
        setCurrentFeedback({ 
          title: levelUpTitle, 
          msg: levelUpMsg, 
          choices, 
          type: levelUpType 
        });
      } else {
        // 普通情况显示决策反馈
        setCurrentFeedback({ 
          title: action.name, 
          msg: decisionFeedback + (eventMsg ? "\n\n" + eventMsg : ""), 
          choices, 
          type: 'normal' 
        });
      }
      
      return postEventPlayer;
    });
  };

  const getTitle = () => TITLES.find(t => player.level >= t.min && player.level <= t.max)?.title || "无名小卒";

  if (!gameStarted) return <StartScreen onStart={handleStartGame} onRandomName={generateRandomName} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      <div className="bg-emerald-800 text-white p-4 shadow-xl sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg"><TrendingUp size={24} /></div>
            <div>
              <h1 className="text-xl font-black">网球涨球模拟器</h1>
              <p className="text-[10px] opacity-70 tracking-widest">{getTitle()}</p>
            </div>
          </div>
          <button onClick={() => setShowReview(true)} className="bg-yellow-400 text-emerald-900 px-4 py-1.5 rounded-full text-xs font-black shadow-lg hover:bg-yellow-300 transition-colors">
            生涯总结
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<User size={16}/>} label="当前球手" value={player.name} color="bg-blue-50 text-blue-700 border-blue-200" />
          <StatCard icon={<Trophy size={16}/>} label="球技等级" value={player.level.toFixed(1)} color="bg-yellow-50 text-yellow-700 border-yellow-200" />
          <StatCard icon={<Calendar size={16}/>} label="练习天数" value={`${player.days} 天`} color="bg-purple-50 text-purple-700 border-purple-200" />
          <StatCard icon={<DollarSign size={16}/>} label="累计花费" value={`¥${player.spent}`} color="bg-emerald-50 text-emerald-700 border-emerald-200" />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-black text-sm mb-4 flex items-center gap-2 text-slate-500 uppercase tracking-widest">
              <Activity size={18} className="text-emerald-600"/> 技能熟练度
            </h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <ProgressBar label="正手" value={player.stats.forehand} />
              <ProgressBar label="反手" value={player.stats.backhand} />
              <ProgressBar label="发球" value={player.stats.serve} />
              <ProgressBar label="截击" value={player.stats.volley} color="bg-blue-500" />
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

        <div>
          <h3 className="font-black text-sm mb-4 px-2 text-slate-500 uppercase tracking-widest">今日决策</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {ACTIONS.map(action => (
              <ActionItem key={action.id} action={action} onClick={() => handleAction(action)} />
            ))}
          </div>
        </div>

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

      {currentFeedback && (
        <Modal onClose={() => !currentFeedback.choices && setCurrentFeedback(null)}>
          <div className={`p-8 relative overflow-hidden ${currentFeedback.type !== 'normal' ? 'animate-celebration' : ''}`}>
            {/* 撒花动画 */}
            {currentFeedback.type !== 'normal' && (
              <div className="absolute inset-0 pointer-events-none z-0">
                <div className="confetti-container">
                   {[...Array(15)].map((_, i) => (
                     <div key={i} className={`confetti confetti-${i % 5}`}>🎾</div>
                   ))}
                   {[...Array(10)].map((_, i) => (
                     <div key={i} className={`confetti-sparkle sparkle-${i % 5}`}>✨</div>
                   ))}
                </div>
              </div>
            )}
            
            <div className={`relative z-10 px-3 py-1 rounded-full text-[10px] font-black inline-block mb-3 uppercase tracking-widest ${
              currentFeedback.type === 'milestone' ? 'bg-yellow-100 text-yellow-700' : 
              currentFeedback.type === 'level' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-50 text-emerald-700'
            }`}>
              {currentFeedback.type === 'milestone' ? '伟大成就' : currentFeedback.type === 'level' ? '技术突破' : '决策反馈'}
            </div>
            
            <h2 className="relative z-10 text-2xl font-black mb-4 text-slate-800 leading-tight flex items-center gap-2">
              {currentFeedback.type === 'level' && <PartyPopper className="text-yellow-500 shrink-0" />}
              {currentFeedback.title}
            </h2>
            <div className="relative z-10 text-slate-600 leading-relaxed mb-8 whitespace-pre-wrap text-sm border-l-4 border-slate-100 pl-4 py-2 italic font-medium">
              {currentFeedback.msg}
            </div>
            <div className="space-y-3 relative z-10">
              {currentFeedback.choices ? (
                currentFeedback.choices.map((choice, i) => (
                  <button key={i} onClick={choice.action} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-700 active:scale-[0.98] transition-all">
                    {choice.label}
                  </button>
                ))
              ) : (
                <button onClick={() => setCurrentFeedback(null)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg shadow-slate-200 hover:bg-slate-800 active:scale-[0.98] transition-all">
                  继续努力涨球
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {showReview && (
        <Modal onClose={() => setShowReview(false)}>
          <div className="p-8 relative">
            <button onClick={() => setShowReview(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-600"><X size={24} /></button>
            <h2 className="text-3xl font-black mb-8 text-center text-slate-800 tracking-tighter">生涯总结报告</h2>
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
                <div className="mt-2 text-emerald-300 text-xs font-bold italic">NTRP: {player.level.toFixed(1)}</div>
              </div>
              {player.achievements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-black uppercase ml-2">解锁成就</p>
                  <div className="flex flex-wrap gap-2">
                    {player.achievements.map((ach, idx) => (
                      <span key={idx} className="bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 border border-yellow-200 shadow-sm">
                        <Award size={12}/> {ach}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => window.location.reload()} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-3 shadow-xl hover:bg-slate-800 transition-all"><RefreshCcw size={20}/> 重启网球人生</button>
          </div>
        </Modal>
      )}

      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-50px) rotate(0deg) scale(0); opacity: 0; }
          20% { opacity: 1; transform: translateY(0px) rotate(45deg) scale(1.2); }
          100% { transform: translateY(500px) rotate(720deg) scale(0.8); opacity: 0; }
        }
        @keyframes sparkle-fade {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.5); opacity: 1; }
          100% { transform: scale(0.5); opacity: 0; }
        }
        .confetti-container { position: absolute; width: 100%; height: 100%; top: 0; left: 0; overflow: hidden; }
        .confetti { position: absolute; font-size: 32px; animation: confetti-fall 3.5s ease-out forwards; top: -50px; }
        .confetti-0 { left: 10%; animation-delay: 0s; }
        .confetti-1 { left: 30%; animation-delay: 0.3s; }
        .confetti-2 { left: 50%; animation-delay: 0.1s; }
        .confetti-3 { left: 70%; animation-delay: 0.5s; }
        .confetti-4 { left: 90%; animation-delay: 0.2s; }
        
        .confetti-sparkle { position: absolute; font-size: 20px; animation: sparkle-fade 2s ease-in-out infinite; }
        .sparkle-0 { top: 20%; left: 15%; animation-delay: 0.1s; }
        .sparkle-1 { top: 60%; left: 80%; animation-delay: 0.4s; }
        .sparkle-2 { top: 40%; left: 45%; animation-delay: 0.7s; }
        .sparkle-3 { top: 10%; left: 85%; animation-delay: 0.2s; }
        .sparkle-4 { top: 80%; left: 20%; animation-delay: 0.9s; }

        .animate-celebration { animation: celebration-bg 2s infinite; }
        @keyframes celebration-bg {
          0% { background-color: white; }
          50% { background-color: #fefce8; }
          100% { background-color: white; }
        }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
};

const StatCard: React.FC<{icon: React.ReactNode, label: string, value: string, color: string}> = ({icon, label, value, color}) => (
  <div className={`p-4 rounded-2xl flex items-center gap-3 border shadow-sm ${color}`}>
    <div className="bg-white/50 p-2 rounded-xl shrink-0">{icon}</div>
    <div className="min-w-0 flex-1">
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
  interface ImpactBadge {
    label: string;
    style: string;
  }

  const getImpactBadges = (): ImpactBadge[] => {
    const badges: ImpactBadge[] = [];
    const statNames: Record<string, string> = {
      forehand: '正手', backhand: '反手', serve: '发球', volley: '截击', footwork: '步伐', mentality: '心态'
    };
    
    Object.entries(action.statsGain).forEach(([k, v]) => {
      const val = v as number;
      if (val > 0) {
        if (val >= 7) badges.push({ label: `${statNames[k]}↑↑`, style: 'bg-blue-100 text-blue-700 border-blue-200' });
        else badges.push({ label: `${statNames[k]}↑`, style: 'bg-sky-100 text-sky-600 border-sky-200' });
      } else if (val < 0) {
        const absVal = Math.abs(val);
        if (absVal >= 25) badges.push({ label: `${statNames[k]}↓↓`, style: 'bg-orange-100 text-orange-700 border-orange-200' });
        else badges.push({ label: `${statNames[k]}↓`, style: 'bg-yellow-100 text-yellow-700 border-yellow-200' });
      }
    });
    
    if (action.healthImpact !== 0) {
      const val = action.healthImpact;
      if (val > 0) {
        if (val >= 7) badges.push({ label: '体能↑↑', style: 'bg-blue-100 text-blue-700 border-blue-200' });
        else badges.push({ label: '体能↑', style: 'bg-sky-100 text-sky-600 border-sky-200' });
      } else {
        const absVal = Math.abs(val);
        if (absVal >= 25) badges.push({ label: '体能↓↓', style: 'bg-orange-100 text-orange-700 border-orange-200' });
        else badges.push({ label: '体能↓', style: 'bg-yellow-100 text-yellow-700 border-yellow-200' });
      }
    }
    
    return badges;
  };

  const isCost = action.cost > 0;
  const isFree = action.cost === 0;

  return (
    <button onClick={onClick} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 active:scale-[0.97] group text-left relative overflow-hidden">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-black text-slate-800 text-base">{action.name}</h4>
        <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg border ${isCost ? 'text-rose-500 border-rose-100 bg-rose-50' : 'text-emerald-600 border-emerald-100 bg-emerald-50'}`}>
          {isFree ? '免费' : action.cost < 0 ? `赚 ¥${Math.abs(action.cost)}` : `¥${action.cost}`}
        </span>
      </div>
      <p className="text-[10px] text-slate-400 mb-4 leading-relaxed line-clamp-2 h-8 font-medium italic">"{action.description}"</p>
      <div className="flex flex-wrap gap-1">
        {getImpactBadges().map((badge, i) => (
          <span key={i} className={`text-[9px] px-2 py-1 rounded-lg font-black border ${badge.style}`}>
            {badge.label}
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
    <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-950 text-white relative overflow-hidden">
      <div className="max-w-xs w-full text-center space-y-12 relative z-10">
        <div className="space-y-4">
          <div className="text-8xl mb-4 inline-block animate-bounce drop-shadow-2xl">🎾</div>
          <h1 className="text-5xl font-black tracking-tighter leading-none italic uppercase">网球涨球<br/><span className="text-yellow-400">模拟器</span></h1>
          <p className="text-xs text-emerald-300 font-bold opacity-80">在这里，金钱可以换来私教，但换不来球场邻居的闭嘴。</p>
        </div>
        <div className="space-y-4">
          <div className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/10">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="输入网坛名号..." className="flex-1 bg-transparent border-none rounded-xl px-4 py-3 text-white placeholder:text-white/20 text-sm font-bold outline-none" />
            <button onClick={() => setName(onRandomName())} className="bg-white/10 p-3 rounded-xl transition-all hover:bg-white/20">🎲</button>
          </div>
          <button onClick={() => onStart(name)} className="w-full bg-yellow-400 hover:bg-yellow-300 text-emerald-950 font-black py-5 rounded-[2rem] shadow-2xl active:scale-95 text-lg uppercase transition-all">开启职业生涯</button>
        </div>
      </div>
      {/* 背景装饰 */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
    </div>
  );
};

const getLogStyle = (type: HistoryEvent['type']) => {
  switch(type) {
    case 'gain': return 'border-emerald-500 text-emerald-500 bg-emerald-50/50';
    case 'loss': return 'border-rose-500 text-rose-500 bg-rose-50/50';
    case 'event': return 'border-yellow-400 text-yellow-600 bg-yellow-50/50 font-black';
    default: return 'border-slate-700 text-slate-500';
  }
};

export default App;
