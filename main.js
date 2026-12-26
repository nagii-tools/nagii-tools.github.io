// data.js の中身を画面に並べるプログラム（ふだんは、さわらなくて大丈夫です）
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  e.append(...kids.filter(k => k != null))
  return e
}
// 文が 2 つ以上ある時は、1 文ごとに改行する
const lines = t => t.split(/(?<=。)(?=.)/).map(s => el('span', { class: 'ln' }, s))
const list = (items, attrs) => el('ul', attrs, ...items.map(t => el('li', {}, ...lines(t))))
// スマホでは閉じておき、見出しを押すと開く
const wide = matchMedia('(min-width:600px)').matches
const fold = (title, items) => items?.length ? el('details', wide ? { open: '' } : {}, el('summary', {}, title), list(items)) : null

function compare(t) {
  const mark = ok => el('td', { class: ok ? 'yes' : 'no' }, ok ? 'できる' : '－')
  return el('table', { class: 'compare' },
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'できること'), ...t.plans.map(p => el('th', { scope: 'col' }, p)))),
    el('tbody', {}, ...t.compare.map(([name, ...oks]) => el('tr', {}, el('th', { scope: 'row' }, name), ...oks.map(mark)))))
}

// 同時配信パネルの動く見本
function simulcast() {
  const talk = [
    ['y', 'こんばんは！'], ['t', 'Twitch から来ました'], ['y', '今日もホラーですか'], ['t', '音量ちょうどいいです'],
    ['y', 'うしろ、うしろ！'], ['t', '今の声すごかった'], ['y', '夜ふかし仲間です'], ['t', 'ナイスツッコミ'],
  ]
  const yt = el('span', {}, '止まっています'), tw = el('span', {}, '止まっています')
  const chat = el('div', { class: 'chat' }), btn = el('button', { type: 'button' }, '配信開始')
  const box = el('div', { class: 'demo' }, el('div', { class: 'demo-cols' },
    el('div', {}, el('p', { class: 'demo-t' }, '同時配信'),
      el('div', { class: 'st' }, el('b', { style: 'color:var(--yt)' }, 'YouTube'), yt),
      el('div', { class: 'st' }, el('b', { style: 'color:var(--tw)' }, 'Twitch'), tw), btn),
    el('div', {}, el('p', { class: 'demo-t' }, '統合チャット（有料版）'), chat)))
  let timer = null
  const empty = () => chat.replaceChildren(el('p', { class: 'wait' }, 'コメントはまだありません'))
  empty()
  btn.onclick = () => {
    const on = box.classList.toggle('on')
    yt.textContent = tw.textContent = on ? '配信中' : '止まっています'
    btn.textContent = on ? '配信終了' : '配信開始'
    clearInterval(timer)
    if (!on) return empty()
    chat.replaceChildren()
    let i = 0
    const add = () => {
      const [p, text] = talk[i++]
      chat.append(el('p', { class: p }, el('b', {}, p === 'y' ? 'YouTube' : 'Twitch'), text))
      if (chat.children.length > 6) chat.firstChild.remove()
      if (i === talk.length) clearInterval(timer)
    }
    add(); timer = setInterval(add, 900)
  }
  return el('div', {}, box, el('p', { class: 'demo-note' }, '見本です。「配信開始」を押すと、2つ同時に始まります。'))
}
const DEMOS = { simulcast }

document.getElementById('tool-list').append(...TOOLS.map(t => {
  const side = DEMOS[t.demo]?.() ?? (t.image ? el('div', {}, el('a', { class: 'shot', href: t.image, target: '_blank', rel: 'noopener', title: '大きく見る' }, el('img', { src: t.image, alt: t.name + 'の画面', loading: 'lazy' })), t.caption ? el('p', { class: 'demo-note' }, t.caption) : null) : null)
  const folds = [fold('必要な物', t.needs), fold('入れる前に確かめてほしいこと', t.notes)].filter(Boolean)
  const more = t.compare ? [compare(t), el('div', {}, ...folds)] : folds
  return el('article', { class: 'tool' },
    el('div', { class: side ? 'tool-top' : 'tool-top solo' },
      el('div', {}, el('h3', {}, t.name), el('p', { class: 'tool-lead' }, ...lines(t.lead)), t.points ? list(t.points, { class: 'points' }) : null,
        t.url ? el('a', { class: 'btn red', href: t.url }, '配布ページを開く') : el('span', { class: 'soon' }, t.status || '配布の準備中です')),
      side),
    more.length ? el('div', { class: 'tool-more' }, ...more) : null)
}))

// 言葉の途中で改行しないようにする。ブラウザーに機能が無い時（iPhone など）は、切れ目の目印を自分で入れる
if (!CSS.supports('word-break', 'auto-phrase')) {
  document.body.classList.add('phrase')
  const cut = /(?<=[、。」）！？])(?=[^、。」）！？])|(?<=[ぁ-ん])(?=[一-龠ァ-ヶA-Za-z0-9「（])/
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = []
  while (walk.nextNode()) if (walk.currentNode.parentElement.closest('p,li,dd,dt,th,h1,h2,h3,summary')) nodes.push(walk.currentNode)
  for (const n of nodes) {
    const parts = n.data.split(cut)
    if (parts.length > 1) n.replaceWith(...parts.flatMap((s, i) => i ? [document.createElement('wbr'), s] : [s]))
  }
}
