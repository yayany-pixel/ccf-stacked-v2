export const dynamic = 'force-static';

// The poster is a self-contained document, independent of the site-wide theme.
const events = [
 {id:'birds',acuity:101837943,title:'Lovebirds',sub:'Valentine’s Chix Pottery',type:'Pottery',at:'5:00 PM',mins:120,cost:75,mat:'#fff7e0',
 img:'/valentine-2027/images/birds.webp',alt:'A pair of glazed clay hens with red hearts, touching beaks on a pink tabletop.',
 line:'Two little hens, two tiny dishes. Scoot them together and their beaks kiss.',
 story:'Give your hen a wild comb, a crooked little tail or your partner’s eyebrows. Shape the belly into a shallow dish, then slide the two birds together to see if they can land a kiss.',
 extra:'One hen each. Just the right size for rings, spare keys or a folded-up love note.'},
 {id:'letter',acuity:101837968,title:'Love Letters in Clay',type:'Pottery',at:'5:30 PM',mins:90,cost:95,mat:'#ffe784',
 img:'/valentine-2027/images/letter.webp',alt:'Hands holding a handmade ceramic mug with a red love note written underneath.',
 line:'A love letter that survives 2,000 degrees. Hide yours on the bottom of a mug.',
 story:'Make a mug for the person sitting next to you. When they look away, turn it upside down and write the one line you want them to find with their morning coffee.',
 extra:'Firing and glazing are included. We’ll wrap the mugs separately so you can trade packages and read your letters for the first time at pickup.'},
 {id:'chess',acuity:101837976,title:'Checkmate, My Love',type:'Pottery',at:'6:00 PM',mins:120,cost:110,mat:'#c9d9ff',
 img:'/valentine-2027/images/chess.webp',alt:'A handmade cherry-red ceramic king facing an ivory knight on a checkerboard.',
 line:'You make one side. They make the other. The dog can be a knight.',
 story:'Choose your colors, split the pieces and sculpt two rival kingdoms for one ceramic chess set. Put your cat on the throne or turn your first apartment into a rook.',
 extra:'Sign the board with your initials and the date. Firing is included for all pieces. The board gets a clear glaze only.'},
 {id:'scent',acuity:101837990,title:'What Does Love Smell Like?',type:'Candles',at:'6:30 PM',mins:90,cost:95,mat:'#ffd0c1',
 img:'/valentine-2027/images/scent.webp',alt:'Wax pouring into a red glass candle beside cherries and citrus.',
 line:'Turn a shared memory into a candle. Keep the name a secret until the swap.',
 story:'Pick a moment you can both picture. A rainy walk home. The hotel lobby in June. Now blend the scents that take you there and pour a candle for each other.',
 extra:'Write a name on the label and trade candles. See if they guess the memory before they read “The Morning We Missed Our Flight.”'},
 {id:'museum',acuity:101837996,title:'The Museum of Us',type:'Pottery',at:'7:00 PM',mins:120,cost:120,mat:'#ffb5ce',
 img:'/valentine-2027/images/museum.webp',alt:'A tiny blue car, a dog and a pink house arranged on one ceramic plinth.',
 line:'How you met. A joke only you get. A dream for later. Three tiny sculptures, one museum.',
 story:'Maybe it started with a blue car. Maybe there’s a dog in the middle and a little pink house in your future. Sculpt your three objects together and arrange them on one clay pedestal.',
 extra:'Give your exhibition a title and write the little museum labels. The night ends with a gallery walk around everyone’s stories.'},
 {id:'city',acuity:101838000,title:'Van Gogh Falls in Love in Chicago',type:'Painting',at:'7:30 PM',mins:120,cost:99,mat:'#fff2bd',
 img:'/valentine-2027/images/city.webp',alt:'Two canvases that join into a swirling blue and gold night sky over Chicago.',
 line:'Two canvases. One windy sky. Find a spot along the lake to paint yourselves in.',
 story:'Put on your Van Gogh aprons. Vincent, played by a studio artist, is teaching tonight. Each of you paints half the Chicago skyline, then you meet at the middle with a swirl of yellow stars.',
 extra:'Add two tiny figures on the lakefront before you take your paintings home. Hang the canvases side by side to bring the city back together.'},
 {id:'portrait',acuity:101838014,title:'Paint Me Like One of Your French Girls',type:'Painting',at:'8:00 PM',mins:120,cost:89,mat:'#e2d4ff',
 img:'/valentine-2027/images/portrait.webp',alt:'Two laughing painters holding up their brightly colored portraits of each other.',
 line:'Sit face to face. No peeking. The worse the portrait, the better the evening.',
 story:'Start with a blind contour drawing. Keep your eyes on their face while your hand finds its own way around the paper. Then bring that gloriously lopsided sketch to life in paint.',
 extra:'On the count of three, turn both portraits around. Clothes stay on. Artistic dignity is optional.'},
 {id:'heartbreak',acuity:101838019,title:'Love Stinks',sub:'Anti-Valentine’s Pottery',type:'Pottery',at:'8:30 PM',mins:90,cost:49,single:true,mat:'#ffdf72',
 img:'/valentine-2027/images/heartbreak.webp',alt:'A red broken-heart ceramic trinket tray that spells out BYE.',
 line:'Bring a friend or come solo. Make a tiny trash can for your emotional baggage.',
 story:'We’re giving bad dates a better ending. Handbuild a red-flag vase, a broken-heart trinket tray or a little bin for the things you’re finally ready to throw away.',
 extra:'One person, one project. Bring your best breakup story if you feel like sharing. No date required.'},
 {id:'ghost',acuity:101838030,title:'Ghost',sub:'Pottery After Dark',type:'Pottery',at:'9:00 PM',mins:90,cost:110,mat:'#ffeadc',
 img:'/valentine-2027/images/ghost.webp',alt:'Four hands shaping clay on a wheel in a candlelit studio.',
 line:'One wheel. Four hands. The last date of the night gets a little messy.',
 story:'We’ll turn the lights down and the music up. Take turns at the wheel before you try centering a piece together, hands over hands, by candlelight.',
 extra:'Two fired pieces are included. A photographer will be there to catch the moment if you’d like a photo together.'}
];

