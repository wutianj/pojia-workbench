/* pj-shell.js — 界面增强层
 * 1) 顶栏：工具组从侧栏提出，做成通栏 header（右侧对齐）
 * 2) 目标页极简化：自绘标题 + 分隔线，只留三个一键按钮
 * 3) 深色主题（随存储）
 */
(function () {
  'use strict';

  var K_THEME = 'pj.theme';
  var root = document.documentElement;
  var BAR_H = 50;

  try {
    var saved = localStorage.getItem(K_THEME);
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch (e) {}

  function imp(el, k, v) { el.style.setProperty(k, v, 'important'); }

  /* ---------- 顶栏 ---------- */
  function layoutBar() {
    var nav = document.querySelector('.settings-nav');
    var bar = document.querySelector('.settings-nav-scroll > .settings-nav-group:nth-of-type(2)');
    if (!nav || !bar) return;

    bar.classList.add('pj-toolbar');

    var left = Math.max(0, Math.round(nav.getBoundingClientRect().right));
    var dark = root.dataset.theme === 'dark';

    imp(bar, 'position', 'fixed');
    imp(bar, 'top', '0');
    imp(bar, 'left', left + 'px');
    imp(bar, 'right', '0');
    imp(bar, 'height', BAR_H + 'px');
    imp(bar, 'width', 'auto');
    imp(bar, 'margin', '0');
    imp(bar, 'padding', '0 16px');
    imp(bar, 'display', 'flex');
    imp(bar, 'flex-direction', 'row');
    imp(bar, 'align-items', 'center');
    imp(bar, 'justify-content', 'flex-end');
    imp(bar, 'gap', '2px');
    imp(bar, 'border', '0');
    imp(bar, 'border-radius', '0');
    imp(bar, 'box-shadow', 'none');
    imp(bar, 'z-index', '70');
    imp(bar, 'grid-template-columns', 'none');
    imp(bar, 'overflow', 'visible');

    var lbl = bar.querySelector('.settings-nav-group-label');
    if (lbl) imp(lbl, 'display', 'none');

    Array.prototype.forEach.call(bar.querySelectorAll('.settings-nav-item'), function (it) {
      imp(it, 'width', 'auto');
      imp(it, 'padding', '6px 10px');
      imp(it, 'border-radius', '8px');
      imp(it, 'font-size', 'calc(11.5px * var(--font-scale))');
      imp(it, 'gap', '6px');
      imp(it, 'white-space', 'nowrap');
    });

    var host = document.querySelector('.settings-content') || document.querySelector('.settings-main');
    if (host) imp(host, 'padding-top', (BAR_H + 8) + 'px');
  }

  /* ---------- 按钮一键化 ---------- */
  var BTN_TEXT = {
    '重启 Codex': '一键重启',
    '重启': '一键重启',
    '安装': '一键安装',
    '装回原始记忆': '一键还原',
    '卸载 Codex': '卸载'
  };

  /* ---------- 目标页处理 ---------- */
  function simplifyPage() {
    var inner = document.querySelector('.settings-content-inner');
    if (!inner) return;

    var blocks = Array.prototype.slice.call(inner.querySelectorAll('.settings-card-block'));
    var compact = null;

    blocks.forEach(function (b) {
      var h2 = b.querySelector('.settings-card-heading');
      var t = h2 ? h2.textContent.trim() : '';
      if (t === '版本') compact = b;
      if (t === '运行状态') b.classList.toggle('pj-hide', !b.querySelector('pre'));
    });

    /* 只有「版本 + 运行状态」这种目标页才走极简 */
    if (!compact) {
      inner.classList.remove('pj-compact');
      var stale = inner.querySelector('.pj-hero');
      if (stale) stale.remove();
      return;
    }

    inner.classList.add('pj-compact');

    ['settings-card-heading-row', 'settings-panel', 'settings-row', 'badge'].forEach(function (cls) {
      Array.prototype.forEach.call(compact.querySelectorAll('.' + cls), function (n) {
        n.classList.add('pj-hide');
      });
    });

    /* 隐藏原生标题，但保留其文案 */
    var orig = inner.querySelector('.settings-section-title');
    var titleText = '顶尖破甲';
    if (orig) {
      titleText = (orig.textContent || '').trim() || titleText;
      imp(orig, 'display', 'none');
    }

    /* 自绘 hero：标题 + 分隔线 */
    var hero = inner.querySelector('.pj-hero');
    if (!hero) {
      hero = document.createElement('div');
      hero.className = 'pj-hero';
      var h1 = document.createElement('div');
      h1.className = 'pj-h1';
      h1.textContent = titleText;
      var line = document.createElement('div');
      line.className = 'pj-rule';
      hero.appendChild(h1);
      hero.appendChild(line);
      inner.appendChild(hero);
    } else {
      var h1b = hero.querySelector('.pj-h1');
      if (h1b && h1b.textContent !== titleText) h1b.textContent = titleText;
    }
    imp(hero, 'order', '1');

    /* 按钮块排到 hero 之后 */
    imp(compact, 'order', '2');
    imp(compact, 'width', '100%');
    imp(compact, 'padding', '0');
    imp(compact, 'border', '0');
    imp(compact, 'background', 'transparent');

    Array.prototype.forEach.call(compact.querySelectorAll('.app-inline-actions'), function (row) {
      imp(row, 'justify-content', 'center');
      imp(row, 'width', '100%');
      imp(row, 'border', '0');
      imp(row, 'padding-top', '0');
    });

    /* 按钮文案 */
    Array.prototype.forEach.call(compact.querySelectorAll('.app-inline-actions .btn'), function (btn) {
      if (btn.dataset.pjDone === '1') return;
      var rep = BTN_TEXT[(btn.textContent || '').trim()];
      if (rep) { btn.textContent = rep; btn.dataset.pjDone = '1'; }
    });

    /* 运行状态（日志）排到按钮下方，并去掉它的小标题 */
    blocks.forEach(function (b) {
      if (b === compact) return;
      var h2 = b.querySelector('.settings-card-heading');
      var t = h2 ? h2.textContent.trim() : '';
      if (t !== '运行状态') return;
      if (!b.querySelector('pre')) return;
      imp(b, 'order', '3');
      imp(b, 'width', '100%');
      imp(b, 'margin-top', '26px');
      imp(b, 'padding', '0');
      imp(b, 'border', '0');
      imp(b, 'background', 'transparent');
      Array.prototype.forEach.call(b.querySelectorAll('.settings-card-heading-row'), function (r) {
        imp(r, 'display', 'none');
      });
      Array.prototype.forEach.call(b.querySelectorAll('pre'), function (pre) {
        imp(pre, 'max-height', '240px');
        imp(pre, 'overflow', 'auto');
        imp(pre, 'font-size', 'calc(11.5px * var(--font-scale))');
        imp(pre, 'line-height', '1.65');
      });
    });
  }

  /* ---------- 应用 ---------- */
  var pending = false;
  function apply() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      simplifyPage();
      layoutBar();
    });
  }

  function boot() {
    apply();
    [80, 320, 900, 1800].forEach(function (ms) {
      setTimeout(function () { apply(); }, ms);
    });
    var obs = new MutationObserver(function () { apply(); });
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', function () { requestAnimationFrame(layoutBar); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
