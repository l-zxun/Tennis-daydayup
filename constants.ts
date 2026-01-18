
import { Action } from './types';

export const LOCATIONS = ['虹桥', '新江湾', '小谷围', '望京', '深圳湾', '珠江新城', '静安', '徐汇', '天河', '五道口'];
export const STARS = ['费德勒', '纳达尔', '德约科维奇', '辛纳', '阿尔卡拉斯', '莎拉波娃', '李娜', '穆雷', '小威', '瓦林卡'];

export const INITIAL_PLAYER = {
  name: '',
  level: 1.0,
  days: 1,
  spent: 0,
  achievements: [],
  stats: {
    forehand: 0,
    backhand: 0,
    serve: 0,
    volley: 0,
    footwork: 0,
    mentality: 50,
    health: 100,
  }
};

export const RANDOM_DAILY_STORIES = [
  "球场临时被征用，说是要办‘社区运动会’，你在球场门口看着一群大爷大妈在练太极，陷入了沉思。",
  "球搭子一边热身一边说：‘我今天随便打打。’结果第一个球就跳起来扣杀，差点把你送走。",
  "新换的球拍第一天上场，你全程都在适应它，而不是打球。你觉得这几千块钱可能买了个‘磨合期’。",
  "隔壁场热身随便抡两下，看起来都比你认真准备一个月还稳。你默默把帽子压低了点。",
  "球友突然开始点评你的动作，语气像在给你免费上私教，但他的反手明明比你还抽象。",
  "发球状态极好的一天，但没人录像，你甚至开始怀疑自己刚才是不是出现了幻觉。",
  "刚开始打球就发现球鞋有点滑，你决定相信‘问题不大’，结果每次急停都像是在跳滑步舞。",
  "模仿职业球员发球动作，结果第二拍就想改回原来的，因为你的腰开始发出异响。",
  "和老对手再次交手，对方明显没练，但你还是输了。这种挫败感比断线还难受。",
  "比赛前一晚刷了一小时技术视频，越看越觉得自己是个天才，结果第二天上场发现自己是个‘废柴’。",
  "刚拉好的线手感太好，你开始不敢用力打，生怕把这完美的磅数给‘震’没了。",
  "热身时感觉身体状态爆棚，你默默提高了对今天的预期，结果第一局就送出了四个双误。",
  "被路人问：‘你们这是在比赛吗？’那一刻你挺直了腰，尽管你刚才只是在捡球。",
  "一场球下来，数据都很好，唯独记不住赢了还是输了，只记得那瓶冰镇可乐真好喝。",
  "连续几天都没碰球，你开始怀疑自己是不是已经退役，甚至想去闲鱼挂掉所有装备。",
  "今天打球的人都很友善，没人急着赢，也没人急着走。你觉得网球还是很有魅力的。",
  "收拍离场时，你突然觉得——也许这项运动会陪你很久，哪怕你这辈子都打不到4.0。"
];

