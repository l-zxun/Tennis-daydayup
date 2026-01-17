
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

export const ACTIONS: Action[] = [
  {
    id: 'coach',
    name: '私教课',
    description: '挥金如土，教练夸你动作帅过费德勒。',
    cost: 800,
    healthImpact: -15,
    statsGain: { forehand: 8, backhand: 8, footwork: 5, serve: 2 },
    icon: ''
  },
  {
    id: 'group',
    name: '上个团课',
    description: '人挤人，主要是在听教练吹牛逼。',
    cost: 150,
    healthImpact: -10,
    statsGain: { forehand: 2, backhand: 2, mentality: 5 },
    icon: ''
  },
  {
    id: 'social',
    name: '快乐畅打',
    description: '看看能不能遇到匹配的球搭子。',
    cost: 50,
    healthImpact: -20,
    statsGain: { mentality: 15, footwork: 3 },
    icon: ''
  },
  {
    id: 'serve_drill',
    name: '发球苦练',
    description: '一个人带一筐球，捡球的时间比发球长。',
    cost: 20,
    healthImpact: -25,
    statsGain: { serve: 12, mentality: -5 },
    icon: ''
  },
  {
    id: 'wall',
    name: '对墙猛抡',
    description: '墙永远不会失误，但你会。',
    cost: 0,
    healthImpact: -15,
    statsGain: { forehand: 5, backhand: 5, footwork: 2 },
    icon: ''
  },
  {
    id: 'machine',
    name: '猛打发球机',
    description: '机器无情，它只管喂球，你只管漏球。',
    cost: 100,
    healthImpact: -20,
    statsGain: { forehand: 6, backhand: 6 },
    icon: ''
  },
  {
    id: 'tournament_sign',
    name: '试试报名比赛',
    description: '交了报名费，第一轮要是遇到高手就当是旅游了。',
    cost: 500,
    healthImpact: -40,
    statsGain: { mentality: 20, forehand: 5, backhand: 5, serve: 5 },
    icon: ''
  },
  {
    id: 'fitness',
    name: '体能地狱',
    description: '今天练完，明天扶墙。可能会导致严重疲劳。',
    cost: 0,
    healthImpact: -40,
    statsGain: { footwork: 15, health: -5 },
    icon: ''
  },
  {
    id: 'watch_match',
    name: '看网球比赛',
    description: '脑子里已经是大满贯冠军，手上球拍还没拿稳。',
    cost: 0,
    healthImpact: 10,
    statsGain: { mentality: 8 },
    icon: ''
  },
  {
    id: 'buy_racquet',
    name: '买新球拍',
    description: '技术不够，装备来凑。心情极度舒畅。',
    cost: 2000,
    healthImpact: 0,
    statsGain: { mentality: 25 },
    icon: ''
  },
  {
    id: 'spa',
    name: '深度保健',
    description: '按摩技师问你是不是搬砖的，肌肉这么硬。',
    cost: 400,
    healthImpact: 50,
    statsGain: { mentality: 10, health: 30 },
    icon: ''
  },
  {
    id: 'sparring',
    name: '当陪练赚外快',
    description: '喂球喂到怀疑人生，为了碎银几两。',
    cost: -200,
    healthImpact: -25,
    statsGain: { mentality: -10, footwork: 5, forehand: 2, backhand: 2 },
    icon: ''
  },
  {
    id: 'coaching',
    name: '假装教练',
    description: '误人子弟还是桃李满天下？反正钱到手了。',
    cost: -400,
    healthImpact: -30,
    statsGain: { mentality: -15, serve: 2 },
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
  { min: 1.0, max: 2.0, title: "网球馆常驻拍照模特" },
  { min: 2.5, max: 3.5, title: "业余圈知名‘由于’选手" },
  { min: 4.0, max: 5.0, title: "地方俱乐部一哥/姐" },
  { min: 5.5, max: 6.5, title: "省级网坛霸主" },
  { min: 7.0, max: 7.0, title: "大满贯终结者" }
];
