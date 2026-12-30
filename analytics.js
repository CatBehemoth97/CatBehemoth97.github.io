(() => {
  if (location.origin !== 'https://catbehemoth97.github.io') return;
  const [title, info, yes, no, privacy] = ({
    ru:['Статистика сайта','Разрешить Яндекс Метрике использовать cookies и IP-адрес для подсчёта визитов и определения примерного региона?','Разрешить','Отказаться','Конфиденциальность'],
    en:['Site analytics','Allow Yandex Metrica to use cookies and your IP address to count visits and estimate your region?','Allow','Decline','Privacy policy'],
    fr:['Statistiques du site','Autoriser Yandex Metrica à utiliser des cookies et votre adresse IP pour compter les visites et estimer votre région ?','Accepter','Refuser','Confidentialité'],
    de:['Webanalyse','Darf Yandex Metrica Cookies und Ihre IP-Adresse verwenden, um Besuche zu zählen und Ihre ungefähre Region zu ermitteln?','Zulassen','Ablehnen','Datenschutz'],
    zh:['网站统计','是否允许 Yandex Metrica 使用 Cookie 和您的 IP 地址来统计访问次数并估算您所在的地区？','允许','拒绝','隐私政策'],
    ja:['アクセス解析','訪問数の集計とおおよその地域の推定のため、Yandex Metrica による Cookie と IP アドレスの使用を許可しますか？','許可する','拒否する','プライバシーポリシー']
  })[document.documentElement.lang.split('-')[0]];
  const key = 'cv-analytics-v1';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const settings = document.createElement('button');
  settings.className = 'analytics-settings';
  settings.textContent = title;
  document.querySelector('.site-footer .shell').append(settings);
  const panel = document.createElement('section');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-label',title);
  panel.innerHTML = '<p></p><a target="_blank" rel="noopener noreferrer" href="https://yandex.ru/legal/confidential/"></a><div><button></button><button></button></div>';
  panel.querySelector('p').textContent = info;
  panel.querySelector('a').textContent = privacy;
  const [allow, decline] = panel.querySelectorAll('button');
  allow.textContent = yes;
  decline.textContent = no;
  panel.hidden = !!choice;
  document.body.append(panel);
  function start() {
    window.ym = function(){ (window.ym.a ||= []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=116433095';
    script.async = true;
    document.head.append(script);
    window.ym(116433095,'init',{webvisor:false,clickmap:false,trackLinks:false,url:location.origin+location.pathname,referrer:document.referrer.split(/[?#]/)[0]});
  }
  if(choice === 'yes') start();
  settings.onclick = () => { panel.hidden = !panel.hidden; if(!panel.hidden) allow.focus(); };
  function choose(value) {
    try { localStorage.setItem(key,value); } catch {}
    panel.hidden = true;
    if(value === 'yes' && choice !== 'yes') start();
    if(value === 'no' && choice === 'yes') {
      window.ym(116433095,'destruct');
      location.reload();
    }
    choice = value;
  }
  allow.onclick = () => choose('yes');
  decline.onclick = () => choose('no');
  window.addEventListener('storage',e=>{if(e.key === key && e.newValue !== choice) location.reload()});
})();