export const ACTIONS: Action[] = [
  {
    id: 'coach',
    name: '私教课',
    description: '挥金如土，教练夸你动作帅过费德勒。',
    cost: 800,
    healthImpact: -15,
    statsGain: { forehand: 12, backhand: 12, footwork: 8, serve: 6, volley: 10 },
    icon: ''
  },
  {
    id: 'group',
    name: '上个团课',
    description: '人挤人，主要是在听教练吹牛逼。',
    cost: 150,
    healthImpact: -10,
    statsGain: { forehand: 4, backhand: 4, mentality: 5, volley: 4 },
    icon: ''
  },
  {
    id: 'social',
    name: '快乐畅打',
    description: '看看能不能遇到匹配的球搭子，通常会打很多双打。',
    cost: 50,
    healthImpact: -20,
    statsGain: { mentality: 15, footwork: 6, volley: 10 },
    icon: ''
  },
  {
    id: 'serve_drill',
    name: '发球苦练',
    description: '一个人带一筐球，捡球的时间比发球长。',
    cost: 20,
    healthImpact: -25,
    statsGain: { serve: 18, mentality: -5 },
    icon: ''
  },
  {
    id: 'wall',
    name: '对墙猛抡',
    description: '墙永远不会失误，但你会。',
    cost: 0,
    healthImpact: -15,
    statsGain: { forehand: 8, backhand: 8, footwork: 4, volley: 3 },
    icon: ''
  },
  {
    id: 'machine',
    name: '猛打发球机',
    description: '机器无情，它只管喂球，你只管漏球。',
    cost: 100,
    healthImpact: -20,
    statsGain: { forehand: 10, backhand: 10, volley: 5 },
    icon: ''
  },
  {
    id: 'tournament_sign',
    name: '参加比赛',
    description: '交了报名费，第一轮要是遇到高手就当是旅游了。',
    cost: 500,
    healthImpact: -40,
    statsGain: { mentality: 28, forehand: 7, backhand: 7, serve: 7, volley: 7 },
    icon: ''
  },
  {
    id: 'fitness',
    name: '体能地狱',
    description: '今天练完，明天扶墙。可能会导致严重疲劳。',
    cost: 0,
    healthImpact: -40,
    statsGain: { footwork: 25, health: -5 },
    icon: ''
  },
  {
    id: 'watch_match',
    name: '看网球比赛',
    description: '脑子里已经是大满贯冠军，手上球拍还没拿稳。',
    cost: 0,
    healthImpact: 10,
    statsGain: { mentality: 15 },
    icon: ''
  },
  {
    id: 'buy_racquet',
    name: '买新球拍',
    description: '技术不够，装备来凑。心情极度舒畅。',
    cost: 2000,
    healthImpact: 0,
    statsGain: { mentality: 35 },
    icon: ''
  },
  {
    id: 'spa',
    name: '深度保健',
    description: '按摩技师问你是不是搬砖的，肌肉这么硬。',
    cost: 400,
    healthImpact: 50,
    statsGain: { mentality: 15, health: 40, footwork: 6 },
    icon: ''
  },
  {
    id: 'sparring',
    name: '当陪练赚外快',
    description: '喂球喂到怀疑人生，为了碎银几两。',
    cost: -200,
    healthImpact: -25,
    statsGain: { mentality: -10, footwork: 10, forehand: 5, backhand: 5, volley: 6 },
    icon: ''
  },
  {
    id: 'coaching',
    name: '假装教练',
    description: '误人子弟还是桃李满天下？反正钱到手了。',
    cost: -400,
    healthImpact: -30,
    statsGain: { mentality: -15, serve: 5, volley: 5 },
    icon: ''
  }
];

export const HUMOR_FEEDBACK: Record<string, string[]> = {
  coach: [
    "教练看了看你的正手，叹了口气，把下节课的学费收了。",
    "你感觉自己进步神速，其实是教练喂球太舒服。",
    "教练：'动作很漂亮，就是球一个没进。'"
  ],
  social: [
    "遇到一个高手，你被虐得怀疑人生，感觉网球是圆的，但球拍是方的。",
    "球搭子是个装备党，从头到脚全是拉法同款，水平也就我奶奶级。",
    "打球两小时，发朋友圈文案想了三小时。"
  ],
  serve_drill: [
    "练了一下午发球，邻场的球友以为你在练习'如何精准击中球网'。",
    "你的肩膀在尖叫，你的心在哭泣，你的发球依然是双反王。"
  ],
  tournament_sign: [
    "在抽签表上看到了自己的名字，心跳瞬间加速到180。",
    "对手在场边热身，那个正手听声音就不太好惹..."
  ],
  buy_racquet: [
    "新球拍到手了，虽然你的水平没变，但你的逼格提升了300%。",
    "这个球拍有纳达尔的基因，希望这基因能通过握把传给你。"
  ]
};

export const TITLES = [
  { min: 1.0, max: 1.9, title: "网球模特" },
  { min: 2.0, max: 2.9, title: "入门菜鸟" },
  { min: 3.0, max: 3.9, title: "拉球搭子" },
  { min: 4.0, max: 4.9, title: "球馆常客" },
  { min: 5.0, max: 5.9, title: "俱乐部主力" },
  { min: 6.0, max: 6.9, title: "半职业选手" },
  { min: 7.0, max: 7.0, title: "大满贯巨星" }
];
