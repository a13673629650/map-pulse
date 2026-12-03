/**
 * 演示数据：4 个卡通角色 + 附近频道 + 聊天消息
 * 真实多人聊天需 WebSocket + 用户系统；参赛 demo 用本地数据即可跑通交互
 */
window.MAP_PULSE_DATA = {
  // 当前用户位置（上海·人民广场），Geolocation 成功后会被真实坐标覆盖
  me: { lng: 121.4737, lat: 31.2304, name: '我' },

  characters: [
    {
      id: 'fox',
      name: '小狐',
      title: '星海向导',
      avatar: 'assets/fox.png',
      color: '#22D3EE',
      lng: 121.4792, lat: 31.2288,
      place: '星海广场',
      distance: 320,
      online: true,
      lastMsg: '我在星海广场喷泉这边，灯光要开始啦！',
      time: '21:04',
      messages: [
        { from: 'them', text: '我在星海广场喷泉这边，灯光要开始啦', time: '21:04' },
        { from: 'me', text: '收到！我看看路线，2 分钟到', time: '21:05' },
        { from: 'them', text: '我给你发了地图上的位置，点气泡就能看到', time: '21:05', place: '星海广场 · 中央喷泉' }
      ]
    },
    {
      id: 'robot',
      name: '阿星',
      title: '赛博玩家',
      avatar: 'assets/robot.png',
      color: '#A78BFA',
      lng: 121.4671, lat: 31.2356,
      place: '光年咖啡馆',
      distance: 680,
      online: true,
      lastMsg: '有人拼车去海边吗？',
      time: '20:58',
      messages: [
        { from: 'them', text: '有人拼车去海边吗？', time: '20:58' },
        { from: 'me', text: '几点出发？', time: '20:59' }
      ]
    },
    {
      id: 'cat',
      name: '喵屋',
      title: '夜猫子',
      avatar: 'assets/cat.png',
      color: '#F472B6',
      lng: 121.4820, lat: 31.2196,
      place: '赛博港湾',
      distance: 1200,
      online: true,
      lastMsg: '我先到啦，快来！',
      time: '20:47',
      messages: [
        { from: 'them', text: '我先到啦，快来！', time: '20:47' }
      ]
    },
    {
      id: 'alien',
      name: 'ET',
      title: '星际旅人',
      avatar: 'assets/alien.png',
      color: '#34D399',
      lng: 121.4560, lat: 31.2380,
      place: '云端公园',
      distance: 2400,
      online: false,
      lastMsg: '这边的星空超好看',
      time: '20:31',
      messages: [
        { from: 'them', text: '这边的星空超好看', time: '20:31' }
      ]
    }
  ],

  channels: [
    { name: '星海广场·夜聊', msg: '小狐：今晚的灯光秀绝了！', distance: '320m', unread: 3, char: 'fox' },
    { name: '光年咖啡馆', msg: '阿星：定位发你了，等你', distance: '680m', unread: 0, char: 'robot' },
    { name: '赛博港湾·潮人区', msg: '喵屋：有人一起去吗？', distance: '1.2km', unread: 0, char: 'cat' },
    { name: '云端公园·徒步', msg: 'ET：这里的星空好美', distance: '2.4km', unread: 0, char: 'alien' },
    { name: '午夜电台·树洞', msg: '小机器人：晚安，各位', distance: '2.9km', unread: 0, char: 'robot' }
  ]
};
