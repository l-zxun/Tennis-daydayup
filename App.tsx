
import React, { useState, useEffect } from 'react';
import { Stats, Player, Action, HistoryEvent, Choice } from './types';
import { ACTIONS, INITIAL_PLAYER, LOCATIONS, STARS, HUMOR_FEEDBACK, TITLES, RANDOM_DAILY_STORIES } from './constants';
import { User, Activity, Heart, DollarSign, Calendar, TrendingUp, Trophy, RefreshCcw, BookOpen, X, Award, PartyPopper, Target, Shield, Zap, Wind } from 'lucide-react';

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
    
    // 降低后的受伤几率：健康值低(<30)时15%，正常时2%
    const injuryRisk = nextPlayer.stats.health < 30 ? 0.15 : 0.02;
    if (rand < injuryRisk) {
      eventMsg = "糟糕！你在刚才的训练中用力过猛，脚踝发生严重扭伤。医生强制要求你休息7天。";
      choices = [
        {
          label: "训练受伤 (强制休息7天)",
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

    if (Math.random() < 0.25) {
      const story = RANDOM_DAILY_STORIES[Math.floor(Math.random() * RANDOM_DAILY_STORIES.length)];
      eventMsg = story;
      if (story.includes('花费') || story.includes('球拍')) nextPlayer.spent += 200;
      if (story.includes('心态') || story.includes('输了')) nextPlayer.stats.mentality = Math.max(0, nextPlayer.stats.mentality - 15);
      if (story.includes('身体') || story.includes('滑')) nextPlayer.stats.health = Math.max(0, nextPlayer.stats.health - 12);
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
        newStats[k] = Math.max(0, newStats[k] + (val as number));
        // 属性变动 & 100波动逻辑
        if (newStats[k] >= 100) {
          newStats[k] = 90 + Math.floor(Math.random() * 11); // 90-100波动
        }
      });

      newStats.health = Math.min(100, Math.max(0, newStats.health + action.healthImpact));
      let newSpent = prev.spent + action.cost;
      let newDays = prev.days + 1;

      // 等级系统：1.0-7.0，0.5步进
      const techAvg = (newStats.forehand + newStats.backhand + newStats.serve + newStats.volley + newStats.footwork) / 5;
      let calculatedLevel = 1.0 + (techAvg / 100) * 6.0;
      let newLevel = Math.floor(calculatedLevel / 0.5) * 0.5;
      newLevel = Math.min(7.0, Math.max(1.0, newLevel));

      let levelUpType: 'normal' | 'level' | 'milestone' = 'normal';
      let milestoneTitle = "";
      let milestoneMsg = "";

      // 里程碑触发机率：20%
      const MILESTONE_CHANCE = 0.20;
      const canTriggerMilestone = Math.random() < MILESTONE_CHANCE;

      const checkAndAdd = (ach: string, title: string, msg: string) => {
        if (!prev.achievements.includes(ach)) {
          levelUpType = 'milestone';
          milestoneTitle = `🏆 ${title}`;
          milestoneMsg = `${msg}\n\n【历时：${newDays}天 | 累计投入：¥${newSpent}】`;
          prev.achievements.push(ach);
          addLog(`达成里程碑：${title}`, "gain");
          return true;
        }
        return false;
      };

      if (canTriggerMilestone) {
        if (newLevel >= 7.0) {
          checkAndAdd("登顶世界第一", "世界排名第一", "你不再追逐排名，别人开始追逐你。你站在了网坛的紫禁之巅！") ||
          checkAndAdd("大满贯冠军", "大满贯冠军", "赢得首个大满贯冠军，你终于不再被叫“潜力股”，你是真正的王者！") ||
          checkAndAdd("世界前3", "世界排名升至前3", "你的照片出现在每一本网球杂志的封面。") ||
          checkAndAdd("世界前10", "世界排名升至前10", "你是真正的顶级球员，哪怕是费德勒也要研究你的录像。") ||
          checkAndAdd("多座大满贯", "连续获得多个大满贯", "你统治了这片赛场，奖杯多到家里快放不下了。") ||
          checkAndAdd("大满贯四强", "打进大满贯四强", "全世界开始认识你，赞助合同像雪片一样飞来。") ||
          checkAndAdd("大满贯第二周", "打进大满贯第二周", "在体能极限的对抗中，你展现了非凡的意志。") ||
          checkAndAdd("大满贯首胜", "赢下首场大满贯正赛", "你意识到这里的气氛完全不同，每一球都决定生死。") ||
          checkAndAdd("澳网外开", "收到澳网外卡邀请", "第一次踏上墨尔本公园，你被这里的阳光和呐喊震撼了。");
        } else if (newLevel >= 6.5) {
          checkAndAdd("巡回赛冠军", "获得巡回赛冠军", "第一次真正被主流媒体关注，你的名字成了头版。") ||
          checkAndAdd("巡回赛四强", "打进巡回赛四强", "你的名字开始出现在签表中段，不再是那个陪跑的小透明。") ||
          checkAndAdd("巡回赛首胜", "巡回赛正赛赢球", "在职业赛场的第一场胜利，标志着你正式跨入精英行列。");
        } else if (newLevel >= 5.0) {
          checkAndAdd("排名爬升", "排名开始爬升", "连续多站比赛稳定拿分，你的职业排名正在疯狂跳动。") ||
          checkAndAdd("职业低级别冠军", "职业低级别赛事冠军", "奖金刚好覆盖差旅费，但那是你职业生涯的第一座‘奖杯’。") ||
          checkAndAdd("职业首胜", "职业正赛首胜", "在职业级别比赛中赢下一场正赛。你属于这个圈子。") ||
          checkAndAdd("比赛节奏", "理解比赛节奏", "打了一场超过3小时的拉锯战，你终于理解了网球博弈的真谛。");
        } else if (newLevel >= 3.5) {
          checkAndAdd("受邀高水平赛", "受邀参加高水平比赛", "被邀请参加更高水平的比赛，而不是自己去海选排队。") ||
          checkAndAdd("地区级冠军", "获得地区级赛事冠军", "走在当地球馆，开始有人找你合影或求指导。") ||
          checkAndAdd("业余四强", "业余赛事打进四强", "在高水平业余赛事中证明了自己，你已经不再是弱旅。") ||
          checkAndAdd("击败年轻对手", "击败年轻对手", "第一次击败体力明显优于自己的后生，经验和脑子赢了！");
        } else if (newLevel >= 2.0) {
          checkAndAdd("业余首胜", "第一次赢下业余比赛", "你开始认真保存比分截图，并兴奋地发了朋友圈。") ||
          checkAndAdd("完整比赛", "完成一场完整比赛", "没有中途退赛，没有想摔拍子。你终于真正开始享受网球了。");
        }
      }

      if (levelUpType === 'normal' && newLevel > prev.level) {
        levelUpType = 'level';
        milestoneTitle = `🎉 球技突破：${newLevel.toFixed(1)}`;
        milestoneMsg = `经过漫长的磨砺，你达到了 NTRP ${newLevel.toFixed(1)} 水平！\n现在你的球速和控制力都不可同日而语。`;
        addLog(`进阶！等级提升至 ${newLevel.toFixed(1)}！`, "gain");
      }

      const preEventPlayer = { ...prev, stats: newStats, spent: newSpent, days: newDays, level: newLevel };
      const { player: postEventPlayer, eventMsg, choices } = checkEvents(preEventPlayer);

      if (levelUpType !== 'normal') {
        setCurrentFeedback({ title: milestoneTitle, msg: milestoneMsg, choices, type: levelUpType });
      } else {
        setCurrentFeedback({ title: action.name, msg: decisionFeedback + (eventMsg ? "\n\n" + eventMsg : ""), choices, type: 'normal' });
      }
      
      return postEventPlayer;
    });
  };

  const getTitle = () => TITLES.find(t => player.level >= t.min && player.level <= t.max)?.title || "无名小卒";

  if (!gameStarted) return <StartScreen onStart={handleStartGame} onRandomName={generateRandomName} />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {/* 置顶信息模块 */}
      <div className="bg-emerald-900 text-white shadow-2xl sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-2 flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black text-yellow-400">{player.level.toFixed(1)}</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter">{getTitle()}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs font-black">
              <span className="flex items-center gap-0.5 text-blue-200"><Calendar size={12}/>{player.days}d</span>
              <span className="flex items-center gap-0.5 text-emerald-300"><DollarSign size={12}/>{player.spent}</span>
              <span className={`flex items-center gap-0.5 ${player.stats.health < 30 ? 'text-red-500 animate-pulse' : 'text-rose-300'}`}>
                <Heart size={12}/>{player.stats.health}%
              </span>
            </div>
          </div>
          <div className="flex justify-between gap-1 overflow-x-auto no-scrollbar pb-0.5 border-t border-white/10 pt-1.5">
             <MiniStat label="正手" value={player.stats.forehand} />
             <MiniStat label="反手" value={player.stats.backhand} />
             <MiniStat label="发球" value={player.stats.serve} />
             <MiniStat label="截击" value={player.stats.volley} />
             <MiniStat label="步伐" value={player.stats.footwork} />
             <MiniStat label="心态" value={player.stats.mentality} color="bg-orange-500" />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6 mt-2">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <h3 className="font-black text-sm mb-4 flex items-center gap-2 text-slate-500 uppercase tracking-widest">
              <Activity size={18} className="text-emerald-600"/> 技能指标
            </h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-5">
              <ProgressBar label="正手" value={player.stats.forehand} icon={<Zap size={12}/>}/>
              <ProgressBar label="反手" value={player.stats.backhand} icon={<Shield size={12}/>}/>
              <ProgressBar label="发球" value={player.stats.serve} icon={<Target size={12}/>}/>
              <ProgressBar label="截击" value={player.stats.volley} color="bg-blue-500" icon={<Zap size={12}/>}/>
              <ProgressBar label="步伐" value={player.stats.footwork} icon={<Wind size={12}/>}/>
              <ProgressBar label="心态" value={player.stats.mentality} color="bg-orange-500" icon={<Activity size={12}/>}/>
            </div>
          </div>
          
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center">
            <div className={`p-4 rounded-full mb-2 ${player.stats.health < 30 ? 'bg-red-100' : 'bg-rose-50'}`}>
              <Heart size={40} className={`${player.stats.health < 30 ? 'text-red-600 animate-pulse' : 'text-rose-500'}`} />
            </div>
            <h3 className="font-black text-slate-400 text-[10px] uppercase mb-1">身体健康</h3>
            <div className="text-4xl font-black text-slate-800">{player.stats.health}%</div>
          </div>
        </div>

        <div>
          <h3 className="font-black text-sm mb-3 px-2 text-slate-500 uppercase flex items-center gap-2">
            <Activity size={18} className="text-blue-500" /> 今日训练抉择
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {ACTIONS.map(action => (
              <ActionItem key={action.id} action={action} onClick={() => handleAction(action)} />
            ))}
          </div>
        </div>

        <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 shadow-2xl">
          <h3 className="font-black text-sm mb-4 flex items-center gap-2 text-emerald-400 uppercase tracking-widest">
            <BookOpen size={18}/> 职业日志
          </h3>
          <div className="space-y-2 max-h-52 overflow-y-auto custom-scrollbar pr-2">
            {eventLog.length === 0 && <p className="text-slate-600 italic text-xs">等待你的第一步挥拍。</p>}
            {eventLog.map((log, idx) => (
              <div key={idx} className={`text-[11px] border-l-2 pl-3 py-1 ${getLogStyle(log.type)}`}>
                <span className="opacity-30 mr-2 font-mono">D.{log.day}</span> {log.message}
              </div>
            ))}
          </div>
        </div>

        {/* 底部署名 */}
        <div className="text-center pt-8 pb-4 space-y-1">
          <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Made by LimeACE & AI</p>
          <p className="text-[10px] text-slate-300 font-medium">联系：小红书 @青柠LimeACE</p>
        </div>
      </div>

      {currentFeedback && (
        <Modal onClose={() => !currentFeedback.choices && setCurrentFeedback(null)}>
          <div className={`p-8 relative overflow-hidden ${currentFeedback.type !== 'normal' ? 'animate-celebration' : ''}`}>
            {currentFeedback.type !== 'normal' && (
              <div className="absolute inset-0 pointer-events-none z-0">
                <div className="confetti-container">
                   {[...Array(20)].map((_, i) => (
                     <div key={i} className={`confetti confetti-${i % 5}`}>🎾</div>
                   ))}
                </div>
              </div>
            )}
            <div className={`relative z-10 px-3 py-1 rounded-full text-[10px] font-black inline-block mb-3 uppercase tracking-widest ${
              currentFeedback.type === 'milestone' ? 'bg-yellow-100 text-yellow-700' : 
              currentFeedback.type === 'level' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-50 text-emerald-700'
            }`}>
              {currentFeedback.type === 'milestone' ? '重大里程碑' : currentFeedback.type === 'level' ? '技术突破' : '每日反馈'}
            </div>
            <h2 className="relative z-10 text-2xl font-black mb-4 text-slate-800 leading-tight">
              {currentFeedback.title}
            </h2>
            <div className="relative z-10 text-slate-600 leading-relaxed mb-8 whitespace-pre-wrap text-sm border-l-4 border-slate-100 pl-4 py-2 italic">
              {currentFeedback.msg}
            </div>
            <div className="space-y-3 relative z-10">
              {currentFeedback.choices ? (
                currentFeedback.choices.map((choice, i) => (
                  <button key={i} onClick={choice.action} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg">
                    {choice.label}
                  </button>
                ))
              ) : (
                <button onClick={() => setCurrentFeedback(null)} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black shadow-lg">
                  收到，继续涨球
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {showReview && (
        <Modal onClose={() => setShowReview(false)}>
          <div className="p-8 relative text-center">
            <button onClick={() => setShowReview(false)} className="absolute top-6 right-6 text-slate-300"><X size={24} /></button>
            <h2 className="text-3xl font-black mb-8 text-slate-800 tracking-tighter italic">职业结案报告</h2>
            <div className="space-y-4 mb-8 text-left">
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase">坚持天数</p>
                  <p className="text-2xl font-black text-slate-700">{player.days}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase">累计烧钱</p>
                  <p className="text-2xl font-black text-emerald-600">¥{player.spent}</p>
                </div>
              </div>
              <div className="bg-emerald-800 p-6 rounded-3xl text-center text-white">
                <p className="text-[10px] opacity-60 font-black mb-1 uppercase">最终造诣</p>
                <p className="text-3xl font-black italic">{player.level.toFixed(1)} / 7.0</p>
                <p className="text-xs font-bold opacity-80 mt-1">【{getTitle()}】</p>
              </div>
              {player.achievements.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 font-black uppercase ml-1">里程碑成就</p>
                  <div className="flex flex-wrap gap-1.5">
                    {player.achievements.map((ach, idx) => (
                      <span key={idx} className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-lg text-[10px] font-black border border-yellow-200">
                        {ach}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => window.location.reload()} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-2"><RefreshCcw size={20}/> 再战一次</button>
          </div>
        </Modal>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes confetti-fall {
          0% { transform: translateY(-50px) rotate(0deg) scale(0); opacity: 0; }
          20% { opacity: 1; transform: translateY(0px) rotate(45deg) scale(1.2); }
          100% { transform: translateY(600px) rotate(720deg) scale(0.8); opacity: 0; }
        }
        .confetti-container { position: absolute; width: 100%; height: 100%; top: 0; left: 0; overflow: hidden; }
        .confetti { position: absolute; font-size: 32px; animation: confetti-fall 3.5s ease-out forwards; top: -50px; }
        .confetti-0 { left: 10%; animation-delay: 0s; }
        .confetti-1 { left: 30%; animation-delay: 0.3s; }
        .confetti-2 { left: 50%; animation-delay: 0.1s; }
        .confetti-3 { left: 70%; animation-delay: 0.5s; }
        .confetti-4 { left: 90%; animation-delay: 0.2s; }
        .animate-celebration { animation: celebration-bg 2s infinite; }
        @keyframes celebration-bg {
          0% { background-color: white; }
          50% { background-color: #fefce8; }
          100% { background-color: white; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};

const MiniStat: React.FC<{label: string, value: number, color?: string}> = ({label, value, color = "bg-emerald-500"}) => (
  <div className="flex flex-col items-center shrink-0 min-w-[40px]">
    <span className="text-[9px] font-black opacity-40">{label}</span>
    <span className="text-[11px] font-black text-white/90">{value.toFixed(0)}</span>
  </div>
);

const ProgressBar: React.FC<{label: string, value: number, color?: string, icon?: React.ReactNode}> = ({label, value, color = "bg-emerald-500", icon}) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
      <span className="flex items-center gap-1">{icon}{label}</span>
      <span className="text-slate-800">{value.toFixed(0)}</span>
    </div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
      <div className={`h-full ${color} transition-all duration-1000 shadow-sm`} style={{ width: `${value}%` }}></div>
    </div>
  </div>
);

const ActionItem: React.FC<{action: Action, onClick: () => void}> = ({action, onClick}) => {
  interface ImpactBadge { label: string; style: string; }
  const getImpactBadges = (): ImpactBadge[] => {
    const badges: ImpactBadge[] = [];
    const statNames: Record<string, string> = { forehand: '正手', backhand: '反手', serve: '发球', volley: '截击', footwork: '步伐', mentality: '心态' };
    Object.entries(action.statsGain).forEach(([k, v]) => {
      const val = v as number;
      if (val > 0) {
        if (val >= 7) badges.push({ label: `${statNames[k]}↑↑`, style: 'bg-blue-600 text-white border-blue-600' });
        else badges.push({ label: `${statNames[k]}↑`, style: 'bg-sky-100 text-sky-600 border-sky-200' });
      } else if (val < 0) {
        const absVal = Math.abs(val);
        if (absVal >= 25) badges.push({ label: `${statNames[k]}↓↓`, style: 'bg-orange-500 text-white border-orange-500' });
        else badges.push({ label: `${statNames[k]}↓`, style: 'bg-yellow-100 text-yellow-700 border-yellow-200' });
      }
    });
    if (action.healthImpact !== 0) {
      const val = action.healthImpact;
      if (val > 0) {
        if (val >= 7) badges.push({ label: '体能↑↑', style: 'bg-blue-600 text-white' });
        else badges.push({ label: '体能↑', style: 'bg-sky-100 text-sky-600' });
      } else {
        const absVal = Math.abs(val);
        if (absVal >= 25) badges.push({ label: '体能↓↓', style: 'bg-orange-500 text-white' });
        else badges.push({ label: '体能↓', style: 'bg-yellow-100 text-yellow-700' });
      }
    }
    return badges;
  };

  return (
    <button onClick={onClick} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm transition-all hover:shadow-xl active:scale-[0.97] text-left relative overflow-hidden group">
      <div className="flex justify-between items-start mb-1">
        <h4 className="font-black text-slate-800 text-base">{action.name}</h4>
        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded border ${action.cost > 0 ? 'text-rose-500 border-rose-100' : 'text-emerald-600 border-emerald-100'}`}>
          {action.cost === 0 ? '免费' : action.cost < 0 ? `+¥${Math.abs(action.cost)}` : `¥${action.cost}`}
        </span>
      </div>
      <p className="text-[10px] text-slate-400 mb-3 leading-tight h-8 italic">"{action.description}"</p>
      <div className="flex flex-wrap gap-1">
        {getImpactBadges().map((badge, i) => (
          <span key={i} className={`text-[9px] px-1.5 py-0.5 rounded font-black border ${badge.style}`}>{badge.label}</span>
        ))}
      </div>
    </button>
  );
};

const Modal: React.FC<{onClose: () => void, children: React.ReactNode}> = ({children}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
    <div className="bg-white rounded-[2rem] w-full max-w-sm shadow-2xl overflow-hidden animate-in zoom-in slide-in-from-bottom-4">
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
          <div className="text-7xl mb-4 animate-bounce">🎾</div>
          <h1 className="text-4xl font-black italic uppercase leading-none">网球涨球<br/><span className="text-yellow-400">模拟器</span></h1>
          <p className="text-[10px] text-emerald-300 font-bold uppercase tracking-widest">NTRP 1.0 TO 7.0 涨球之路。决策有代价，成长不是线性的，涨球≠盲目练。</p>
        </div>
        <div className="space-y-4">
          <div className="flex gap-2 bg-white/10 p-2 rounded-2xl">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="输入名号..." className="flex-1 bg-transparent px-4 py-3 text-sm font-bold outline-none" />
            <button onClick={() => setName(onRandomName())} className="bg-white/10 p-3 rounded-xl">🎲</button>
          </div>
          <button onClick={() => onStart(name)} className="w-full bg-yellow-400 text-emerald-950 font-black py-5 rounded-[2rem] shadow-2xl uppercase">开启网球人生</button>
        </div>
      </div>
    </div>
  );
};

const getLogStyle = (type: HistoryEvent['type']) => {
  switch(type) {
    case 'gain': return 'border-emerald-500 text-emerald-600 bg-emerald-50/30';
    case 'loss': return 'border-rose-500 text-rose-600 bg-rose-50/30';
    case 'event': return 'border-yellow-400 text-yellow-700 bg-yellow-50/30 font-bold';
    default: return 'border-slate-300 text-slate-500';
  }
};

export default App;