function renderCard(e: (typeof events)[number], i: number) {
  const unit = e.single ? 'person' : 'couple';
  const duration = e.mins === 90 ? '90 min' : '2 hours';
  const icon = (id: string) => '<svg aria-hidden="true" class="ic symbol-'+id+'"><use href="#'+id+'"/></svg>';
  return '<li class="slot" style="--mat:'+e.mat+';--delay:'+(i%3)*65+'ms">'+
    '<article class="card"><div class="frame"><img src="'+e.img+'" alt="'+e.alt+'" width="920" height="920" '+(i<3?'fetchpriority="high"':'loading="lazy"')+'>'+
    '<span class="flag">'+icon('time')+e.at+'</span></div>'+
    '<button type="button" class="heart" data-save="'+e.id+'" aria-label="Save '+e.title+' to my picks" aria-pressed="false">'+icon('heart')+'</button>'+
    '<div class="cardcopy"><div class="micro">'+(e.sub||e.type)+' &nbsp;·&nbsp; '+duration+'</div>'+
    '<h2><button type="button" class="details" data-event="'+e.id+'" aria-haspopup="dialog">'+e.title+'</button></h2>'+
    '<p>'+e.line+'</p><div class="row"><span class="price"><strong>$'+e.cost+'</strong> / '+unit+'</span>'+
    '<span class="see" aria-hidden="true">Details <span class="dotbtn">'+icon('plus')+'</span></span></div>'+
    '<a class="pill join" style="text-decoration:none;text-align:center;box-sizing:border-box" data-city="chicago" data-class-name="'+e.title+'" href="https://colorcocktailfactory.as.me/?appointmentType='+e.acuity+'" aria-label="Book '+e.title+'">Book now</a>'+
    '</div></article></li>\n';
}

