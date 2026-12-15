/* RNG-GAUNTLET - premium card renderer (original procedural art). Pure functions, no game state writes. */
(function () {
  'use strict';
  var CV = (window.CV = { version: '1.0' });
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  var COL = ['#9ca3af', '#d08a45', '#e5e7eb', '#facc15', '#38bdf8', '#34d399', '#c084fc', '#ff2e63'];
  /* crystal facets behind the player (deterministic per name) */
  function crystals(p, rr) {
    if (rr < 3) return '';
    var h = hash(p.n), n = rr >= 6 ? 9 : rr >= 4 ? 7 : 4, c = COL[rr], out = '';
    for (var i = 0; i < n; i++) {
      var s = (h >> (i * 2)) & 255, x = (s * 37 + i * 61) % 100, y = (s * 53 + i * 29) % 70, w = 14 + (s % 18), hgt = 24 + (s % 30), sk = (s % 11) - 5;
      out += '<polygon class="fc' + (1 + (i % 2)) + '" points="' + x + ',' + y + ' ' + (x + w) + ',' + (y + sk) + ' ' + (x + w * .6) + ',' + (y + hgt) + ' ' + (x - w * .3) + ',' + (y + hgt * .8) + '" fill="' + c + '" opacity="' + (.12 + (s % 5) / 40).toFixed(2) + '" stroke="' + c + '" stroke-opacity=".55" stroke-width=".35"/>';
    }
    if (rr >= 6) for (var k = 0; k < 14; k++) { var q = (h >> k) & 255; out += '<circle cx="' + (q * 7 % 100) + '" cy="' + (q * 13 % 80) + '" r=".5" fill="#fff" opacity=".8"/>'; }
    return '<svg class="cv-fx" viewBox="0 0 100 100" preserveAspectRatio="none">' + out + '</svg>';
  }
  function sparks(rr, h) {
    if (rr < 4) return '';
    var n = rr >= 7 ? 7 : rr >= 6 ? 6 : 4, o = '';
    for (var i = 0; i < n; i++) o += '<i class="cv-sp" style="left:' + (10 + ((h >> i) * 17) % 80) + '%;top:' + (12 + ((h >> (i + 3)) * 23) % 55) + '%;animation-delay:' + (-(i * .7)) + 's"></i>';
    return o;
  }
  /* original silhouette portrait: bust with jersey, number, rim light. pos shifts build; archetype shifts pose */
  function artSil(p, rr, dark) {
    var h = hash(p.n), c = COL[rr], big = p.pos === 'C' || p.pos === 'PF', sh = big ? 1.08 : p.pos === 'PG' || p.pos === 'SG' ? .94 : 1, id = 'a' + h + (dark ? 'd' : '');
    var num = (h % 44) + 1, jer = dark ? '#000' : (rr >= 7 ? '#5a0a2c' : rr >= 6 ? '#5b21b6' : rr >= 5 ? '#047857' : rr >= 4 ? '#0369a1' : rr >= 3 ? '#854d0e' : rr >= 2 ? '#4b5563' : rr >= 1 ? '#7c4a1d' : '#374151');
    var body = dark ? '#000' : 'url(#b' + id + ')';
    return '<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<linearGradient id="b' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3550"/><stop offset=".55" stop-color="#0d1322"/><stop offset="1" stop-color="#05070d"/></linearGradient>' +
      '<linearGradient id="j' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + jer + '"/><stop offset="1" stop-color="#05070d"/></linearGradient>' +
      '<linearGradient id="r' + id + '" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="' + c + '"/><stop offset=".45" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '" stop-opacity=".7"/></linearGradient></defs>' +
      '<g transform="translate(50 0) scale(' + sh + ') translate(-50 0)">' +
      '<path d="M6 110 C6 78 24 68 50 66 C76 68 94 78 94 110Z" fill="' + (dark ? '#000' : 'url(#j' + id + ')') + '"/>' +
      '<path d="M6 110 C6 78 24 68 50 66 C76 68 94 78 94 110" fill="none" stroke="' + (dark ? c : 'url(#r' + id + ')') + '" stroke-width="1.2"/>' +
      '<path d="M37 68 L50 88 L63 68" fill="none" stroke="' + (dark ? '#000' : '#ffffff66') + '" stroke-width="2.4"/>' +
      (dark ? '' : '<text x="50" y="106" font-size="14" font-weight="900" text-anchor="middle" fill="#ffffffaa" font-family="Impact,Arial Narrow,sans-serif">' + num + '</text>') +
      '<path d="M43 52 h14 v18 q-7 6 -14 0z" fill="' + body + '"/>' +
      '<path d="M35.5 36 C35.5 17 64.5 17 64.5 36 C64.5 52 57 59 50 59 C43 59 35.5 52 35.5 36Z" fill="' + body + '"/>' +
      '<path d="M35.5 36 C35.5 17 64.5 17 64.5 36 C64.5 52 57 59 50 59 C43 59 35.5 52 35.5 36Z" fill="none" stroke="' + (dark ? c : 'url(#r' + id + ')') + '" stroke-width="1.3"/>' +
      '<path d="M40 24 C46 19 56 19 61 25" fill="none" stroke="#ffffff33" stroke-width="1.4" stroke-linecap="round"/></g></svg>';
  }

  /* ===== cartoon "stick-figure style" avatars: round outlined head, sleepy eyes, fleshed-out body.
     Original cartoon art driven by a feature table (skin, hair, facial hair, accessory) - not photos, not likenesses. ===== */
  var SK = [['#ffe3cf', '#e8b99c'], ['#f3c9a0', '#d29c72'], ['#dba577', '#b97d52'], ['#b87a4b', '#935a33'], ['#8d5a36', '#6b3e22'], ['#603a24', '#43251a']];
  var HC = { k: '#15110e', n: '#4a2c17', b: '#d9b44a', g: '#b8bcc4', r: '#b4521f', w: '#f1f1f1' };
  var HAIRS = ['buzz', 'fade', 'short', 'hitop', 'afro', 'braids', 'locs', 'cornrows', 'bun', 'curly', 'long', 'bald', 'buzz', 'fade', 'short'];
  var FACE = ['', '', '', 's', 'c', 'g', 'b', 'f'];
  /* name|skin 0-5|hair|facial (s stache, c soul patch, g goatee, b stubble, f full beard)|accessory (band, glass, goggle)|hair colour|extras (u unibrow, w wide build) */
  var LOOK_TXT = [
    'LeBron James|3|fade|f|band|k','LeBron James (2009)|3|fade|c|band|k','Stephen Curry|2|short||| k','Kevin Durant|3|short|c||k','Giannis Antetokounmpo|4|fade|c||k',
    'Nikola Jokić|0|bun|f||n|w','Luka Dončić|0|short|f||n','Joel Embiid|4|buzz|f||k|w','James Harden|3|buzz|f||k','Kawhi Leonard|4|fade|||k|w','Jayson Tatum|4|fade|c||k',
    'Michael Jordan|4|bald|||k','Kobe Bryant|3|buzz|||k','Kobe Bryant (2001)|3|afro|||k','Shaquille O’Neal|4|bald|c||k|w','Shaquille O’Neal (1998)|4|bald|c||k|w','Shaquille O’Neal (2000)|4|bald|c||k|w',
    'Allen Iverson|4|cornrows|c|band|k','Allen Iverson (2001)|4|cornrows|c|band|k','Wilt Chamberlain|4|buzz|s|band|k|w','Bill Russell|4|bald|g||k','Kareem Abdul-Jabbar|4|bald|s|goggle|k|w','Magic Johnson|4|curly|||k',
    'Larry Bird|0|short|s||b','Hakeem Olajuwon|3|buzz|s||k','Tim Duncan|3|bald|||k','Dirk Nowitzki|0|long|||b','Charles Barkley|4|bald|||k|w','Karl Malone|4|bald|c||k|w','John Stockton|0|short|||n',
    'David Robinson|4|buzz|||k','Moses Malone|4|buzz|s||k','Julius Erving|4|afro|s||k','Dwyane Wade|3|bald|g||k','Dwyane Wade (2006)|3|buzz|g||k','Dwight Howard|4|fade|||k|w','Chris Bosh|3|locs|||k',
    'Pau Gasol|0|short|f||n','Paul Pierce|3|bald|g||k','Ray Allen|3|buzz|||k','Kevin Garnett|3|bald|||k','Vince Carter|3|buzz|||k','Tracy McGrady|3|buzz|||k','Gary Payton|4|bald|c||k','Reggie Miller|0|buzz|||k',
    'Steve Nash|0|short|b||n','Jason Kidd|2|buzz|||k','Isiah Thomas|3|buzz|s||k','Clyde Drexler|4|buzz|s||k','Scottie Pippen|4|buzz|s||k','Dennis Rodman|4|mohawk|g||#ff3d7a','Patrick Ewing|4|buzz|||k|w',
    'Dominique Wilkins|4|buzz|||k','Penny Hardaway|4|fade|||k','Chauncey Billups|3|bald|g||k','Kevin Love|0|short|b||b','Blake Griffin|3|buzz|g||k|w','Russell Westbrook|4|fade|f|glass|k','Paul George|4|fade|c||k',
    'Damian Lillard|3|buzz|f||k','Devin Booker|3|fade|s||k','Donovan Mitchell|4|short|c||k','Jaylen Brown|4|fade|c||k','Zion Williamson|4|fade|c||k|w','Trae Young|3|short|c||k','De’Aaron Fox|3|fade|s||k',
    'Tyrese Maxey|3|short||glass|k','Cade Cunningham|3|buzz|||k','Paolo Banchero|3|fade|f||k|w','Victor Wembanyama|4|short|c||k','Domantas Sabonis|0|short|f||n','Karl-Anthony Towns|4|buzz|g||k',
    'Anthony Davis|4|fade|c||k|u','Anthony Davis (2020)|4|fade|c||k|u','Shai Gilgeous-Alexander|4|fade|||k','Jimmy Butler|3|fade|f||k','Carmelo Anthony|3|buzz|c|band|k','Derrick Rose|4|fade|||k',
    'Kyrie Irving|3|short|c||k','Chris Paul|3|buzz|||k','Tyrese Haliburton|3|short||glass|k','Bam Adebayo|4|fade|c||k|w','Kristaps Porziņģis|0|short|s||b','DeMar DeRozan|3|fade|c||k','Jalen Brunson|3|short|c||k',
    'Ja Morant|4|fade|c||k','Anthony Edwards|4|fade|c||k|w','Draymond Green|4|fade|c||k|w','Klay Thompson|0|curly|||n','Rudy Gobert|3|buzz|f||k|w','Ricky Rubio|0|curly|s||k','J.J. Redick|0|short|||n',
    'Jamal Crawford|3|buzz|c||k','Lou Williams|3|short|||k','Ben Wallace|4|afro||band|k|w','Steve Kerr|0|short|||n','Manu Ginóbili|1|bald|f||k','Tony Parker|1|buzz|c||k','Dikembe Mutombo|5|bald|||k|w',
    'Manute Bol|5|bald|||k','Kendrick Perkins|4|bald|||k|w','Brian Scalabrine|0|short|||r','Matt Bonner|0|short|f||r','Chris Andersen|2|mohawk|f||k','Udonis Haslem|4|bald|c||k|w','Nick Collison|0|short|||n',
    'Joakim Noah|2|long|f||n','Austin Reaves|0|short|b||n','Alex Caruso|0|buzz|f||n','Patrick Beverley|3|buzz|c||k','Kyle Korver|0|short|s||b','Brook Lopez|0|short|g||n','Jrue Holiday|3|buzz|s||k','Marcus Smart|3|buzz|f||k',
    'Tony Allen|4|buzz|c||k','P.J. Tucker|3|buzz|f||k','Boris Diaw|0|bald|c||k|w','Marc Gasol|0|bald|f||k|w','Steven Adams|2|long|f||k|w','Rajon Rondo|3|short|||k','Lance Stephenson|3|mohawk|c||k',
    'Jusuf Nurkić|0|short|f||n|w','Donte DiVincenzo|0|short|b||n','Josh Giddey|0|short|||r','Metta World Peace|4|buzz|f||k|w','Robert Horry|4|buzz|s||k','Michael Cooper|4|afro|s||k','Joe Dumars|4|buzz|s||k',
    'Bill Laimbeer|0|short|s||b|w','Charles Oakley|4|bald|||k|w','Dell Curry|3|buzz|||k','Jerry West|0|short|||n','Oscar Robertson|4|buzz|||k','George Gervin|4|afro|s||k','Wesley Matthews|3|buzz|f||k',
    'Gilbert Arenas|3|short|c||k','Nate Robinson|3|short|c||k','Eddie House|3|short|||k','Jason Williams|0|short|c||n','Vinnie Johnson|4|buzz|||k','Eddie Curry|4|buzz|||k|w','Kwame Brown|4|buzz|||k|w'
  ];
  var LOOK = {};
  LOOK_TXT.forEach(function (r) { var a = r.split('|'); LOOK[a[0]] = { s: +a[1], h: a[2], f: a[3], a: a[4].trim(), c: a[5].trim(), x: a[6] || '' }; });
  function look(p, h) {
    var base = p.n.replace(/\s*\(.*\)$/, '').replace(/·.*$/, '').trim(), L = LOOK[p.n] || LOOK[base];
    if (L) return L;
    var sk = [0, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5][h % 11];
    var hh = HAIRS[(h >> 3) % HAIRS.length], hc = (h >> 7) % 9 === 0 ? 'n' : (h >> 7) % 23 === 0 ? 'b' : 'k';
    if (sk <= 1 && hc === 'k') hc = (h >> 5) % 2 ? 'n' : 'k';
    return { s: sk, h: hh, f: FACE[(h >> 5) % FACE.length], a: (h >> 11) % 12 === 0 ? 'band' : (h >> 11) % 12 === 1 ? 'glass' : '', c: hc, x: (h >> 13) % 5 === 0 ? 'w' : (h >> 13) % 29 === 0 ? 'u' : '' };
  }
  /* jersey colours per franchise: primary, trim */
  var TEAMC = { LAL: ['#552583', '#FDB927'], BOS: ['#007A33', '#ffffff'], GSW: ['#1D428A', '#FFC72C'], CHI: ['#CE1141', '#111111'], MIA: ['#98002E', '#F9A01B'], SAS: ['#9aa4ad', '#111111'], DAL: ['#00538C', '#B8C4CA'], PHX: ['#E56020', '#1D1160'], DEN: ['#0E2240', '#FEC524'], MIL: ['#00471B', '#EEE1C6'], PHI: ['#006BB6', '#ED174C'], NYK: ['#006BB6', '#F58426'], BKN: ['#1a1a1a', '#ffffff'], TOR: ['#CE1141', '#111111'], OKC: ['#007AC1', '#EF3B24'], HOU: ['#CE1141', '#C4CED4'], MEM: ['#5D76A9', '#12173F'], MIN: ['#236192', '#78BE20'], NOP: ['#0C2340', '#C8102E'], UTA: ['#4b2a8a', '#F9A01B'], POR: ['#E03A3E', '#111111'], SAC: ['#5A2D81', '#63727A'], LAC: ['#C8102E', '#1D428A'], DET: ['#C8102E', '#1D42BA'], IND: ['#FDBB30', '#002D62'], CLE: ['#860038', '#FDBB30'], ATL: ['#E03A3E', '#C1D32F'], ORL: ['#0077C0', '#C4CED4'], WAS: ['#002B5C', '#E31837'], CHA: ['#00788C', '#1D1160'], SEA: ['#00653A', '#FFC200'], NJN: ['#002A60', '#CD1041'], SDC: ['#1D428A', '#C8102E'], VAN: ['#00B2A9', '#E43C40'], MIA2: ['#98002E', '#F9A01B'] };
  /* name|team|number (era variants first). Retired/unknown = the franchise he is remembered for. */
  var PT_TXT = 'LeBron James|LAL|23;LeBron James (2018)|CLE|23;LeBron James (2013)|MIA|6;LeBron James (2009)|CLE|23;LeBron James (2016)|CLE|23;LeBron James (2019)|LAL|23;Stephen Curry|GSW|30;Stephen Curry (2016)|GSW|30;Stephen Curry (2015)|GSW|30;Stephen Curry (2022)|GSW|30;Kevin Durant|HOU|7;Kevin Durant (2014)|OKC|35;Kevin Durant (2012)|OKC|35;Kevin Durant (2018)|GSW|35;Giannis Antetokounmpo|MIL|34;Nikola Jokić|DEN|15;Luka Dončić|LAL|77;Joel Embiid|PHI|21;James Harden|LAC|1;James Harden (2019)|HOU|13;James Harden (2018)|HOU|13;Kawhi Leonard|LAC|2;Kawhi Leonard (2019)|TOR|2;Jayson Tatum|BOS|0;Michael Jordan|CHI|23;Kobe Bryant|LAL|24;Kobe Bryant (2001)|LAL|8;Kobe Bryant (2006)|LAL|8;Kobe Bryant (2008)|LAL|24;Shaquille O’Neal|LAL|34;Allen Iverson|PHI|3;Wilt Chamberlain|PHI|13;Bill Russell|BOS|6;Kareem Abdul-Jabbar|LAL|33;Magic Johnson|LAL|32;Larry Bird|BOS|33;Hakeem Olajuwon|HOU|34;Tim Duncan|SAS|21;Dirk Nowitzki|DAL|41;Charles Barkley|PHX|34;Karl Malone|UTA|32;John Stockton|UTA|12;David Robinson|SAS|50;Moses Malone|PHI|2;Julius Erving|PHI|6;Dwyane Wade|MIA|3;Dwight Howard|ORL|12;Chris Bosh|MIA|1;Pau Gasol|LAL|16;Paul Pierce|BOS|34;Ray Allen|BOS|20;Kevin Garnett|BOS|5;Vince Carter|TOR|15;Tracy McGrady|HOU|1;Gary Payton|SEA|20;Reggie Miller|IND|31;Steve Nash|PHX|13;Jason Kidd|NJN|5;Isiah Thomas|DET|11;Clyde Drexler|POR|22;Scottie Pippen|CHI|33;Dennis Rodman|CHI|91;Patrick Ewing|NYK|33;Dominique Wilkins|ATL|21;Penny Hardaway|ORL|1;Chauncey Billups|DET|1;Kevin Love|CLE|0;Blake Griffin|LAC|32;Russell Westbrook|OKC|0;Paul George|PHI|8;Damian Lillard|MIL|0;Devin Booker|PHX|1;Donovan Mitchell|CLE|45;Jaylen Brown|BOS|7;Zion Williamson|NOP|1;Trae Young|ATL|11;De’Aaron Fox|SAS|4;Tyrese Maxey|PHI|0;Cade Cunningham|DET|2;Paolo Banchero|ORL|5;Victor Wembanyama|SAS|1;Domantas Sabonis|SAC|11;Karl-Anthony Towns|NYK|32;Anthony Davis|LAL|3;Shai Gilgeous-Alexander|OKC|2;Jimmy Butler|GSW|10;Carmelo Anthony|NYK|7;Derrick Rose|CHI|1;Kyrie Irving|DAL|11;Chris Paul|LAC|3;Tyrese Haliburton|IND|0;Bam Adebayo|MIA|13;Kristaps Porziņģis|BOS|8;DeMar DeRozan|SAC|10;Jalen Brunson|NYK|11;Ja Morant|MEM|12;Anthony Edwards|MIN|5;Draymond Green|GSW|23;Klay Thompson|DAL|31;Rudy Gobert|MIN|27;Ricky Rubio|MIN|9;J.J. Redick|PHI|4;Jamal Crawford|LAC|11;Lou Williams|ATL|23;Ben Wallace|DET|3;Steve Kerr|CHI|25;Manu Ginóbili|SAS|20;Tony Parker|SAS|9;Dikembe Mutombo|ATL|55;Alex Caruso|OKC|9;Austin Reaves|LAL|15;Herb Jones|NOP|5;Jrue Holiday|BOS|4;Marcus Smart|MEM|36;Derrick White|BOS|9;Mikal Bridges|NYK|25;OG Anunoby|NYK|8;Jalen Williams|OKC|8;Franz Wagner|ORL|22;Scottie Barnes|TOR|4;Evan Mobley|CLE|4;Jarrett Allen|CLE|31;Josh Giddey|CHI|3;Walker Kessler|UTA|24;Brook Lopez|MIL|11;Kyle Lowry|PHI|7;Derrick Jones Jr.|LAC|5;Dillon Brooks|PHX|3;Nic Claxton|BKN|33;Naz Reid|MIN|11;Dereck Lively II|DAL|2;Rudy Gay|SAS|22;Draymond Green (2016)|GSW|23;Klay Thompson (2016)|GSW|11;Chris Paul (2008)|NOP|3;Chris Paul (2012)|LAC|3;Dwyane Wade (2006)|MIA|3;Dwyane Wade (2009)|MIA|3;Steve Nash (2005)|PHX|13;Carmelo Anthony (2013)|NYK|7;Anthony Davis (2020)|LAL|3;Russell Westbrook (2017)|OKC|0;Derrick Rose (2011)|CHI|1;Allen Iverson (2001)|PHI|3;Shaquille O’Neal (2000)|LAL|34;Shaquille O’Neal (1998)|LAL|34;Giannis Antetokounmpo (2019)|MIL|34;Giannis Antetokounmpo (2020)|MIL|34;Giannis Antetokounmpo (2021)|MIL|34;Michael Jordan (1991)|CHI|23;Michael Jordan (1996)|CHI|23;Michael Jordan (1988)|CHI|23;Magic Johnson (1987)|LAL|32;Magic Johnson (1990)|LAL|32;Larry Bird (1986)|BOS|33;Larry Bird (1984)|BOS|33;Hakeem Olajuwon (1994)|HOU|34;Hakeem Olajuwon (1995)|HOU|34;Tim Duncan (2003)|SAS|21;Tim Duncan (1999)|SAS|21;Tim Duncan (2002)|SAS|21;Wilt Chamberlain (1962)|PHI|13;Wilt Chamberlain (1967)|PHI|13;Bill Russell (1965)|BOS|6;Bill Russell (1962)|BOS|6;Oscar Robertson (1964)|MIL|1;Oscar Robertson|MIL|1;Kareem Abdul-Jabbar (1971)|MIL|33;Kareem Abdul-Jabbar (1980)|LAL|33;Kevin Garnett (2004)|MIN|21;Dirk Nowitzki (2011)|DAL|41;Dirk Nowitzki (2006)|DAL|41;Scottie Pippen (1995)|CHI|33;Charles Barkley (1993)|PHX|34;Karl Malone (1997)|UTA|32;John Stockton (1991)|UTA|12;David Robinson (1995)|SAS|50;Isiah Thomas (1984)|DET|11;Moses Malone (1983)|PHI|2;Julius Erving (1976)|NJN|6;Jerry West (1970)|LAL|44;Jerry West|LAL|44;George Gervin (1980)|SAS|44;George Gervin|SAS|44;Clyde Drexler (1992)|POR|22;Shai Gilgeous-Alexander (2025)|OKC|2;Nikola Jokić (2023)|DEN|15;Nikola Jokić (2022)|DEN|15;Luka Dončić (2023)|DAL|77;Luka Dončić (2022)|DAL|77;Joel Embiid (2023)|PHI|21;Joel Embiid (2022)|PHI|21;Jimmy Butler (2023)|MIA|22;Kevin Durant (2018)|GSW|35;Tony Allen|MEM|9;Joe Dumars|DET|4;Dennis Johnson|BOS|3;Michael Cooper|LAL|21;Sidney Moncrief|MIL|4;Robert Horry|LAL|7;Derek Fisher|LAL|2;Metta World Peace|LAL|37;Ben Gordon|CHI|7;Gilbert Arenas|WAS|0;Nate Robinson|NYK|4;Rajon Rondo|BOS|9;Lance Stephenson|IND|1;JaVale McGee|GSW|1;Andre Iguodala|GSW|9;Shaun Livingston|GSW|34;Draymond Green (2015)|GSW|23;Kevin Durant (2012)|OKC|35';
  var PTM = {};
  PT_TXT.split(';').forEach(function (r) { var a = r.split('|'); PTM[a[0]] = [a[1], +a[2]]; });
  function pteam(p, h) { var base = p.n.replace(/\s*\(.*\)$/, '').replace(/·.*$/, '').trim(), t = PTM[p.n] || PTM[base]; return t && TEAMC[t[0]] ? t : null; }
  var OL = 'stroke="#0b0b10" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
  function art(p, rr, dark) {
    if (dark) return artSil(p, rr, dark);
    var h = hash(p.n), L = look(p, h), c = COL[rr], big = p.pos === 'C' || p.pos === 'PF', guard = p.pos === 'PG' || p.pos === 'SG', wide = /w/.test(L.x) || big;
    var sk = SK[L.s] || SK[3], skin = sk[0], shade = sk[1], hc = L.c ? (HC[L.c] || L.c) : HC.k, hcs = ' fill="' + hc + '" ' + OL;
    var PT = pteam(p, h), TC = PT ? TEAMC[PT[0]] : null;
    var jer0 = rr >= 7 ? '#7a1240' : rr >= 6 ? '#6d2fd0' : rr >= 5 ? '#059669' : rr >= 4 ? '#0284c7' : rr >= 3 ? '#b7791f' : rr >= 2 ? '#6b7280' : rr >= 1 ? '#9a5b25' : '#4b5563';
    var jer = TC ? TC[0] : jer0, trim = TC ? TC[1] : c, num = PT ? PT[1] : (h % 44) + 1, lum = function (x) { var n = parseInt(x.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255; }, tcol = lum(jer) > .62 ? '#111111' : '#ffffff';
    var sc = wide ? 1.1 : guard ? .94 : 1, o = '', back = '', front = '', hs = L.h;
    var CAP = 'M30.5 35 C27 8 73 8 69.5 35 C66 26 60 24 50 24 C40 24 34 26 30.5 35Z';
    /* back hair */
    if (hs === 'afro') back += '<ellipse cx="50" cy="26" rx="27" ry="22" ' + hcs + '/>';
    if (hs === 'long') back += '<path d="M29 30 C23 52 25 68 32 73 L68 73 C75 68 77 52 71 30Z" ' + hcs + '/>';
    if (hs === 'locs') for (var i = 0; i < 9; i++) { var a = (i - 4) / 4, x0 = 50 + a * 17, x1 = 50 + a * 27, len = 52 + ((h >> i) % 5) * 5; back += '<path d="M' + x0.toFixed(1) + ' 19 Q' + (x1 + a * 4).toFixed(1) + ' 32 ' + x1.toFixed(1) + ' ' + len + '" fill="none" stroke="#0b0b10" stroke-width="5.4" stroke-linecap="round"/><path d="M' + x0.toFixed(1) + ' 19 Q' + (x1 + a * 4).toFixed(1) + ' 32 ' + x1.toFixed(1) + ' ' + len + '" fill="none" stroke="' + hc + '" stroke-width="3.4" stroke-linecap="round"/>'; }
    if (hs === 'braids') [[32, 31], [35, 30], [65, 30], [68, 31]].forEach(function (b, k) { var d = 'M' + b[0] + ' ' + b[1] + ' q' + (b[0] < 50 ? -4 : 4) + ' 14 ' + (b[0] < 50 ? -1 : 1) + ' ' + (28 + k % 2 * 6); back += '<path d="' + d + '" fill="none" stroke="#0b0b10" stroke-width="4.6" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + hc + '" stroke-width="2.8" stroke-linecap="round"/>'; });
    /* front hair */
    if (hs === 'buzz') front += '<path d="' + CAP + '" fill="' + hc + '" fill-opacity=".55" ' + OL + '/>';
    else if (hs === 'fade') front += '<path d="M31 35 C29 14 71 14 69 35 C66 29 60 21 50 21 C40 21 34 29 31 35Z" ' + hcs + '/>';
    else if (hs === 'short') front += '<path d="' + CAP + '" ' + hcs + '/><path d="M32 30 C40 21 58 21 68 30" fill="none" stroke="#ffffff30" stroke-width="1.4"/>';
    else if (hs === 'hitop') front += '<path d="M32 34 L29 8 Q50 1 71 8 L68 34 C65 27 60 25 50 25 C40 25 35 27 32 34Z" ' + hcs + '/>';
    else if (hs === 'afro') front += '<path d="M31 34 C30 20 70 20 69 34 C66 27 60 25 50 25 C40 25 34 27 31 34Z" ' + hcs + '/>';
    else if (hs === 'braids' || hs === 'cornrows') { front += '<path d="' + CAP + '" ' + hcs + '/>'; if (hs === 'cornrows') for (var q = 0; q < 5; q++) { var xx = 38 + q * 6; front += '<path d="M' + xx + ' 15 Q' + (xx + (q - 2) * .8) + ' 20 ' + (xx + (q - 2) * 1.3) + ' 25.5" fill="none" stroke="#6b6b7a" stroke-width="1"/>'; } }
    else if (hs === 'bun') front += '<circle cx="50" cy="10.5" r="7" ' + hcs + '/><path d="' + CAP + '" ' + hcs + '/>';
    else if (hs === 'mohawk') front += '<path d="M43 24 L44 8 L47.5 13 L50 4 L52.5 13 L56 8 L57 24Z" ' + hcs + '/>';
    else if (hs === 'curly') { front += '<path d="' + CAP + '" ' + hcs + '/>'; for (var j = 0; j < 7; j++) { var ang = Math.PI * (1.08 + j * .14); front += '<circle cx="' + (50 + Math.cos(ang) * 21).toFixed(1) + '" cy="' + (30 + Math.sin(ang) * 17).toFixed(1) + '" r="4.6" ' + hcs + '/>'; } }
    else if (hs === 'long') front += '<path d="' + CAP + '" ' + hcs + '/><path d="M50 14 Q47 20 38 28" fill="none" stroke="#ffffff28" stroke-width="1.3"/>';
    else if (hs === 'locs') front += '<path d="M31 34 C29 12 71 12 69 34 C66 27 60 24 50 24 C40 24 34 27 31 34Z" ' + hcs + '/>';
    /* eyes */
    var mode = ['tired', 'tired', 'wide', 'smug', 'tired'][h % 5], dir = ((h >> 4) % 3) - 1;
    function eye(cx) {
      var e = '<circle cx="' + cx + '" cy="38.5" r="4.7" fill="#fff" ' + OL + '/><circle cx="' + (cx + dir * 1.7) + '" cy="' + (mode === 'wide' ? 38.6 : 40) + '" r="1.9" fill="#0b0b10"/>';
      if (mode !== 'wide') { var ly = mode === 'smug' ? 37.2 : 38.5; e += '<path d="M' + (cx - 4.7) + ' ' + ly + ' A4.7 4.7 0 0 1 ' + (cx + 4.7) + ' ' + ly + 'Z" fill="' + skin + '" ' + OL + '/>'; }
      return e;
    }
    var brow = '<path d="M37.5 31.6 Q42.5 29.6 47.5 31.6" fill="none" stroke="' + hc + '" stroke-width="2.4" stroke-linecap="round"/><path d="M52.5 31.6 Q57.5 29.6 62.5 31.6" fill="none" stroke="' + hc + '" stroke-width="2.4" stroke-linecap="round"/>';
    if (/u/.test(L.x)) brow = '<path d="M37.5 31.8 Q50 28.4 62.5 31.8" fill="none" stroke="' + hc + '" stroke-width="3.2" stroke-linecap="round"/>';
    if (hc === HC.b || hc === HC.g || hc === HC.w) brow = brow.replace(/stroke="[^"]+"/g, 'stroke="#7a5a2a"');
    var mouth = [['M45 52 H55'], ['M45 52.5 Q51 54 56 50.8'], ['M44.5 51 Q50 55.8 55.5 51'], ['M45.5 53.5 Q50 50.5 54.5 53.5']][(h >> 2) % 4][0];
    /* facial hair */
    var fh = '', F = L.f || '', fo = ' fill="' + hc + '" ' + OL.replace('1.8', '1.2');
    var JAW = 'M30.5 38 C30 56 40 63 50 63 C60 63 70 56 69.5 38 C66 47 62 49 50 49 C38 49 34 47 30.5 38Z';
    if (F === 'f') fh += '<path d="' + JAW + '"' + fo + '/><ellipse cx="50" cy="52.4" rx="5.2" ry="2.2" fill="' + shade + '"/>';
    if (F === 'b') fh += '<path d="' + JAW + '" fill="' + hc + '" fill-opacity=".38"/>';
    if (F === 's' || F === 'g' || F === 'f') fh += '<path d="M41.5 47.6 Q46 44.4 50 46.6 Q54 44.4 58.5 47.6 Q54 49.6 50 48.2 Q46 49.6 41.5 47.6Z"' + fo + '/>';
    if (F === 'g') fh += '<path d="M45 55 Q50 62 55 55 Q50 57 45 55Z"' + fo + '/>';
    if (F === 'c') fh += '<path d="M46.5 55.6 Q50 59.6 53.5 55.6 Q50 54.4 46.5 55.6Z"' + fo + '/>';
    /* accessories */
    var ac = '';
    if (L.a === 'band') ac = '<path d="M30.2 29.5 C40 25 60 25 69.8 29.5 L69.5 34.5 C60 30.5 40 30.5 30.5 34.5Z" fill="' + (rr >= 4 ? '#ffffff' : '#f8fafc') + '" ' + OL + '/>';
    if (L.a === 'glass') ac = '<g fill="#bfe3ff33" ' + OL.replace('1.8', '1.5') + '><circle cx="43" cy="38.5" r="6.6"/><circle cx="57" cy="38.5" r="6.6"/><path d="M49.6 38 h.8M36.4 37 L31 35.5M63.6 37 L69 35.5" fill="none"/></g>';
    if (L.a === 'goggle') ac = '<g ' + OL.replace('1.8', '2.1') + '><path d="M30 38 H36 M64 38 H70" fill="none"/><rect x="35.5" y="32.5" width="13" height="12" rx="5" fill="#9fd0ff40"/><rect x="51.5" y="32.5" width="13" height="12" rx="5" fill="#9fd0ff40"/><path d="M48.5 38 h3" fill="none"/></g>';
    /* body */
    var bw = wide ? 1 : 0, sh0 = 12 - bw * 3, torso = 'M' + sh0 + ' 110 C' + sh0 + ' 82 28 71 36 69 C38 80 62 80 64 69 C72 71 ' + (100 - sh0) + ' 82 ' + (100 - sh0) + ' 110Z';
    var armL = 'M' + sh0 + ' 110 C' + (sh0 - 3) + ' 92 ' + (sh0 - 1) + ' 79 20 74 C28 71 31 76 28.5 84 C25.5 92 26.5 102 28 110Z';
    var armR = 'M' + (100 - sh0) + ' 110 C' + (103 - sh0) + ' 92 ' + (101 - sh0) + ' 79 80 74 C72 71 69 76 71.5 84 C74.5 92 73.5 102 72 110Z';
    o = '<svg viewBox="9 6 82 104" xmlns="http://www.w3.org/2000/svg"><g transform="translate(50 0) scale(' + sc + ') translate(-50 0)">' +
      back +
      '<path d="M41 54 h18 v17 q0 17 -9 17 q-9 0 -9 -17z" fill="' + skin + '" ' + OL + '/>' +
      '<path d="' + torso + '" fill="' + jer + '" ' + OL + '/>' +
      '<path d="M36 69 C38 80 62 80 64 69" fill="none" stroke="' + trim + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M' + sh0 + ' 109 C' + sh0 + ' 83 28 72 35 70.5" fill="none" stroke="' + trim + '" stroke-width="2" stroke-linecap="round"/><path d="M' + (100 - sh0) + ' 109 C' + (100 - sh0) + ' 83 72 72 65 70.5" fill="none" stroke="' + trim + '" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="' + armL + '" fill="' + skin + '" ' + OL + '/><path d="' + armR + '" fill="' + skin + '" ' + OL + '/>' +
      '<path d="M21 85 q-3 8 .5 16M79 85 q3 8 -.5 16" fill="none" stroke="' + shade + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<text x="50" y="94.5" font-size="16" font-weight="900" text-anchor="middle" fill="' + tcol + '" stroke="' + trim + '" stroke-width="1.1" paint-order="stroke" font-family="Impact,Arial Narrow,sans-serif">' + num + '</text>' +
      '<circle cx="30.5" cy="40" r="3.6" fill="' + skin + '" ' + OL + '/><circle cx="69.5" cy="40" r="3.6" fill="' + skin + '" ' + OL + '/>' +
      '<ellipse cx="50" cy="38" rx="19.6" ry="20.6" fill="' + skin + '" ' + OL + '/>' +
      '<path d="M69.4 38 C69.4 50 60 58.4 50 58.6 C59 52 65.5 45 65.5 34Z" fill="' + shade + '" fill-opacity=".38"/>' +
      front + fh + eye(43) + eye(57) + brow +
      '<path d="M50 40.5 Q47.4 46 51.2 46.6" fill="none" stroke="#0b0b10" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="' + mouth + '" fill="none" stroke="#0b0b10" stroke-width="1.7" stroke-linecap="round"/>' + ac + '</g></svg>';
    return o;
  }
  CV.art = art;
  /* o: {p, rr, ovr (number or null), slot, archetype, desc, cls, extra, onclick, id} */
  var TIERN = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'DIAMOND', 'EMERALD', 'GALAXY OPAL', 'DARK MATTER'];
  CV.TEAMC = TEAMC; CV.pteam = pteam; CV.TIERN = TIERN;
  /* o: {p, rr, ovr (number or null), slot, archetype, desc, cls, onclick, locked, chips, icon} */
  CV.card = function (o) {
    var p = o.p, rr = o.rr, h = hash(p.n), nm = p.n.replace(/\s*\(.*\)$/, '').trim(), parts = nm.split(' '), fn = parts.length > 1 ? parts[0] : '', ln = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
    var era = (p.n.match(/\((\d{4})\)/) || [])[1] || '';
    var photo = window.PHOTO && PHOTO[p.n], PT = (p.pos && p.pos !== '?') ? pteam(p, h) : null, TC = PT ? TEAMC[PT[0]] : null;
    var lnL = ln.length, lnFs = lnL > 13 ? 9.2 : lnL > 10 ? 10.6 : lnL > 8 ? 12 : 13.4;
    return '<div class="c cv r' + rr + ' ' + (o.cls || '') + '" style="--rc:' + COL[rr] + (TC ? ';--t1:' + TC[0] + ';--t2:' + TC[1] : '') + '"' + (o.onclick ? ' onclick="' + o.onclick + '"' : '') + '>' +
      '<i class="cv-bg"></i>' + crystals(p, rr) + sparks(rr, h) + '<i class="cv-wm">' + (p.pos || '') + '</i>' +
      '<div class="cv-art">' + (photo ? '<img src="' + photo + '" alt="" style="width:100%;height:100%;object-fit:cover">' : art(p, rr, false)) + '</div>' +
      '<i class="cv-holo"></i><i class="cv-glint"></i><i class="cv-frame"></i>' + (rr >= 7 ? '<i class="cv-rift"></i>' : '') +
      '<div class="cv-hex"><div class="cv-ovr' + (o.ovr == null ? ' q' : '') + '">' + (o.ovr == null ? '??' : o.ovr) + '</div><span>OVR</span></div>' +
      '<div class="cv-meta"><b>' + p.pos + '</b>' + (o.icon ? '<i>' + o.icon + '</i>' : '') + '</div>' +
      (PT ? '<span class="cv-crest"><b>' + PT[0] + '</b><em>' + PT[1] + '</em></span>' : '') +
      (o.locked ? '<span class="cv-lock">🔒</span>' : '') +
      '<div class="cv-plate">' + (o.slot ? '<span class="sl">' + o.slot + '</span>' : '') +
      '<span class="fn">' + (fn || '&nbsp;') + (era ? ' <u>' + era + '</u>' : '') + '</span><b class="ln" style="--lf:' + lnFs + '">' + ln + '</b>' +
      (o.archetype ? '<span class="ar">' + o.archetype + '</span>' : '') + (o.desc ? '<span class="dsc">' + o.desc + '</span>' : '') +
      (o.chips ? '<div class="chips">' + o.chips + '</div>' : '') + '<span class="tier">' + TIERN[rr] + '</span></div>' + info(p, rr, o) + '</div>';
  };
  var ALB = ['REB', 'DRIVE', '3PT', 'FINISH', 'CLUTCH', 'DEFENSE', 'PLAYMAKE', 'SPEED'];
  function info(p, rr, o) {
    if (!p.pos || p.pos === '?' || !window.pAt) return '';
    var a = null; try { a = pAt(p).a; } catch (e) {}
    var hide = o.ovr == null, td = window.tendOf ? tendOf(p) : [], TD = window.TEND || {};
    var bars = a ? ALB.map(function (l, k) { var v = a[k], w = Math.min(100, Math.max(4, (v - 40) / 85 * 100)), c = v >= 95 ? '#a78bfa' : v >= 85 ? '#4ade80' : v >= 75 ? '#facc15' : v >= 65 ? '#fb923c' : '#f87171';
      return '<div class="cvi-b"><span>' + l + '</span><i><b style="width:' + (hide ? 0 : w) + '%;background:' + c + '"></b></i><em>' + (hide ? '??' : v) + '</em></div>'; }).join('') : '';
    var pm = '';
    if (a) { var ix = a.map(function (v, k) { return [v, k]; }).sort(function (x, y) { return y[0] - x[0]; });
      pm = ix.slice(0, 2).map(function (x) { return '<span class="g">+' + ALB[x[1]] + '</span>'; }).join('') + ix.slice(-2).reverse().map(function (x) { return '<span class="b">−' + ALB[x[1]] + '</span>'; }).join(''); }
    var tds = td.map(function (k) { var t = TD[k]; return t ? '<div class="cvi-t ' + t[3] + '"><span>' + t[0] + '</span><div><b>' + t[1] + '</b><small>' + t[2] + '</small></div></div>' : ''; }).join('');
    return '<div class="cv-info"><div class="cvi-h"><b>' + (hide ? '??' : (o.ovr)) + '</b><div><strong>' + p.n.replace(/\s*\(.*\)$/, '') + '</strong><small>' + p.pos + (o.archetype ? ' · ' + o.archetype : '') + '</small></div></div>' +
      '<div class="cvi-bs">' + bars + '</div>' + (pm && !hide ? '<div class="cvi-pm">' + pm + '</div>' : '') + '<div class="cvi-ts">' + tds + '</div></div>' +
      '<button class="cv-ib" title="Stats" onclick="event.stopPropagation();CV.peek(this)">i</button>';
  }
  CV.peek = function (btn) {
    var c = btn.closest('.c.cv'); if (!c) return;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && c.getBoundingClientRect().width >= 170) { c.classList.toggle('cvi-on'); return; }
    var ov = document.createElement('div'); ov.className = 'cvpk'; var cl = c.cloneNode(true); cl.classList.add('cvi-on', 'cvpkc'); cl.removeAttribute('onclick'); cl.classList.remove('pk', 'lk');
    var x = cl.querySelector('.cv-ib'); if (x) x.remove();
    ov.appendChild(cl); var bt = document.createElement('button'); bt.className = 'cvpkx'; bt.textContent = '✕'; ov.appendChild(bt);
    ov.onclick = function () { ov.remove(); }; document.body.appendChild(ov);
  };
  /* pointer-driven foil + art parallax on any card (fine pointers only) */
  (function () {
    var last = null;
    function mv(e) {
      var c = e.target.closest && e.target.closest('.c.cv'); if (!c || c.classList.contains('cvbig')) { if (last && last !== c) { last.style.removeProperty('--px'); last.style.removeProperty('--py'); last.classList.remove('cvh'); last = null; } return; }
      var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      c.style.setProperty('--px', (x - .5).toFixed(3)); c.style.setProperty('--py', (y - .5).toFixed(3)); c.classList.add('cvh');
      if (last && last !== c) { last.classList.remove('cvh'); last.style.removeProperty('--px'); last.style.removeProperty('--py'); }
      last = c;
    }
    if (window.matchMedia && matchMedia('(pointer:fine)').matches) document.addEventListener('pointermove', mv, { passive: true });
  })();

  /* ================= COLLECTION (persisted per browser; try/catch everywhere) ================= */
  var KEY = 'rng-collection-v1', mem = null;
  function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { mem = {}; } return mem; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  CV.collect = function (p) {
    if (!p || !p.n || p.pos == null) return false;
    var m = load(), e = m[p.n], first = !e;
    if (first) e = m[p.n] = { c: 0, t: Date.now(), nw: 1 };
    e.c++; save(); return first;
  };
  CV.count = function () { return Object.keys(load()).length; };
  CV.newCount = function () { var m = load(); return Object.keys(m).filter(function (k) { return m[k].nw; }).length; };
  CV.f = { r: -1, s: 'rar', o: 0 };   // rarity filter, sort, owned-only
  CV.sel = null;
  CV.set = function (k, v) { CV.f[k] = v; render(); };
  CV.open = function (i) { CV.sel = i; render(); };
  CV.close = function () { CV.sel = null; render(); };
  CV.markSeen = function (n) { var m = load(); if (m[n] && m[n].nw) { m[n].nw = 0; save(); } };
  CV.clear = function () { mem = {}; save(); render(); };
  var RN = function (rr) { return R[rr][0]; };
  function list() {
    var m = load(), arr = P.map(function (p, i) { return { p: p, i: i, rr: rar(p.ovr), e: m[p.n] }; });
    arr = arr.filter(function (x) { return (CV.f.r < 0 || x.rr === CV.f.r) && (!CV.f.o || x.e); });
    var so = { rar: function (a, b) { return (!!b.e - !!a.e) || b.rr - a.rr || b.p.ovr - a.p.ovr || a.p.n.localeCompare(b.p.n); }, ovr: function (a, b) { return b.p.ovr - a.p.ovr; }, nm: function (a, b) { return a.p.n.localeCompare(b.p.n); }, nw: function (a, b) { return ((b.e && b.e.nw) | 0) - ((a.e && a.e.nw) | 0) || b.rr - a.rr; } };
    return arr.sort(so[CV.f.s] || so.rar);
  }
  CV.pg = 0;
  CV.set = function (k, v) { CV.f[k] = v; CV.pg = 0; render(); };
  CV.go = function (d) { CV.pg += d; render(); };
  function perPage() { var w = innerWidth, h = innerHeight, cols = w >= 1000 ? 7 : w >= 700 ? 5 : 3, cw = (Math.min(w, 1240) - 24 - (cols - 1) * 8) / cols, ch = cw * 1.4 + 8, rows = Math.max(1, Math.floor((h - 240) / ch)); return cols * Math.min(rows, 4); }
  CV.view = function () {
    var m = load(), tot = P.length, own = CV.count(), items = list(), nw = CV.newCount(), pp = perPage(), pages = Math.max(1, Math.ceil(items.length / pp));
    CV.pg = Math.max(0, Math.min(CV.pg, pages - 1));
    var tab = function (v, l, c, sub) { return '<button class="cvt' + (CV.f.r === v ? ' on' : '') + '" style="--rc:' + c + '" onclick="CV.set(\'r\',' + v + ')"><b>' + l + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; };
    var srt = function (v, l) { return '<button class="cvs' + (CV.f.s === v ? ' on' : '') + '" onclick="CV.set(\'s\',\'' + v + '\')">' + l + '</button>'; };
    var cells = items.slice(CV.pg * pp, CV.pg * pp + pp).map(function (x) {
      if (!x.e) return '<div class="c cv cvlock r' + x.rr + '" style="--rc:' + COL[x.rr] + '" onclick="CV.open(' + x.i + ')"><i class="cv-bg"></i><div class="cv-art">' + art(x.p, x.rr, true) + '</div><i class="cv-frame"></i><div class="cv-hex"><div class="cv-ovr q">?</div><span>OVR</span></div><div class="cv-meta"><b>' + x.p.pos + '</b></div><div class="cv-plate"><span class="fn">&nbsp;</span><b class="ln" style="--lf:9">UNDISCOVERED</b><span class="ar">' + RN(x.rr) + '</span></div></div>';
      var h = CV.card({ p: x.p, rr: x.rr, ovr: x.p.ovr, icon: R[x.rr][1], archetype: AN[x.p.a], cls: 'cvg', onclick: 'CV.open(' + x.i + ')' });
      return x.e.nw ? h.replace('<div class="cv-plate">', '<span class="cv-new">NEW</span><div class="cv-plate">') : h;
    }).join('');
    var rt = R.map(function (r, k) { var o = 0, t = 0; P.forEach(function (q) { if (rar(q.ovr) === k) { t++; if (m[q.n]) o++; } }); return tab(k, r[1] + ' ' + TIERN[k], COL[k], o + '/' + t); }).join('');
    return '<div class="cvh2"><div class="cvh2t"><h2>COLLECTION</h2><div class="cvbar"><div class="cvb"><i style="width:' + Math.round(own / tot * 100) + '%"></i></div><b>' + own + '<small>/' + tot + '</small></b></div></div>' +
      '<div class="cvts">' + tab(-1, 'ALL', '#e2e8f0', own + '/' + tot) + rt + '</div>' +
      '<div class="cvsr"><span>SORT</span>' + srt('rar', 'Rarity') + srt('ovr', 'OVR') + srt('nm', 'Name') + srt('nw', 'New' + (nw ? ' ' + nw : '')) + '<button class="cvs' + (CV.f.o ? ' on' : '') + '" onclick="CV.set(\'o\',' + (CV.f.o ? 0 : 1) + ')">Owned</button>' +
      '<div class="cvpg"><button ' + (CV.pg ? '' : 'disabled') + ' onclick="CV.go(-1)">◀</button><b>' + (CV.pg + 1) + '<small>/' + pages + '</small></b><button ' + (CV.pg < pages - 1 ? '' : 'disabled') + ' onclick="CV.go(1)">▶</button></div></div></div>' +
      '<div class="cvgrid cvgp">' + (cells || '<div class="panel">Nothing matches this filter yet.</div>') + '</div>';
  };
  CV.detail = function () {
    if (CV.sel == null || !P[CV.sel]) return '';
    var p = P[CV.sel], rr = rar(p.ovr), e = load()[p.n], a = pAt(p), zz = (window.zp ? zp(p) : null);
    CV.markSeen(p.n);
    var bars = LB.map(function (l, k) { var v = a.a[k]; return '<div class="rr" style="--rc:' + COL[rr] + '"><span class="n">' + l + '</span><span class="bar"><b style="width:' + Math.min(100, Math.max(6, (v - 40) / 90 * 100)) + '%"></b></span><em>' + (e ? v : '?') + '</em></div>'; }).join('');
    var big = e ? CV.card({ p: p, rr: rr, ovr: p.ovr, icon: R[rr][1], archetype: AN[p.a], desc: (window.dsc ? dsc(p) : ''), cls: 'cvbig' }) :
      '<div class="c cv cvbig cvlock r' + rr + '" style="--rc:' + COL[rr] + '"><i class="cv-bg"></i><div class="cv-art">' + art(p, rr, true) + '</div><div class="cv-hex"><div class="cv-ovr q">?</div><span>OVR</span></div><div class="cv-plate"><b class="ln">UNDISCOVERED</b><span class="ar">' + RN(rr) + '</span></div></div>';
    return '<div class="mo" onclick="CV.close()"><div class="cvd" onclick="event.stopPropagation()"><div class="cvstage">' + big + '</div><div class="cvinfo"><h3>' + (e ? p.n : 'Unknown ' + RN(rr) + ' player') + '</h3>' +
      '<div class="qf"><span class="pill">' + R[rr][1] + ' ' + RN(rr) + '</span><span class="pill">' + p.pos + '</span>' + (e ? '<span class="pill">' + AN[p.a] + '</span><span class="pill">' + ft(a.f) + '</span>' : '') + '</div>' +
      (e ? '<p class="mut">Pulled <b>' + e.c + '×</b> · first obtained ' + new Date(e.t).toLocaleDateString() + '</p>' : '<p class="mut">Pull or lock this player in the draft to add him to your collection.</p>') +
      '<div class="rot">' + bars + '</div><button class="btn" onclick="CV.close()">Close</button></div></div></div>';
  };
  /* inspection tilt on the big card + glare */
  CV.post = function () {
    var el = document.querySelector('.cvbig'); if (!el || el.__t) return; el.__t = 1;
    var st = el.parentNode, mv = function (x, y) { var b = st.getBoundingClientRect(), px = (x - b.left) / b.width - .5, py = (y - b.top) / b.height - .5; el.style.transform = 'perspective(900px) rotateY(' + (px * 40) + 'deg) rotateX(' + (-py * 40) + 'deg)'; el.style.setProperty('--mx', (px + .5) * 100 + '%'); el.style.setProperty('--my', (py + .5) * 100 + '%'); };
    st.addEventListener('mousemove', function (e) { mv(e.clientX, e.clientY); });
    st.addEventListener('touchmove', function (e) { var t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: true });
    st.addEventListener('mouseleave', function () { el.style.transform = ''; });
  };
})();
