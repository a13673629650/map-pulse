# 地图共振 MapPulse

> 把聊天装进地图 —— 高德地图大赛 V2 形式 B 参赛作品
> V1 图知认证已通过 · 个人参赛

## 功能

聊天以**地图悬浮气泡**的形式呈现：每个聊天对象是一个卡通科技感角色，作为自定义 Marker 浮现在地图上，点击头像即展开悬浮聊天气泡与对话，并可一键规划到对方的路线。

## 高德能力调用清单（6 项，均已真实调用）

| 序号 | 能力 | 用途 |
|:---:|---|---|
| 01 | `AMap.Map` | 深色科技底图渲染、缩放拖拽 |
| 02 | `AMap.Marker` | 卡通角色头像作为自定义地图节点 |
| 03 | `AMap.InfoWindow` | 悬浮聊天气泡 |
| 04 | `AMap.Geolocation` | 定位 + 附近距离计算 |
| 05 | `AMap.Geocoder` | 逆地理编码（坐标转地点名） |
| 06 | `AMap.Direction` | 步行路径规划 |

页面右上角「⚡ 能力清单」按钮可实时查看每项能力的调用记录（含时间戳），可直接作为评审举证。

## 当前配置状态（已就绪 ✅）

- ✅ **高德 Web 端 Key + 安全密钥**：已填入 `js/config.js`，并在脚本加载前注入 `_AMapSecurityConfig`
- ✅ **GitHub 用户名 / 仓库名**：`a13673629650` / `map-pulse`，已写入 `deploy.sh`
- ⚠️ **域名白名单**：需在高德控制台确认（见下方）

## 本地运行

```bash
cd map-pulse
python -m http.server 8899
# 浏览器打开 http://localhost:8899
```

填了 Key，本地访问会直接加载真实高德地图。

## ⚠️ 提交前唯一要确认的一步：域名白名单

在高德控制台 → 应用管理 → 对应应用 → 编辑该 Web 端 Key，确认**域名白名单**包含：

```
localhost
127.0.0.1
a13673629650.github.io
```

不配白名单，线上地图会加载失败（报 `INVALID_USER_SCODE` 或被拒绝）。本地 `localhost` 已列，提交前主要是补 GitHub Pages 域名。

> 安全说明：Web 端 Key + securityJsCode 配套出现在前端是高德官方机制，靠域名白名单保护。密钥已随代码提交到公开仓库，因此**域名白名单是唯一防线，务必配置**。Web 服务 Key 的安全密钥不得放前端（本项目未使用 Web 服务 Key）。

## 发布到 GitHub Pages

```bash
bash deploy.sh
```

脚本会自动 git init / commit / push 到 `https://github.com/a13673629650/map-pulse.git`。
首次需先在 GitHub 新建公开仓库 `map-pulse`，然后到仓库 **Settings → Pages → Source** 选 `main` 分支保存。

线上地址：`https://a13673629650.github.io/map-pulse/`

## 目录结构

```
map-pulse/
├── index.html               # 主页面
├── css/style.css            # 深色科技风样式
├── js/
│   ├── config.js            # 高德 Key + 安全密钥（已配置）
│   ├── data.js              # 演示数据（角色/频道/消息）
│   └── app.js               # 6 项高德能力真实调用 + 交互
├── assets/                  # 4 张卡通角色头像
├── AMAP_CAPABILITY_LIST.md  # 能力清单文档（提交用）
├── deploy.sh                # 一键部署脚本（用户名已配）
└── README.md
```

## 说明

- 演示用本地 mock 数据跑通交互；真实多人聊天需 WebSocket + 用户系统，非参赛必需。
- 未填 Key 时自动进入演示模式（静态底图）；当前已填 Key，构成「实际调用高德能力」。
- 角色形象、界面、交互均为原创；数据使用遵循高德开放平台服务条款。
