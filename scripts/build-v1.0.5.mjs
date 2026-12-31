import fs from 'node:fs';
const d=JSON.parse(fs.readFileSync(new URL('../content/guide-v1.0.5.json',import.meta.url),'utf8'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=s=>{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Only reviewed HTTPS links without access parameters are permitted');if(!(['www.threads.com','threads.com','www.threads.net','threads.net','shuhei5296.github.io'].includes(u.hostname)||u.hostname.endsWith('.supabase.co')))throw Error('Unexpected host');return esc(u.href)};
const room=url(d.roomUrl),zoom=url(d.zoomUrl);
const zoomLive=d.zoomLive&&d.zoomLive.online?`<span class="now-online" role="status"><span class="now-online-dot" aria-hidden="true"></span>NOW ONLINE${d.zoomLive.part?`｜${esc(d.zoomLive.part)}`:''}</span>`:'';
const zoomLivePost=d.zoomLive&&d.zoomLive.online&&d.zoomLive.threadsUrl?`<a class="now-online-post" href="${url(d.zoomLive.threadsUrl)}" target="_blank" rel="noopener noreferrer">🔴 Zoomしてまっせ！Threads投稿を見る ↗</a>`:'';
const ext=(href,txt,cls='')=>'<a class="'+cls+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+esc(txt)+' <span class="external" aria-hidden="true">↗</span></a>';
const date=s=>esc(s.replace(/-/g,'.'));
const notice=d.announcements.map(n=>`<article class="notice-item"><div class="notice-meta"><time datetime="${esc(n.date)}">${date(n.date)}</time><span class="tag">${esc(n.category)}</span></div><h3>${esc(n.title)}</h3>${String(n.body).split(/\n{2,}/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('')}${n.href?ext(url(n.href),'詳細を見る','text-link'):''}</article>`).join('');
const activeRoomCount=d.parts.reduce((n,g)=>n+g.parts.filter(p=>p.url).length,0);
const partRow=p=>{
 const content=`<div class="part-abbr">${esc(p.abbr)}</div><span class="part-name">${esc(p.name)}</span>`;
 if(p.url)return `<a class="part-item part-room-link" href="${url(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.name)}の練習室を開く">${content}<span class="part-action">開く</span></a>`;
 const status=p.opened?'<span class="pending opened">開設済み・URL確認中</span>':'<span class="pending">リンク準備中</span>';
 return `<div class="part-item">${content}${status}</div>`;
};
const parts=d.parts.map(g=>`<section class="part-group"><h3>${esc(g.group)}</h3><div class="part-list">${g.parts.map(partRow).join('')}</div></section>`).join('');
const publicCounts=d.publicCounts;
if(publicCounts && (!Number.isInteger(publicCounts.total)||publicCounts.groups.some(g=>!Number.isInteger(g.count)||g.count<5)||publicCounts.groups.reduce((n,g)=>n+g.count,0)!==publicCounts.total))throw Error('Invalid public aggregate');
const counts=publicCounts ? `<div class="count-summary"><div><p>名簿登録人数</p><div class="count-total"><strong>${esc(publicCounts.total)}</strong><span>名</span></div></div><p class="count-date">${date(publicCounts.date)} 取得</p></div><p class="count-note">主担当パートで1人1件を集計。辞退者を除き、確認中・休止中なども含みます。現役演奏者のみの人数ではありません。</p><div class="count-list">${publicCounts.groups.map(g=>`<div><strong>${esc(g.name)}</strong><span>${esc(g.count)}人</span></div>`).join('')}</div><p class="count-note">5人未満の区分はその他にまとめています。個人名・名簿は掲載しません。</p>` : '<p>公開用の集計が準備でき次第、このページでお知らせします。個人名や名簿は掲載しません。</p>';
const zoomStatusUrl=d.zoomStatusUrl?url(d.zoomStatusUrl):'';
const zoomStatusScript=`<script>(()=>{const u=${JSON.stringify(zoomStatusUrl)};if(!u)return;const render=s=>{const t=document.getElementById('zoom-title'),d=document.getElementById('zoom-desc');if(!t||!d)return;document.querySelectorAll('.now-online,.now-online-post').forEach(e=>e.remove());if(s&&s.online){const b=document.createElement('span');b.className='now-online';b.setAttribute('role','status');const dot=document.createElement('span');dot.className='now-online-dot';dot.setAttribute('aria-hidden','true');b.appendChild(dot);b.appendChild(document.createTextNode('NOW ONLINE'+(s.part?'｜'+s.part:'')));t.appendChild(b);d.textContent=(s.part||'部室')+' 配信中！入室認証ページへ';if(s.threadsUrl&&/^https:\\/\\/(www\\.)?threads\\.(com|net)\\//.test(s.threadsUrl)){const a=document.createElement('a');a.className='now-online-post';a.href=s.threadsUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='🔴 Zoomしてまっせ！Threads投稿を見る ↗';t.closest('.entry-grid').appendChild(a);}}else{d.textContent='既存の入室認証ページへ';}};const load=()=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).then(render).catch(()=>{});load();setInterval(load,60000);})();</script>`;
import crypto from 'node:crypto';
const zoomScriptHash='sha256-'+crypto.createHash('sha256').update(zoomStatusScript.slice(8,-9)).digest('base64');
const zoomConnect=zoomStatusUrl?' '+new URL(zoomStatusUrl).origin:'';
const page=`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="description" content="Threads吹奏楽部の案内ポータル。部室やパート練習室、活動のお知らせをまとめて確認できます。"><meta name="theme-color" content="#164b46"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' https://*.google-analytics.com https://*.googletagmanager.com; script-src 'sha256-ZfBJ2SBpvqMssZxefmH/EQXux7M2isjWOIMKniKIerg=' '${zoomScriptHash}' https://www.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com${zoomConnect}; font-src 'none'; base-uri 'none'; form-action 'none'"><title>Threads吹奏楽部｜公式案内ポータル</title><link rel="stylesheet" href="style-v1.0.5.css"><script>(() => {
  const portal = 'https://shuhei5296.github.io/threads-band-portal/';
  if (location.origin + location.pathname !== portal) return;
  const test = location.search === '?utm_source=codex&utm_medium=qa&utm_campaign=portal_prelaunch';
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-MTBYFDJFGR', {
    page_location: portal + (test ? location.search : ''),
    page_referrer: '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    send_page_view: false
  });
  gtag('event', 'page_view', {send_to: 'G-MTBYFDJFGR', verification: test ? 'prelaunch' : 'normal'});
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-MTBYFDJFGR';
  document.head.appendChild(tag);
})();</script></head>
<body id="top"><a href="#main" class="skip">本文へスキップ</a>
<header class="header"><div class="header-inner"><a class="brand" href="#top"><span class="logo" aria-hidden="true">♫</span><span><strong>Threads吹奏楽部</strong><small>公式案内ポータル</small></span></a><nav aria-label="ページ内メニュー"><a href="#news">お知らせ</a><a href="#parts">練習室</a><a href="#activity">活動案内</a></nav></div></header>
<main id="main" class="shell">
<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="hero-kicker">Threads Wind Orchestra</div><h1 id="hero-title">おかえりなさい、<br>吹奏楽部の部室へ。</h1><p>交流も、練習も、ここから。<br>部員のための活動案内をひとつに。</p><div class="hero-actions">${ext(room,'Threads部室へ','button primary')}<a href="#parts" class="button secondary">パート練習室</a></div></div><div class="hero-art" aria-hidden="true"><span>♪</span><i></i><b></b></div></section>
<div class="welcome-strip"><span class="strip-icon" aria-hidden="true">✓</span><p><strong>閲覧にログインは不要です。</strong> Zoom部室などの認証は、これまで通り。</p></div>
<section class="section" aria-labelledby="entrance-title"><div class="section-head"><h2 id="entrance-title">部室へようこそ</h2></div><div class="entry-grid"><a href="${room}" class="entry-card" target="_blank" rel="noopener noreferrer"><span class="entry-icon" aria-hidden="true">♪</span><div><h3>Threads部室</h3><p>みんなとの交流・新しい情報はこちら</p></div><span class="entry-arrow" aria-hidden="true">↗</span></a><a href="${zoom}" class="entry-card" target="_blank" rel="noopener noreferrer"><span class="entry-icon blue" aria-hidden="true">▣</span><div><h3 id="zoom-title">Zoom部室${zoomLive}</h3><p id="zoom-desc">${d.zoomLive&&d.zoomLive.online?esc(d.zoomLive.part||'部室')+' 配信中！入室認証ページへ':'既存の入室認証ページへ'}</p></div><span class="entry-arrow" aria-hidden="true">↗</span></a>${zoomLivePost}</div></section>
<section id="news" class="section" aria-labelledby="news-title"><div class="section-head"><h2 id="news-title">お知らせ</h2><span class="section-detail">最新の案内</span></div><div class="panel notice-panel">${notice}<div class="panel-footer">${ext(room,'最新のThreads部室を確認する','text-link')}</div></div></section>
<section id="parts" class="section" aria-labelledby="parts-title"><div class="section-head"><h2 id="parts-title">パート別練習室</h2><a class="stats-jump" href="#stats">楽器別人数へ</a></div><p class="section-intro">開設済みの${activeRoomCount}室は、楽器名をタップするとThreadsの専用練習室へ移動できます。</p><div class="parts-grid">${parts}</div><div class="inline-panel"><div><strong>専用リンクがまだない場合</strong><p>共通部室でパートの案内を確認してください。</p>${d.partGuideUrl?ext(url(d.partGuideUrl),'入部・練習室の案内投稿を確認','text-link'):""}</div>${ext(room,'共通部室へ','button compact')}</div></section>
<section id="activity" class="section" aria-labelledby="activity-title"><div class="section-head"><h2 id="activity-title">活動・募集案内</h2></div><div class="activities">
<article class="activity"><div class="activity-icon" aria-hidden="true">♫</div><h3>オンライン合奏</h3><p>演奏を録画し、素材を持ち寄る企画など。募集・曲目・日程は部室の案内をご確認ください。</p>${ext(room,'活動案内を確認','text-link')}</article>
<article class="activity"><div class="activity-icon" aria-hidden="true">▤</div><h3>録画提出・動画編集</h3><p>提出方法や動画編集担当の募集は、企画ごとの案内に従ってください。このサイトでは動画を受け付けません。</p>${ext(room,'募集・案内を確認','text-link')}</article>
<article class="activity"><div class="activity-icon" aria-hidden="true">♩</div><h3>パートリーダー</h3><p>パートの連絡や活動を支える担当。募集・相談は共通部室で最新の案内をご確認ください。</p>${ext(room,'部室の案内を確認','text-link')}</article>
</div></section>
<section id="stats" class="section" aria-labelledby="stats-title"><div class="section-head"><h2 id="stats-title">楽器別人数</h2></div><div class="panel info-panel">${counts}</div></section>
<section class="section" aria-labelledby="help-title"><div class="section-head"><h2 id="help-title">名簿・その他のお問い合わせ</h2></div><div class="panel info-panel"><h3>名簿の確認や訂正</h3><p>従来の公式名簿BOT・運営窓口をご利用ください。このサイトでは個人情報の入力・参加申請・名簿の変更を行いません。</p>${ext(room,'部室で運営からの案内を確認','text-link')}</div></section>
<section id="usage" class="section" aria-labelledby="usage-title"><div class="section-head"><h2 id="usage-title">ご利用にあたって</h2></div><div class="panel usage-panel"><ul class="usage-list">${d.usageNotice.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div></section>
</main>
<footer><div class="footer-inner"><div><strong>Threads吹奏楽部</strong><p>公式案内ポータル</p></div><div class="footer-meta">更新日：${date(d.updated)}<br>Ver. ${esc(d.version)}</div></div></footer>
${zoomStatusScript}</body></html>`;
fs.writeFileSync(new URL('../docs/index.html',import.meta.url),page);
