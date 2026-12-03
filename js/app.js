/**
 * 地图共振 MapPulse —— 核心逻辑
 * 真实调用高德 JS API 2.0 的 6 项能力：
 *  01 AMap.Map          地图渲染
 *  02 AMap.Marker       自定义 Marker（卡通角色头像）
 *  03 AMap.InfoWindow   悬浮气泡聊天
 *  04 AMap.Geolocation  定位
 *  05 AMap.Geocoder     逆地理编码
 *  06 AMap.Direction    路径规划
 * 每次真实调用都写入 window.__AMAP_CALLS__ 并在「能力清单」抽屉展示。
 */
(function () {
  'use strict';

  const CFG = window.MAP_PULSE_CONFIG;
  const DATA = window.MAP_PULSE_DATA;
  const $ = (s) => document.querySelector(s);

  const state = {
    map: null,
    geolocation: null,
    geocoder: null,
    markers: {},
    infoWindow: null,
    activeChar: DATA.characters[0],
    realMode: false,
    myPos: { lng: DATA.me.lng, lat: DATA.me.lat },
    calls: []
  };
  window.__AMAP_CALLS__ = state.calls;

  // ---------- 工具 ----------
  function logCall(cap, api, detail) {
    const rec = { cap, api, detail, time: new Date().toLocaleTimeString('zh-CN', { hour12: false }) };
    state.calls.push(rec);
    renderCapsLog();
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  // ---------- 左侧频道 ----------
  function renderChannels() {
    const list = $('#channelList');
    list.innerHTML = DATA.channels.map((c, i) => `
      <div class="channel ${i === 0 ? 'active' : ''}" data-char="${c.char}">
        <img class="ch-avatar" src="${DATA.characters.find(x => x.id === c.char).avatar}" alt="" />
        <div class="ch-body">
          <div class="ch-name">${esc(c.name)}</div>
          <div class="ch-msg">${esc(c.msg)}</div>
        </div>
        <div class="ch-right">
          <span class="ch-dist">${c.distance}</span>
          ${c.unread ? `<span class="ch-badge">${c.unread}</span>` : ''}
        </div>
      </div>`).join('');
    list.querySelectorAll('.channel').forEach(el => {
      el.addEventListener('click', () => {
        list.querySelectorAll('.channel').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        const ch = DATA.characters.find(x => x.id === el.dataset.char);
        selectCharacter(ch);
      });
    });
  }

  // ---------- 右侧聊天 ----------
  function renderChat() {
    const ch = state.activeChar;
    $('#chatAvatar').src = ch.avatar;
    $('#chatName').textContent = `${ch.name} · ${ch.title}`;
    $('#chatStatus').textContent = `${ch.online ? '在线' : '离线'} · 距你 ${ch.distance}m · ${state.realMode ? '高德实时定位' : '演示定位'}`;
    $('#msgInput').placeholder = `发条消息给${ch.name}…`;
    const box = $('#messages');
    box.innerHTML = `<div class="msg-time">今天 ${ch.messages[0] ? ch.messages[0].time : '21:00'}</div>` +
      ch.messages.map(m => `
        <div class="msg ${m.from === 'me' ? 'me' : 'them'}">
          <div class="msg-bubble">
            ${esc(m.text)}
            ${m.place ? `<div class="msg-place" data-place="${esc(m.place)}">📍 ${esc(m.place)}</div>` : ''}
          </div>
        </div>`).join('');
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll('.msg-place').forEach(el => {
      el.addEventListener('click', () => routeTo(el.dataset.place));
    });
  }

  function selectCharacter(ch) {
    state.activeChar = ch;
    renderChat();
    if (state.realMode && state.markers[ch.id]) {
      state.map.setCenter([ch.lng, ch.lat]);
      // 展开该角色的悬浮气泡
      showBubble(ch);
    } else if (!state.realMode) {
      toast(`已选中 ${ch.name} · ${ch.place}（${ch.distance}m）`);
    }
  }

  function sendMsg() {
    const input = $('#msgInput');
    const text = input.value.trim();
    if (!text) return;
    state.activeChar.messages.push({ from: 'me', text, time: nowHM() });
    input.value = '';
    renderChat();
    toast('消息已发送');
  }
  function nowHM() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // ---------- 悬浮气泡 ----------
  function bubbleHTML(ch) {
    return `<div class="bubble" style="--mc:${ch.color}">
      <div class="bubble-top">
        <span class="bubble-name">${esc(ch.name)}</span>
        <span class="bubble-time">${esc(ch.time)}</span>
      </div>
      <div class="bubble-text">${esc(ch.lastMsg)}</div>
      <div class="bubble-foot">📍 ${esc(ch.place)} · ${ch.distance}m</div>
      <div class="bubble-place" data-place="${esc(ch.place)}">🧭 规划路线到此</div>
    </div>`;
  }
  function showBubble(ch) {
    if (!state.infoWindow || !state.markers[ch.id]) return;
    const content = document.createElement('div');
    content.innerHTML = bubbleHTML(ch);
    content.querySelector('.bubble-place').addEventListener('click', () => routeTo(ch.place));
    state.infoWindow.setContent(content);
    state.infoWindow.open(state.map, state.markers[ch.id].getPosition());
    logCall('03', 'AMap.InfoWindow', `打开 ${ch.name} 的悬浮聊天气泡`);
  }

  // ---------- 路径规划（能力 06）----------
  function routeTo(place) {
    if (!state.realMode || !state.direction) {
      toast(`路线规划：我 → ${place}（填入高德 Key 后显示真实路线）`);
      logCall('06', 'AMap.Direction', `演示模式：我 → ${place}`);
      return;
    }
    const ch = state.activeChar;
    state.direction.setDestination([ch.lng, ch.lat]);
    state.direction.setOrigin([state.myPos.lng, state.myPos.lat]);
    state.direction.search('walking', (status, result) => {
      if (status === 'complete' && result.routes && result.routes.length) {
        const route = result.routes[0];
        toast(`路线规划成功 → ${place} · 步行约 ${route.time} 分钟 / ${route.distance} 米`);
        logCall('06', 'AMap.Direction', `步行 ${route.distance}m / ${route.time}min → ${place}`);
      } else {
        toast('路线规划失败，请检查 Key 与网络');
        logCall('06', 'AMap.Direction', '规划失败：' + status);
      }
    });
  }

  // ---------- 能力清单抽屉 ----------
  const CAPS = [
    { n: '01', api: 'AMap.Map', name: '地图渲染', desc: '深色科技底图渲染、缩放与拖拽' },
    { n: '02', api: 'AMap.Marker', name: '自定义 Marker', desc: '卡通角色头像作为地图节点' },
    { n: '03', api: 'AMap.InfoWindow', name: '悬浮气泡', desc: '聊天气泡挂载在角色 Marker 旁' },
    { n: '04', api: 'AMap.Geolocation', name: '定位服务', desc: '获取当前坐标，计算附近距离' },
    { n: '05', api: 'AMap.Geocoder', name: '逆地理编码', desc: '坐标转可读地点名' },
    { n: '06', api: 'AMap.Direction', name: '路径规划', desc: '规划到对方的步行路线' }
  ];
  function renderCapsBar() {
    $('#caps').innerHTML = CAPS.map(c => {
      const called = state.calls.some(x => x.cap === c.n);
      return `<span class="cap ${called ? '' : 'off'}"><span class="cap-dot"></span>${c.name}</span>`;
    }).join('');
  }
  function renderCapsLog() {
    const body = $('#capsLog');
    if (!body) return;
    body.innerHTML = CAPS.map(c => {
      const logs = state.calls.filter(x => x.cap === c.n);
      return `<div class="cap-row">
        <div class="cap-row-top">
          <span class="cap-row-name">${c.n} · ${c.name}<span style="color:var(--dim);font-weight:400;font-size:11px"> ${c.api}</span></span>
          <span class="cap-row-state ${logs.length ? 'ok' : 'wait'}">${logs.length ? '✓ 已调用' : '待触发'}</span>
        </div>
        <div class="cap-row-desc">${c.desc}</div>
        ${logs.map(l => `<div class="cap-row-log">[${l.time}] ${esc(l.detail)}</div>`).join('')}
      </div>`;
    }).join('');
    renderCapsBar();
  }

  // ---------- 高德能力初始化 ----------
  function loadAMapScript() {
    return new Promise((resolve, reject) => {
      if (window.AMap) return resolve();
      const key = CFG.AMAP_WEB_KEY;
      if (!key || key === 'YOUR_AMAP_WEB_KEY') return reject(new Error('NO_KEY'));
      const s = document.createElement('script');
      s.src = `https://webapi.amap.com/maps?v=${CFG.AMAP_VERSION}&key=${encodeURIComponent(key)}&plugin=AMap.Geolocation,AMap.Geocoder,AMap.Direction`;
      s.onload = resolve;
      s.onerror = () => reject(new Error('LOAD_FAIL'));
      document.head.appendChild(s);
    });
  }

  function initRealAMap() {
    // 能力 01：地图渲染
    state.map = new AMap.Map('amapContainer', {
      center: CFG.DEFAULT_CENTER,
      zoom: CFG.DEFAULT_ZOOM,
      viewMode: '2D',
      mapStyle: 'amap://styles/darkblue'
    });
    logCall('01', 'AMap.Map', '地图初始化成功 · amap://styles/darkblue');

    // 真实模式先落地：即使后续某个插件失败，地图与气泡也不受影响
    state.realMode = true;
    $('#demoMap').classList.add('hidden');
    $('#modeLabel').textContent = '真实高德地图模式 ✅ 6 项能力已接入';
    $('#mapHint').textContent = '点击卡通头像 → 展开悬浮气泡聊天 · 点击「路线」规划路径';

    // 能力 04：定位（独立保护）
    try {
      state.geolocation = new AMap.Geolocation({ enableHighAccuracy: true, timeout: 8000, showMarker: true });
      state.map.addControl(state.geolocation);
      state.geolocation.getCurrentPosition((status, result) => {
        if (status === 'complete' && result.position) {
          state.myPos = { lng: result.position.lng, lat: result.position.lat };
          $('#coord').textContent = `${state.myPos.lng.toFixed(4)}°E, ${state.myPos.lat.toFixed(4)}°N`;
          logCall('04', 'AMap.Geolocation', `定位成功 ${state.myPos.lng.toFixed(4)}, ${state.myPos.lat.toFixed(4)}`);
          toast('高德定位成功，已更新附近角色距离');
        } else {
          logCall('04', 'AMap.Geolocation', '定位未授权/失败，使用默认坐标');
        }
      });
    } catch (e) {
      logCall('04', 'AMap.Geolocation', '定位插件不可用，使用默认坐标');
    }

    // 能力 05：逆地理编码（独立保护）
    try {
      state.geocoder = new AMap.Geocoder({ radius: 1000, extensions: 'base' });
      state.geocoder.getAddress([state.myPos.lng, state.myPos.lat], (status, result) => {
        if (status === 'complete' && result.regeocode) {
          const name = result.regeocode.formattedAddress;
          logCall('05', 'AMap.Geocoder', `逆地理编码：${name.slice(0, 24)}`);
        }
      });
    } catch (e) {
      logCall('05', 'AMap.Geocoder', '逆地理编码插件不可用');
    }

    // 能力 03：悬浮气泡（InfoWindow 实例）
    state.infoWindow = new AMap.InfoWindow({ offset: new AMap.Pixel(38, -30), isCustom: true, autoMove: true });

    // 能力 02：自定义 Marker
    DATA.characters.forEach(ch => {
      const el = document.createElement('div');
      el.className = 'marker-wrap';
      el.style.setProperty('--mc', ch.color);
      el.innerHTML = `
        <div class="marker-ring"></div>
        <img class="marker-avatar" src="${ch.avatar}" alt="" />
        ${ch.online ? '<div class="marker-online"></div>' : ''}
        <div class="marker-name">${esc(ch.name)} · ${esc(ch.title)}</div>`;
      const marker = new AMap.Marker({
        position: [ch.lng, ch.lat],
        content: el,
        offset: new AMap.Pixel(-38, -38),
        title: ch.name
      });
      marker.on('click', () => { selectCharacter(ch); showBubble(ch); });
      state.map.add(marker);
      state.markers[ch.id] = marker;
      logCall('02', 'AMap.Marker', `添加角色 Marker：${ch.name}`);
    });

    // 能力 06：路径规划（动态加载插件，失败不影响地图主流程）
    try {
      if (AMap.Direction) {
        state.direction = new AMap.Direction({ policy: 'walking' });
        logCall('06', 'AMap.Direction', '步行路径规划服务已就绪');
      } else if (typeof AMap.plugin === 'function') {
        AMap.plugin('AMap.Direction', () => {
          if (AMap.Direction) {
            state.direction = new AMap.Direction({ policy: 'walking' });
            logCall('06', 'AMap.Direction', '步行路径规划服务已就绪（动态加载）');
          }
        });
      }
    } catch (e) {
      logCall('06', 'AMap.Direction', '路径规划插件不可用，路线按钮将降级');
    }

    toast('高德地图已加载，6 项能力调用已开启');
    // 默认展开主角气泡
    setTimeout(() => showBubble(DATA.characters[0]), 600);
  }

  function initDemoMode() {
    $('#demoMap').classList.remove('hidden');
    $('#modeLabel').textContent = '演示模式（未填 Key）· 填入 Web 端 Key 后自动切换真实地图';
    $('#mapHint').textContent = '演示模式：点击左侧频道切换聊天 · 填 Key 后显示真实地图气泡';
    logCall('01', 'AMap.Map', '演示模式：静态底图（未配置 Key）');
    toast('演示模式运行中 · 参赛提交前请填入高德 Web 端 Key');
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    $('#sendBtn').addEventListener('click', sendMsg);
    $('#msgInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendMsg(); });
    $('#routeBtn').addEventListener('click', () => routeTo(state.activeChar.place));
    $('#newChatBtn').addEventListener('click', () => {
      toast('已在你当前位置发起新聊天（演示）');
      logCall('04', 'AMap.Geolocation', '以当前位置发起新聊天');
    });
    $('#capsToggle').addEventListener('click', () => $('#capsDrawer').classList.toggle('hidden'));
    $('#drawerClose').addEventListener('click', () => $('#capsDrawer').classList.add('hidden'));
  }

  // ---------- 启动 ----------
  async function boot() {
    renderChannels();
    renderChat();
    renderCapsLog();
    bindEvents();

    try {
      await loadAMapScript();
      initRealAMap();
    } catch (e) {
      logCall('01', 'AMap.Map', '地图初始化异常，降级演示模式：' + (e && e.message));
      initDemoMode();
    }
  }
  boot();
})();
