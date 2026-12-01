/**
 * 自检熔断层（round-59）
 *
 * 设计原则：不硬碰检测，而是「发现即停手 + 前台说清楚」。
 * 用户原话：「监测到脚本内其实内置了触发机制，如果脚本触发的话就会被提醒，
 * 那我们就直接在前台提示『不要点这里，因为会被检测』。」
 *
 * 三条链路：
 *   ① 监听：页面出现「检测到异常脚本」文案 → 立即熔断，本次会话不再合成点击
 *   ② 提示：危险动作超频时，用面板或页面 toast 明确告知用户
 *   ③ 探测：初始化时扫一遍内联脚本，看页面是否带 notTrustScript 特征
 *
 * 为什么不做自动绕过：智慧树判定是 `arg instanceof PointerEvent && !arg.isTrusted`，
 * 换事件类型即可绕；但平台随时可加规则，停手交人的成本远低于被封。
 */
(function () {
  'use strict';
  const ZHS = window.ZHS;
  if (!ZHS) return;
  // 重入守卫：SPA 二次注入时直接退出，避免监听器叠加
  if (ZHS.__mod16_selfguard) return;
  ZHS.__mod16_selfguard = true;

  const DETECT_PAT = /检测到异常脚本|请关闭插件|异常脚本/;
  const ACTION_WARN_AT = 3;      // 同类危险动作第几次开始提示
  const FULL_SCAN_MS = 8000;     // 全量兜底扫描间隔

  let blocked = false;
  let blockedAt = 0;
  let lastAlertAt = 0;
  let riskKnown = false;
  let riskChecked = false;
  const counts = Object.create(null);
  let scanning = false;

  function enabled() {
    return !ZHS.config || ZHS.config.selfGuard !== false;
  }

  /** 页面 toast：面板不可用时的前台提示 */
  function toast(msg, type) {
    try {
      const id = '__zhs_selfguard_toast';
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement('div');
        el.id = id;
        el.style.cssText =
          'position:fixed;top:16px;left:50%;transform:translateX(-50%);' +
          'max-width:80vw;padding:10px 16px;border-radius:8px;z-index:2147483000;' +
          'font:13px/1.5 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;' +
          'box-shadow:0 6px 20px rgba(0,0,0,.14);pointer-events:none;';
        document.body.appendChild(el);
      }
      const warn = type !== 'info';
      el.style.background = warn ? '#fff3cd' : '#e8f4ff';
      el.style.color = warn ? '#7a5b00' : '#0b4a7a';
      el.style.border = '1px solid ' + (warn ? '#ffe08a' : '#b6dcff');
      el.textContent = msg;
      clearTimeout(el._t);
      el._t = setTimeout(() => { try { el.remove(); } catch (e) {} }, 9000);
    } catch (e) { /* 忽略 */ }
  }

  /** 前台提示（节流）。面板可用走面板，否则走 toast */
  function alertOnce(msg, gapMs) {
    const now = Date.now();
    if (now - lastAlertAt < (gapMs == null ? 15000 : gapMs)) return;
    lastAlertAt = now;
    try {
      if (ZHS.panel && typeof ZHS.panel.alert === 'function') {
        ZHS.panel.alert(msg, 'warn', 7000);
      } else {
        toast(msg, 'warn');
      }
    } catch (e) { /* 忽略 */ }
    if (ZHS.Log) ZHS.Log.warn('[自检] ' + msg);
  }

  /** 熔断：本次会话不再合成点击 */
  function trip(source) {
    if (blocked) return;
    blocked = true;
    blockedAt = Date.now();
    if (ZHS.Log) ZHS.Log.warn('[自检] 触发熔断：' + source);
    alertOnce('检测到平台反脚本校验，已停止合成点击。剩下的请手动完成。', 0);
  }

  function textLooksDetected(t) {
    return !!t && t.length < 4000 && DETECT_PAT.test(t);
  }

  /** 扫一遍新增节点，命中检测文案就熔断 */
  function scanAdded(nodes) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n || n.nodeType !== 1) continue;
      try {
        if (textLooksDetected(n.textContent)) { trip('新增节点含检测文案'); return; }
      } catch (e) { /* 忽略 */ }
    }
  }

  /** 全量兜底扫描 */
  function fullScan() {
    if (blocked || scanning) return;
    scanning = true;
    try {
      const body = document.body;
      if (body && textLooksDetected(body.innerText)) trip('页面全文扫描命中');
    } catch (e) { /* 忽略 */ }
    scanning = false;
  }

  /**
   * 探测页面是否带反脚本特征：扫内联 <script> 文本里有没有 notTrustScript。
   * 只做一次，结果缓存。仅用于提示，不改变行为。
   */
  function probePage() {
    if (riskChecked) return riskKnown;
    riskChecked = true;
    try {
      const scripts = document.querySelectorAll('script:not([src])');
      for (let i = 0; i < scripts.length; i++) {
        const t = scripts[i].textContent;
        if (t && (t.indexOf('notTrustScript') !== -1 || t.indexOf('checkoutNotTrustScript') !== -1)) {
          riskKnown = true;
          break;
        }
      }
    } catch (e) { /* 忽略 */ }
    if (riskKnown) {
      if (ZHS.Log) ZHS.Log.warn('[自检] 当前页面前端含 notTrustScript 特征：合成点击会被判定');
      alertOnce('当前页面带反脚本校验，合成点击可能被判定。脚本会尽量走无点击路径。', 0);
    }
    return riskKnown;
  }

  /**
   * 记录一次危险动作。同一类动作超过阈值时前台提示一次。
   * @param {string} action 动作名，如 '合成点击选项' / '合成点击目录'
   */
  function note(action) {
    if (!enabled()) return;
    counts[action] = (counts[action] || 0) + 1;
    if (counts[action] === ACTION_WARN_AT) {
      alertOnce(
        '已连续' + ACTION_WARN_AT + '次「' + action + '」。若页面出现异常脚本提示，请立即停止脚本并手动操作。',
        0
      );
    }
  }

  function watch() {
    if (!enabled()) return;
    try {
      const ob = new MutationObserver((records) => {
        for (let i = 0; i < records.length; i++) {
          const added = records[i].addedNodes;
          if (added && added.length) scanAdded(added);
        }
      });
      ob.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) { /* 忽略 */ }
    setInterval(fullScan, FULL_SCAN_MS);
    // 页面初始就带着检测弹窗的情况（刷新回来 / 脚本晚注入）
    setTimeout(fullScan, 1200);
    setTimeout(probePage, 2500);
  }

  ZHS.SelfGuard = {
    isBlocked: () => blocked,
    blockedAt: () => blockedAt,
    riskKnown: () => riskKnown,
    trip,
    note,
    alertOnce,
    toast,
    probePage,
    reset() { blocked = false; blockedAt = 0; countsReset(); },
    snapshot() {
      return {
        blocked,
        riskKnown,
        counts: Object.assign({}, counts),
      };
    },
  };

  function countsReset() {
    for (const k in counts) delete counts[k];
  }

  watch();
})();