export function GET() {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://colorcocktailfactory.com/valentines-night/specials">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#ffdee2">
<title>Valentine’s Night in Chicago | 9 Workshops at Color Cocktail Factory</title>
<meta property="og:title" content="Valentine’s Night at Color Cocktail Factory">
<meta property="og:type" content="website">
<meta property="og:url" content="https://colorcocktailfactory.com/valentines-night/specials">
<meta property="og:description" content="Two little lovebirds, a secret message on a mug or four hands at one wheel. Book a workshop for February 14 in Pilsen.">
<meta property="og:image" content="https://colorcocktailfactory.com/valentine-2027/images/birds.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="Nine ways to fall in love with making things in Pilsen. Book a workshop for Valentine’s Night in Chicago on February 14, 2027.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23d31127' d='M16 29C-12 8 7-4 16 8C25-4 44 8 16 29'/%3E%3C/svg%3E">
<link rel="stylesheet" href="/valentine-2027/board.css">
<link rel="stylesheet" href="/occasions/booking-tracking.css">
<script defer src="/occasions/booking-tracking.js"></script>
</head>
<body>
<svg aria-hidden="true" style="position:absolute;width:0;height:0" xmlns="http://www.w3.org/2000/svg">
<defs>
<symbol id="smile" viewBox="0 0 54 50">
<path fill="currentColor" d="M27 48C21 43-3 27 1.2 12.4 4.6.2 19-1.4 26.4 10.9 31.6-1.1 47.8-.7 52 10.4 57.7 25.4 36.6 42.2 27 48Z"/>
<g fill="#fff7e5"><ellipse cx="19" cy="20" rx="2.1" ry="5.3"/><ellipse cx="33" cy="19.5" rx="2.1" ry="5.3"/></g>
<path fill="none" stroke="#fff7e5" stroke-linecap="round" stroke-width="2.4" d="M14 27q13 15 25-2"/>
</symbol>
<symbol id="heart" viewBox="0 0 24 24"><path d="M12 21C9 18.7 2 13.2 2 7.9 2 2 9-.1 12 5.7 15-.1 22 2 22 7.9 22 13.2 15 18.7 12 21Z"/></symbol>
<symbol id="time" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l4.5 2.5"/></symbol>
<symbol id="plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="x" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></symbol>
<symbol id="dice" viewBox="0 0 24 24"><g transform="rotate(-13 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3.5" d="M8 8h.01M12 12h.01M16 16h.01"/></g></symbol>
<symbol id="flip" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="m4 16 6-6 4 5 2-2 4 4"/><circle cx="15.8" cy="8.5" r="1.2"/></symbol>
<filter id="paperNoise"><feTurbulence baseFrequency=".75" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/></filter>
<pattern id="paperPattern" width="148" height="148" patternUnits="userSpaceOnUse"><rect width="100%" height="100%" filter="url(#paperNoise)"/></pattern>
</defs>
</svg>
<div id="paper">
<svg class="grain" aria-hidden="true"><rect width="100%" height="100%" fill="url(#paperPattern)"/></svg>
<header>
<a class="brand" href="/chicago" aria-label="Color Cocktail Factory home"><svg class="logo" aria-hidden="true"><use href="#smile"/></svg><span>Color Cocktail<br>Factory</span></a>
<a class="day-link" href="/valentines-night#schedule">Full Feb 14 schedule</a>
<nav aria-label="Valentine’s Night">
<button type="button" class="textbtn" data-action="info" aria-haspopup="dialog">Studio info</button>
<button type="button" class="pill" id="myPicks" data-action="picks" aria-haspopup="dialog"><svg aria-hidden="true" class="ic symbol-heart"><use href="#heart"/></svg>My picks <span class="count" id="count">0</span></button>
</nav>
</header>
<main id="main-content">
<section class="hero" aria-labelledby="title">
<img class="hand left" src="/valentine-2027/images/studio-hands.webp" width="1536" height="1024" alt="" fetchpriority="high" style="height:auto">
<img class="hand right" src="/valentine-2027/images/studio-hands.webp" width="1536" height="1024" alt="" fetchpriority="high" style="height:auto">
<div class="date"><time datetime="2027-02-14">Sun, Feb 14, 2027</time><svg class="ic" aria-hidden="true"><use href="#heart"/></svg>Pilsen, Chicago</div>
<h1 id="title"><span>Valentine’s</span> <span>Night</span></h1>
<p class="slogan">The night Chicago fell in love.</p>
</section>
<section aria-labelledby="workshops">
<h2 class="screen-reader" id="workshops">Nine Valentine’s workshops in Chicago</h2>
<div class="switches" id="browse">
<div class="moods" role="group" aria-label="Filter workshops by medium">
<button type="button" class="filter" aria-pressed="true" data-type="All">All 9</button>
<button type="button" class="filter" aria-pressed="false" data-type="Pottery">Pottery</button>
<button type="button" class="filter" aria-pressed="false" data-type="Painting">Painting</button>
<button type="button" class="filter" aria-pressed="false" data-type="Candles">Candles</button>
</div>
<button type="button" class="pill" id="shuffle" data-action="shuffle" aria-haspopup="dialog"><svg class="ic" aria-hidden="true"><use href="#dice"/></svg>Surprise me</button>
</div>
<p class="info-line">Book in Acuity for Sunday, February 14, 2027. All times Central.<br>One booking covers two guests except Love Stinks, which is per person.</p>
<p class="screen-reader" id="status" aria-live="polite" aria-atomic="true"></p>
<ul class="board" id="board" aria-label="Valentine’s Night workshops">
${events.map(renderCard).join('')}
</ul>
<noscript><style>.heart,.see,.switches,.mail,nav,footer .plain{display:none!important}.details{pointer-events:none}.info-line{margin-top:38px}</style></noscript>
</section>
<p class="schedule-link"><a href="/valentines-night#schedule">Browse all scheduled February 14 classes</a></p>
<p class="schedule-link"><a href="/special-occasions">See all special occasions →</a></p>
<section class="mail" aria-labelledby="postscript">
<button type="button" class="mailpic" data-action="note" aria-haspopup="dialog" aria-label="Open the sealed Valentine"><img src="/valentine-2027/images/envelope.png" alt="A folded letter with a heart-shaped wax seal" width="780" height="554" style="height:auto" loading="lazy"></button>
<div><h2 id="postscript">P.S. It’s for you.</h2><p>A sealed note for every table. One question to get you talking.</p><button type="button" class="pill" data-action="note" aria-haspopup="dialog">Open your Valentine</button></div>
</section>
</main>
<footer>
<a class="brand" href="#paper" aria-label="Color Cocktail Factory, back to top"><svg class="logo" aria-hidden="true"><use href="#smile"/></svg><span>Color Cocktail<br>Factory</span></a>
<p>1142 W. 18th Street &nbsp;·&nbsp; Chicago, IL 60608</p>
<div><button type="button" class="plain" data-action="info" aria-haspopup="dialog">Studio info &amp; credits</button><div id="poster-booking"></div></div>
</footer>
</div>
<dialog id="modal" aria-labelledby="heading">
<button type="button" class="close" data-action="close" aria-label="Close dialog" autofocus><svg class="ic" aria-hidden="true"><use href="#x"/></svg></button>
<div id="inside"></div>
</dialog>
<script type="application/json" id="workshop-data">${JSON.stringify(events).replace(/</g, '\\u003c')}</script>
<script src="/valentine-2027/booking.js?v=booking3"></script>
</body>
</html>
`;
  return new Response(html, {headers: {"Content-Type": "text/html; charset=utf-8"}});
}
