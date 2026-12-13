window.__ModuleLoader__.load({
  id: '@local/dsh-balance-chip',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'balance.chip'
    const STORAGE_KEY = 'dsh.balance-chip.refresh-seconds'
    const DEFAULT_REFRESH_SECONDS = 300
    const REFRESH_OPTIONS = [30, 60, 300, 900, 1800, 3600, 0]

    const MESSAGES = {
      en: {
        'title': 'Balance',
        'popover.aria': 'DeepSeek balance and refresh interval',
        'chip.loading': 'Balance ...',
        'chip.empty': 'Balance 0.00',
        'chip.signedOut': 'Balance --',
        'chip.failed': 'Balance !',
        'chip.unavailable': 'Balance --',
        'wallets.recharge': 'Recharge',
        'wallets.bonus': 'Bonus',
        'wallets.empty': 'No balance returned',
        'updated': 'Updated {time}',
        'interval': 'Refresh interval',
        'interval.off': 'Off',
        'refreshNow': 'Refresh now',
        'seconds': '{n}s',
        'minutes': '{n} min',
        'hours': '{n} h',
        'signedOutHint': 'Sign in to a DeepSeek account to show its balance.',
        'failedHint': 'The balance could not be read.',
        'unavailableHint': 'The account service is unavailable in this Harness.',
        'footer': 'Stored in this browser only',
      },
      zh: {
        'title': '余额',
        'popover.aria': 'DeepSeek 余额与刷新周期',
        'chip.loading': '余额 …',
        'chip.empty': '余额 0.00',
        'chip.signedOut': '余额 --',
        'chip.failed': '余额 !',
        'chip.unavailable': '余额 --',
        'wallets.recharge': '充值余额',
        'wallets.bonus': '赠送余额',
        'wallets.empty': '未返回钱包',
        'updated': '更新于 {time}',
        'interval': '刷新周期',
        'interval.off': '关闭',
        'refreshNow': '立即刷新',
        'seconds': '{n} 秒',
        'minutes': '{n} 分钟',
        'hours': '{n} 小时',
        'signedOutHint': '登录 DeepSeek 账号后显示余额。',
        'failedHint': '余额读取失败。',
        'unavailableHint': '当前 Harness 没有账号服务。',
        'footer': '仅保存在此浏览器',
      },
    }

    const CSS = [
      '.dshbc-root{display:inline-flex;align-items:center;position:relative;min-width:0}',
      '.dshbc-chip{display:inline-flex;align-items:center;gap:4px;max-width:220px;height:28px;padding:0 6px 0 8px;',
      'border:none;border-radius:var(--dsw-radius-sm,6px);outline:none;background:transparent;',
      'color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;font-weight:500;',
      'font-variant-numeric:tabular-nums;cursor:pointer}',
      '.dshbc-chip:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}',
      '.dshbc-chip:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}',
      '.dshbc-chip[data-state="failed"]{color:var(--dsw-alias-state-error-primary)}',
      '.dshbc-chip[data-busy="true"] .dshbc-label{opacity:.6}',
      '.dshbc-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.dshbc-chevron{display:inline-flex;flex:0 0 auto;opacity:.7}',
      '.dshbc-chevron svg{width:12px;height:12px;display:block}',
      '.dshbc-pop{position:fixed;z-index:1400;box-sizing:border-box;display:flex;flex-direction:column;gap:2px;',
      'max-height:min(440px,calc(100dvh - 24px));overflow:auto;padding:8px;',
      'border:0;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);',
      'border-radius:var(--dsw-radius-lg,12px);',
      'background:var(--dsw-menu-surface-fill,var(--dsw-alias-bg-layer-1));',
      'backdrop-filter:var(--dsw-menu-backdrop-filter,blur(24px) saturate(150%));',
      'color:var(--dsw-alias-label-primary);',
      'box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.18));font-size:12px;line-height:18px}',
      '.dshbc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 2px 6px}',
      '.dshbc-title{font-size:12px;font-weight:600}',
      '.dshbc-iconbtn{display:grid;place-items:center;width:24px;height:24px;border:none;border-radius:999px;',
      'background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.dshbc-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}',
      '.dshbc-iconbtn svg{width:14px;height:14px;display:block}',
      '.dshbc-iconbtn[data-spinning="true"] svg{animation:dshbc-spin .9s linear infinite}',
      '@keyframes dshbc-spin{to{transform:rotate(360deg)}}',
      '.dshbc-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:3px 2px}',
      '.dshbc-key{color:var(--dsw-alias-label-secondary)}',
      '.dshbc-val{font-variant-numeric:tabular-nums}',
      '.dshbc-note{padding:2px 2px 6px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;',
      'overflow-wrap:anywhere}',
      '.dshbc-note[data-tone="error"]{color:var(--dsw-alias-state-error-primary)}',
      '.dshbc-sub{padding:2px 2px 4px;color:var(--dsw-alias-label-secondary);font-size:11px}',
      '.dshbc-divider{height:1px;margin:6px 0;background:var(--dsw-alias-border-l1)}',
      '.dshbc-options{display:flex;flex-wrap:wrap;gap:4px;padding:2px}',
      '.dshbc-option{display:inline-flex;align-items:center;height:24px;padding:0 8px;',
      'border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;',
      'color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;cursor:pointer}',
      '.dshbc-option:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}',
      '.dshbc-option[data-selected="true"]{border-color:var(--dsw-alias-brand-primary);',
      'color:var(--dsw-alias-brand-primary);font-weight:600}',
      '.dshbc-foot{padding:6px 2px 0;color:var(--dsw-alias-label-secondary);font-size:10px;opacity:.85}',
    ].join('')

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max)
    }

    function readStoredInterval() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw === null) return DEFAULT_REFRESH_SECONDS
        const value = Number(raw)
        return REFRESH_OPTIONS.indexOf(value) >= 0 ? value : DEFAULT_REFRESH_SECONDS
      } catch (_error) {
        return DEFAULT_REFRESH_SECONDS
      }
    }

    function storeInterval(seconds) {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(seconds))
      } catch (_error) {
        // The preference stays in memory for this page when storage is unavailable.
      }
    }

    function clientVersion() {
      const boot = window.__DSH_BOOT__
      const release = boot === null || typeof boot !== 'object' ? undefined : boot.release
      return release !== null && typeof release === 'object' && typeof release.version === 'string' && release.version !== ''
        ? release.version
        : '0.0.0'
    }

    function groupThousands(value) {
      return value.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    }

    function formatAmount(amount, currency) {
      const symbol = currency === 'CNY' ? '¥' : '$'
      const value = Number(amount)
      if (!Number.isFinite(value)) return `${symbol}${String(amount)}`
      if (value === 0) return `${symbol}0.00`
      const absolute = Math.abs(value)
      if (value < 0) return `-${symbol}${absolute < 0.01 ? '0.01' : groupThousands((Math.floor(absolute * 100) / 100).toFixed(2))}`
      if (absolute < 0.01) return `<${symbol}0.01`
      return `${symbol}${groupThousands((Math.floor(absolute * 100) / 100).toFixed(2))}`
    }

    function formatTime(timestamp) {
      const date = new Date(timestamp)
      if (Number.isNaN(date.getTime())) return '--'
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }

    function intervalLabel(seconds, t) {
      if (seconds === 0) return t('interval.off')
      if (seconds < 60) return t('seconds', { n: seconds })
      if (seconds < 3600) return t('minutes', { n: Math.round(seconds / 60) })
      return t('hours', { n: Math.round(seconds / 3600) })
    }

    /** Keep granted wallets the user can actually spend, like the account panel does. */
    function positiveWallets(wallets) {
      return wallets.filter(wallet => Number(wallet.balance) > 0)
    }

    function describeFailure(error) {
      if (error === null || error === undefined) return null
      const code = typeof error.code === 'string' ? error.code : null
      const message = typeof error.message === 'string' && error.message !== '' ? error.message : null
      const text = [code, message].filter(Boolean).join(': ')
      return text === '' ? null : text
    }

    /** One polling store shared by the chip and the interval popover. */
    function createStore(ctx) {
      let state = {
        status: 'idle',
        wallets: [],
        bonusWallets: [],
        updatedAt: 0,
        error: null,
        intervalSeconds: readStoredInterval(),
      }
      const listeners = new Set()
      let timer = null
      let inflight = null
      let disposed = false

      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        state = { ...state, ...patch }
        emit()
      }

      const schedule = () => {
        if (timer !== null) {
          clearTimeout(timer)
          timer = null
        }
        if (disposed || state.intervalSeconds <= 0) return
        timer = setTimeout(() => {
          timer = null
          void fetchBalance().then(() => { schedule() }, () => { schedule() })
        }, state.intervalSeconds * 1000)
      }

      const fetchBalance = async () => {
        if (disposed) return undefined
        if (inflight !== null) return inflight
        const remote = ctx.remote
        let account
        try {
          account = remote === undefined || remote === null ? undefined : remote.account
        } catch (_error) {
          update({ status: 'unavailable', error: null })
          return undefined
        }
        if (account === undefined || account === null || typeof account.getBalance !== 'function') {
          update({ status: 'unavailable', error: null })
          return undefined
        }
        const request = (async () => {
          update({ status: state.status === 'ready' || state.status === 'refreshing' ? 'refreshing' : 'loading' })
          try {
            const result = await account.getBalance({
              version: clientVersion(),
              locale: ctx.locale.getSnapshot().active,
              timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
            })
            if (disposed) return
            if (result === null || result === undefined || result.ok !== true) {
              update({ status: 'failed', error: describeFailure(result === null || result === undefined ? null : result.error) })
              return
            }
            const value = result.value
            if (value === null || value === undefined) {
              update({ status: 'signed-out', error: null })
              return
            }
            if (value.status !== 'ready') {
              update({ status: 'failed', error: null })
              return
            }
            update({
              status: 'ready',
              wallets: Array.isArray(value.value) ? value.value : [],
              bonusWallets: Array.isArray(value.bonusWallets) ? value.bonusWallets : [],
              updatedAt: Date.now(),
              error: null,
            })
          } catch (error) {
            if (!disposed) update({ status: 'failed', error: describeFailure(error) })
          }
        })()
        inflight = request
        try {
          await request
        } finally {
          inflight = null
        }
        return undefined
      }

      const onVisibilityChange = () => {
        if (document.visibilityState !== 'visible') return
        if (Date.now() - state.updatedAt < 60000) return
        void fetchBalance()
      }

      return {
        get: () => state,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        refresh: () => fetchBalance(),
        setIntervalSeconds(seconds) {
          if (REFRESH_OPTIONS.indexOf(seconds) < 0 || disposed) return
          storeInterval(seconds)
          update({ intervalSeconds: seconds })
          schedule()
        },
        start() {
          document.addEventListener('visibilitychange', onVisibilityChange)
          void fetchBalance().catch((error) => {
            update({ status: 'failed', error: describeFailure(error) })
          })
          schedule()
        },
        dispose() {
          disposed = true
          if (timer !== null) {
            clearTimeout(timer)
            timer = null
          }
          document.removeEventListener('visibilitychange', onVisibilityChange)
          listeners.clear()
        },
      }
    }

    function chevronIcon() {
      return h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', {
          d: 'M4 6.25 8 10.25 12 6.25', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
    }

    function refreshIcon() {
      return h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', {
          d: 'M13.2 8a5.2 5.2 0 1 1-1.52-3.68', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.8, strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M13.6 2.6v3.3h-3.3', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.account'],
      apply(ctx) {
        const store = createStore(ctx)

        const chipLabel = (snapshot, t) => {
          const hasAmount = snapshot.wallets.length > 0
            && (snapshot.status === 'ready' || snapshot.status === 'refreshing' || snapshot.status === 'failed')
          if (hasAmount) return snapshot.wallets.map(wallet => formatAmount(wallet.balance, wallet.currency)).join(' · ')
          if (snapshot.status === 'signed-out') return t('chip.signedOut')
          if (snapshot.status === 'failed') return t('chip.failed')
          if (snapshot.status === 'unavailable') return t('chip.unavailable')
          return snapshot.status === 'ready' ? t('chip.empty') : t('chip.loading')
        }

        const walletTitle = (snapshot, t) => {
          const lines = [t('title')]
          for (const wallet of snapshot.wallets) lines.push(`${t('wallets.recharge')} ${formatAmount(wallet.balance, wallet.currency)}`)
          for (const wallet of positiveWallets(snapshot.bonusWallets)) lines.push(`${t('wallets.bonus')} ${formatAmount(wallet.balance, wallet.currency)}`)
          if (snapshot.updatedAt > 0) lines.push(t('updated', { time: formatTime(snapshot.updatedAt) }))
          return lines.join('\n')
        }

        const popoverBody = (snapshot, t) => {
          const nodes = []
          const bonusWallets = positiveWallets(snapshot.bonusWallets)
          const stale = snapshot.status === 'failed' && snapshot.wallets.length + bonusWallets.length > 0
          if (snapshot.status === 'ready' || snapshot.status === 'refreshing' || stale) {
            if (snapshot.wallets.length === 0 && bonusWallets.length === 0) {
              nodes.push(h('div', { key: 'empty', className: 'dshbc-note' }, t('wallets.empty')))
            }
            snapshot.wallets.forEach((wallet, index) => {
              nodes.push(h('div', { key: `recharge-${wallet.currency}-${index}`, className: 'dshbc-row' },
                h('span', { className: 'dshbc-key' }, t('wallets.recharge')),
                h('span', { className: 'dshbc-val' }, formatAmount(wallet.balance, wallet.currency))))
            })
            bonusWallets.forEach((wallet, index) => {
              nodes.push(h('div', { key: `bonus-${wallet.currency}-${index}`, className: 'dshbc-row' },
                h('span', { className: 'dshbc-key' }, t('wallets.bonus')),
                h('span', { className: 'dshbc-val' }, formatAmount(wallet.balance, wallet.currency))))
            })
            nodes.push(h('div', { key: 'updated', className: 'dshbc-sub' },
              t('updated', { time: formatTime(snapshot.updatedAt) })))
            if (stale) {
              nodes.push(h('div', { key: 'stale', className: 'dshbc-note', 'data-tone': 'error' },
                snapshot.error === null ? t('failedHint') : `${t('failedHint')} ${snapshot.error}`))
            }
          } else if (snapshot.status === 'signed-out') {
            nodes.push(h('div', { key: 'hint', className: 'dshbc-note' }, t('signedOutHint')))
          } else if (snapshot.status === 'unavailable') {
            nodes.push(h('div', { key: 'hint', className: 'dshbc-note' }, t('unavailableHint')))
          } else if (snapshot.status === 'failed') {
            nodes.push(h('div', { key: 'hint', className: 'dshbc-note', 'data-tone': 'error' },
              snapshot.error === null ? t('failedHint') : `${t('failedHint')} ${snapshot.error}`))
          } else {
            nodes.push(h('div', { key: 'hint', className: 'dshbc-note' }, t('chip.loading')))
          }
          return nodes
        }

        function BalanceChip(props) {
          const t = props.t
          const useDocumentPortal = props.useDocumentPortal
          const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : null
          const [snapshot, setSnapshot] = React.useState(store.get())
          const [open, setOpen] = React.useState(false)
          const [position, setPosition] = React.useState(null)
          const triggerRef = React.useRef(null)
          const popoverRef = React.useRef(null)

          React.useEffect(() => store.subscribe(() => { setSnapshot(store.get()) }), [])

          React.useEffect(() => {
            if (!open) return undefined
            const closeOutside = (event) => {
              const target = event.target
              if (triggerRef.current !== null && triggerRef.current.contains(target)) return
              if (popoverRef.current !== null && popoverRef.current.contains(target)) return
              setOpen(false)
            }
            const closeOnEscape = (event) => {
              if (event.key === 'Escape') setOpen(false)
            }
            document.addEventListener('pointerdown', closeOutside)
            document.addEventListener('mousedown', closeOutside)
            document.addEventListener('keydown', closeOnEscape)
            return () => {
              document.removeEventListener('pointerdown', closeOutside)
              document.removeEventListener('mousedown', closeOutside)
              document.removeEventListener('keydown', closeOnEscape)
            }
          }, [open])

          const toggle = () => {
            if (open) {
              setOpen(false)
              return
            }
            const rect = triggerRef.current === null ? null : triggerRef.current.getBoundingClientRect()
            const width = 264
            const left = rect === null ? 16 : clamp(rect.left, 8, Math.max(8, window.innerWidth - width - 8))
            const opensAbove = rect !== null && rect.top > 380
            setPosition(rect === null
              ? { left, bottom: 76, width }
              : opensAbove
                ? { left, bottom: window.innerHeight - rect.top + 8, width }
                : { left, top: rect.bottom + 8, width })
            setOpen(true)
            void store.refresh()
          }

          const label = chipLabel(snapshot, t)
          const busy = snapshot.status === 'loading' || snapshot.status === 'refreshing'

          const popover = open && position !== null && Portal !== null
            ? h(Portal, null,
              h('div', {
                ref: popoverRef,
                className: 'dshbc-pop',
                style: position,
                role: 'dialog',
                'data-menu-material': '',
                'aria-label': t('popover.aria'),
              },
              h('div', { className: 'dshbc-head' },
                h('span', { className: 'dshbc-title' }, t('title')),
                h('button', {
                  type: 'button',
                  className: 'dshbc-iconbtn',
                  title: t('refreshNow'),
                  'aria-label': t('refreshNow'),
                  'data-spinning': busy ? 'true' : 'false',
                  onClick: () => { void store.refresh() },
                }, refreshIcon())),
              popoverBody(snapshot, t),
              h('div', { className: 'dshbc-divider' }),
              h('div', { className: 'dshbc-sub' }, t('interval')),
              h('div', { className: 'dshbc-options' },
                REFRESH_OPTIONS.map(seconds => h('button', {
                  key: String(seconds),
                  type: 'button',
                  className: 'dshbc-option',
                  'data-selected': snapshot.intervalSeconds === seconds ? 'true' : 'false',
                  'aria-pressed': snapshot.intervalSeconds === seconds ? 'true' : 'false',
                  onClick: () => { store.setIntervalSeconds(seconds) },
                }, intervalLabel(seconds, t)))),
              h('div', { className: 'dshbc-foot' }, t('footer'))))
            : null

          return h('div', { className: 'dshbc-root' },
            h('style', null, CSS),
            h('button', {
              ref: triggerRef,
              type: 'button',
              className: 'dshbc-chip',
              title: walletTitle(snapshot, t),
              'aria-label': `${t('title')} ${label}`,
              'aria-haspopup': 'dialog',
              'aria-expanded': open ? 'true' : 'false',
              'data-state': snapshot.status === 'failed' ? 'failed' : 'normal',
              'data-busy': busy ? 'true' : 'false',
              onClick: toggle,
            },
            h('span', { className: 'dshbc-label' }, label),
            h('span', { className: 'dshbc-chevron', 'aria-hidden': true }, chevronIcon())),
            popover)
        }

        ctx.effect(() => ctx.locale.register(NS, MESSAGES), 'balance: dictionaries')
        ctx.effect(() => {
          store.start()
          return () => { store.dispose() }
        }, 'balance: refresh loop')
        ctx.effect(() => ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'balance-chip',
          order: 20,
          locale: NS,
        }, BalanceChip)), 'balance: composer chip')
      },
    }
  },
})
