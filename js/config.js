/**
 * 地图共振 MapPulse —— 全局配置
 * ============================================================
 * 高德 Web 端 (JS API) Key + 安全密钥已配置。
 * 必须在高德脚本加载前设置 window._AMapSecurityConfig，
 * 否则新版 Key 会报 INVALID_USER_SCODE 导致地图白屏。
 *
 * 安全说明：Web 端 Key 靠「域名白名单」保护，安全密钥配合 Key
 * 在前端使用是高德官方机制。但请务必在高德控制台把白名单设为：
 *   localhost
 *   127.0.0.1
 *   a13673629650.github.io
 * 不配白名单，地图会被高德拦截。
 * ============================================================
 */
window.MAP_PULSE_CONFIG = {
  // 高德 Web 端 (JS API) Key
  AMAP_WEB_KEY: '489cc8f9ccaead60bed808feec5ed76b',

  // 该 Key 对应的安全密钥（JS API 2.0 新版 Key 必填）
  AMAP_SECURITY_CODE: '59316781879710604bdfe01b30f45323',

  // JS API 版本
  AMAP_VERSION: '2.0',

  // 默认地图中心（上海·人民广场附近）
  DEFAULT_CENTER: [121.4737, 31.2304],
  DEFAULT_ZOOM: 14,

  // Key 缺失时自动降级为演示模式；当前已填 Key，真实地图生效
  DEMO_MODE_WHEN_NO_KEY: true
};

// 高德 JS API 2.0 安全密钥 —— 必须在 webapi.amap.com 脚本加载前注入
window._AMapSecurityConfig = {
  securityJsCode: window.MAP_PULSE_CONFIG.AMAP_SECURITY_CODE
};
