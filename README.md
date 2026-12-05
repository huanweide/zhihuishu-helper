# rei · 网课助手（智慧树 / 全平台）

> **一个文件，30+ 网课平台。** 自动看课、自动答题、断点续播、倍速静音。
> 智慧树 / 知到 / 超星学习通 / 雨课堂 / 中国大学MOOC / 职教云 / 智慧职教 / 学堂在线 …

[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-orange)](https://www.tampermonkey.net/)
[![Platforms](https://img.shields.io/badge/platforms-30%2B-blue)](#覆盖平台)
[![Version](https://img.shields.io/badge/version-2.0.0-brightgreen)](CHANGELOG.md)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 安装

1. 浏览器装 [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Edge / Firefox 都行）
2. 点下面的链接 → Tampermonkey 弹出安装页 → 点「安装」

**https://cdn.jsdelivr.net/gh/huanweide/zhihuishu-yuketang-xuexitong-helper@main/dist/rei-course-assistant.user.js**

> 装之前先把旧版（木金网课助手、旧的 Rui / 智慧树助手）在 Tampermonkey 里全部删掉。
> 两个脚本同时存在会抢页面 DOM，表现就是「点了没反应」。

打不开直链就去 [Releases](https://github.com/huanweide/zhihuishu-yuketang-xuexitong-helper/releases) 下载同名文件，直接拖进浏览器。

---

## 覆盖平台

| 平台 | 看课 | 自动跳节 | 答题 |
|---|:---:|:---:|:---:|
| 智慧树 / 知到 | ✅ | ✅ | ✅ |
| 超星学习通 | ✅ | ✅ | ✅ |
| 雨课堂（v2 / 直播 / 回顾） | ✅ | ✅ | ✅ |
| 中国大学MOOC | ✅ | ✅ | ✅ |
| 职教云 / 智慧职教 | ✅ | ✅ | ✅ |
| 学堂在线 / 其他 20+ 校平台 | ✅ | ✅ | ✅ |

按域名自动识别：打开谁家的课，就只跑谁家的逻辑。

---

## 怎么用

1. 打开课程页（有任务点列表 / 视频 / 作业的那个页面）
2. 右下角出现悬浮面板，按面板里的「使用教程」走
3. 自动看课：点面板上的启动按钮，之后自动连播到课程结束

内置：1.5× 静止音、断点续播、被暂停自动恢复、播完自动下一节、课中弹题自动作答。

---

## 我们做的改造

| 项 | 说明 |
|---|---|
| 品牌 | 名称、主页、更新源全部指向本仓库 |
| 视觉 | 暖橙主色 `#FF8A3D`、8px 圆角、中文字体优先、hover / active 反馈 |
| 清理 | 移除原项目的商业域名、付费题库推广、交流群与桌面端入口 |
| 增量 | 右下角「打印 / 存 PDF」，浏览器原生打印，图片不丢 |
| 题库 | 保留开源 TikuAdapter 协议，可接自建服务，不依赖付费通道 |

---

## 边界（必须说清楚）

- **不做正式监考考试**，不代考
- **不破解验证码 / 滑块**，遇到即停手
- 只填不交卷：作业与测验的提交永远手动
- 自行承担使用风险，并遵守所在学校规定

不存在「完全不被检测」的前端脚本。`event.isTrusted` 与行为统计分布是浏览器运行时事实，任何用户脚本都消除不了。

---

## 致谢与许可

内核源自 **木金网课助手 4.16.3**（MIT），本仓库做了品牌替换、商业入口清理、视觉改造与打印入口。

原项目地址：`https://wk.bobo91.com`（已从代码中移除，仅作署名）。

本项目以 [MIT](LICENSE) 协议开源。

---

## 反馈

- Bug / 功能建议：[GitHub Issues](https://github.com/huanweide/zhihuishu-yuketang-xuexitong-helper/issues)
- 更新记录：[CHANGELOG.md](CHANGELOG.md)
