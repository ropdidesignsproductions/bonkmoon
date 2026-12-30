const D = window.BM;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls || "", innerHTML: html || "" });
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-social]").forEach(a => Object.assign(a, { href: D[a.dataset.social], target: "_blank", rel: "noopener noreferrer" }));

/* boing the moon */
const SAYS = {
  nubbi: ["Nubbi: *worried squeak*", "Nubbi brought the moon a gift. It is far too big.", "Nubbi: Are you okay? Have a present!"],
  knotty: ["Knotty: That crater was already there.", "Knotty: According to my upside-down chart, ow.", "Knotty: Technically, you tapped it wrong."],
  komy: ["Komy: *slaps Knotty* (unrelated)", "Komy: Again. With feeling.", "Komy: I saw that. I am telling."],
  starla: ["Starla: Bzzz! Again, again!", "Starla: Did it hurt? Was my hair ok?", "Starla: *bats eyelashes at the crater*"],
  murkle: ["Murkle: *sips once* ... rude.", "Murkle: My cloud just doubled.", "Murkle: Do. Not."],
  slugs: ["The slugs saw everything.", "Glim, Glam & Glum: *slow synchronised blink*", "The slugs are giving it 2 out of 10."],
  bibbo: ["Bibbo: Ba! Ba-goo!", "Bibbo tried to eat the moon.", "Bibbo: *giggles, reaches for the rattle*"]
};
const WHO = Object.keys(SAYS), rnd = list => list[Math.random() * list.length | 0];
let lastSaid = "";
function newFriends() {
  const peeks = $$(".peek"), now = peeks.map(p => p.getAttribute("src"));
  const pool = WHO.filter(w => !now.includes(`assets/img/char-${w}.webp`)).sort(() => Math.random() - .5).slice(0, 2);
  peeks.forEach((p, i) => p.src = `assets/img/char-${pool[i]}.webp`);
  let line; do line = rnd(SAYS[rnd(pool)]); while (line === lastSaid);
  $("#quote").textContent = lastSaid = line;
}
function burst(x, y) {
  if (calm) return;
  for (let i = 0; i < 16; i++) {
    const star = i % 2, p = el("i", "bit");
    p.style.cssText = `left:${x - 7}px;top:${y - 7}px;background:${["#2fe0c8", "#ff7ac8", "#fff3df", "#ffb45c"][i % 4]};` +
      (star ? "clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);width:22px;height:22px" : "border-radius:50%;box-shadow:inset 3px 3px 0 #0003");
    document.body.append(p);
    const a = Math.random() * 6.28, r = 90 + Math.random() * 130;
    p.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${r * 3}deg) scale(.3)`, opacity: 0 }],
      { duration: 800, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => p.remove();
  }
}
const moon = $("#moon"), stage = $(".stage");
let calmTimer;
const hit = new Audio("assets/sfx/hic.mp3");   // plays on tap only (browsers block sound on load)
moon.onclick = e => {
  hit.currentTime = 0; hit.play().catch(() => {});
  const b = moon.getBoundingClientRect();
  burst(e.clientX || b.x + b.width / 2, e.clientY || b.y + b.height / 2);
  moon.classList.remove("boinged"); void moon.offsetWidth; moon.classList.add("boinged");
  stage.classList.add("react");
  $("#mouth").setAttribute("d", "M400 672q44-44 88 0q-44 70-88 0");
  newFriends();
  clearTimeout(calmTimer);
  calmTimer = setTimeout(() => {
    stage.classList.remove("react"); moon.classList.remove("boinged");
    $("#mouth").setAttribute("d", "M386 671q58 50 116 0");
  }, 900);
};

/* episodes + theater */
const pad = n => String(n).padStart(2, "0");
const theater = $("#theater"), video = $("#t-video");
let current = 0;
let list = D.episodes;   // what the popup is playing: episodes or shorts
const shorts = D.shorts || [];
const file = e => e.ep ? `ep${pad(e.ep)}` : `short-${e.date}`;
function play(i, from = list) {
  list = from;
  current = (i + list.length) % list.length;
  const e = list[current];
  video.poster = `assets/img/${file(e)}.webp`;
  video.src = `assets/video/${file(e)}.mp4`;
  $("#t-title").textContent = e.ep ? `Ep. ${e.ep}: ${e.title}` : e.title;
  $("#t-text").textContent = e.ep ? `${e.synopsis} Starring ${e.cast}.` : e.synopsis;
  $("#t-next").textContent = e.ep ? "Next episode" : "Next story";
  $("#t-next").hidden = list.length < 2;
  $("#t-yt").href = e.youtube;
  if (!theater.open) theater.showModal();
  video.play().catch(() => {});
}
[...D.episodes].reverse().forEach(e => {
  const b = el("button", "ep", `<div class="shot"><img src="assets/img/ep${pad(e.ep)}.webp" alt="" loading="lazy" width="480" height="853"></div>
    <h3>Ep. ${e.ep}: ${e.title}</h3><p>${e.synopsis}</p>`);
  b.onclick = () => play(D.episodes.indexOf(e), D.episodes);
  $("#eps").append(b);
});
[...shorts].reverse().forEach(e => {
  const b = el("button", "ep", `<div class="shot"><img src="assets/img/${file(e)}.webp" alt="" loading="lazy" width="480" height="853"></div>
    <h3>${e.title}</h3><p>${e.synopsis}</p>`);
  b.onclick = () => play(shorts.indexOf(e), shorts);
  $("#shortlist").append(b);
});
$("#shortsnote").textContent = shorts.length ? "Quick moon mysteries with very silly endings." : $("#shortsnote").textContent;
$("#t-next").onclick = () => play(current + 1);
$("#t-close").onclick = () => theater.close();
theater.onclick = e => { if (e.target === theater) theater.close(); };
theater.onclose = () => { video.pause(); video.removeAttribute("src"); video.load(); };

/* collectible cards */
D.characters.forEach(c => {
  const stats = Object.entries(c.stats).map(([k, v]) => `<span class="stat">${k} <i style="--v:${v * 10}%" role="img" aria-label="${v} of 10"></i></span>`).join("");
  const b = el("button", "card", `<span class="in">
    <span class="face front"><img src="assets/img/char-${c.id}.webp" alt="" loading="lazy"><h3>${c.name}</h3><span>${c.role}</span></span>
    <span class="face back"><h3>${c.name}</h3>${stats}<span><b>Power.</b> ${c.power}</span><span><b>Catchphrase.</b> ${c.catchphrase}</span>
    <span><b>Secret.</b> ${c.secret}</span></span></span>`);
  b.style.setProperty("--c", c.color);
  b.setAttribute("aria-pressed", "false");
  b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  $("#cards").append(b);
});

/* moon orbit */
function showMoon(m, btn) {
  $$(".planet, button.core").forEach(p => p.setAttribute("aria-pressed", p === btn));
  const box = $("#mooninfo");
  box.style.setProperty("--c", m.color);
  box.innerHTML = `<img src="assets/img/moon-${m.img || m.id}.webp" alt="${m.name}" loading="lazy"><div><h3>${m.name}</h3><p>${m.quirk}</p>
    <p>${m.line || `Home of ${m.home}.`} Landmark: ${m.landmark}.</p><p>Gravity: ${m.gravity}</p>
    <p>Splat hazard <span class="hazard" role="img" aria-label="${m.hazard} of 5">${"●".repeat(m.hazard)}${"○".repeat(5 - m.hazard)}</span></p></div>`;
}
const ORBIT = D.moons.filter(m => m.id !== "slugs"); // the slugs live on SluggyMoon, the centre of the circle
ORBIT.forEach((m, i) => {
  const b = el("button", "planet", `<img src="assets/img/moon-${m.id}.webp" alt="" loading="lazy">`);
  b.setAttribute("aria-label", m.name);
  b.style.cssText = `--a:${i * 360 / ORBIT.length}deg;--c:${m.color}`;
  b.onclick = () => showMoon(m, b);
  $("#orbit").append(b);
  if (!i) showMoon(m, b);
});

const HOME = { id: "sluggymoon", img: "home", name: "SluggyMoon", color: "#ffb45c", quirk: "Wished for company, got company, kept everybody. It hiccups them out on adventures and always pulls them back.",
  home: "the whole crew, since the night of the big landing", landmark: "The Big Plaster, on the last bump", gravity: "Clingy. You can leave, but not for long.", hazard: 5 };
const oldCore = $("#orbit .core");
const core = el("button", "core", `<img src="assets/img/moon-face.png" alt="">`);
core.setAttribute("aria-label", "SluggyMoon");
core.onclick = () => showMoon(HOME, core);
oldCore ? oldCore.replaceWith(core) : $("#orbit").append(core);
core.setAttribute("aria-pressed", "false");

/* wallpapers: small thumbnails, a click opens the preview and download box */
const NAMES = { crew: "The whole crew", murkle: "Murkle on Grumblegoo", nubbi: "Nubbi on Gigglehorn", starla: "Starla on Smoochbuzz", sluggymoon: "SluggyMoon" };
D.moons.forEach(m => NAMES["moon-" + m.id] = m.name);
D.characters.forEach(c => NAMES["m-" + c.id] = c.name);
let device = /iPhone|Android/.test(navigator.userAgent) ? "mobile" : /Mac/.test(navigator.userAgent) ? "mac" : "windows";
function walls() {
  $$(".tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.device === device));
  const box = $("#walls");
  box.classList.toggle("phone", device === "mobile");
  box.innerHTML = "";
  D.wallpapers.filter(w => w.device === device).forEach(w => {
    const [wd, ht] = w.size.split("x"), thumb = `assets/img/wall-${w.theme}-${w.device}.webp`;
    const card = el("button", "wall", `<img src="${thumb}" alt="" loading="lazy" width="${wd}" height="${ht}"><span>${NAMES[w.theme]}</span>`);
    card.id = "wall-" + w.theme;
    card.onclick = () => ask(NAMES[w.theme], thumb, [["Download PNG", `assets/wall/${w.png}`], ...(w.mp4 ? [["Download live MP4", `assets/wall/${w.mp4}`]] : [])], w.mp4 && `assets/wall/${w.mp4}`);
    box.append(card);
  });
}
$$(".tabs button").forEach(b => b.onclick = () => { device = b.dataset.device; walls(); });
walls();

/* 3-tap quiz */
// questions change daily: one for the weekday plus two from the pool, on UK time
const DAYS = [
  ["It is Sunday. Your big plan?", [["Bake a cake taller than me", "nubbi"], ["Alphabetise my naps", "knotty"], ["Tie myself to the sofa", "komy"], ["Outfit change number nine", "starla"], ["Cancel everything. Twice.", "murkle"], ["Wear breakfast", "bibbo"]]],
  ["Today is Monday. You...", [["Bring everyone a huge gift", "nubbi"], ["Explain why Monday is wrong", "knotty"], ["Slap the alarm clock", "komy"], ["Buzz until someone notices", "starla"], ["Sip one drink in total silence", "murkle"], ["Blink at it until Tuesday", "slugs"]]],
  ["Today is Tuesday. It feels like...", [["A second Monday with a hat", "murkle"], ["Secretly Friday. Trust me.", "knotty"], ["A great day to hug a lamp post", "nubbi"], ["A day that owes me money", "komy"], ["My close-up", "starla"], ["Snack o'clock, all day", "bibbo"]]],
  ["It is Wednesday, halfway there. You celebrate by...", [["Throwing a party for a pebble", "nubbi"], ["Measuring exactly half a biscuit", "knotty"], ["Doing half a slap", "komy"], ["Winking at the calendar", "starla"], ["Sighing at medium volume", "murkle"], ["Sliding very slowly to Thursday", "slugs"]]],
  ["Today is Thursday. Your energy is...", [["Puppy with a balloon", "nubbi"], ["Professor who lost the glasses", "knotty"], ["Spring-loaded noodle", "komy"], ["Disco ball with opinions", "starla"], ["Damp cushion", "murkle"], ["Sticky, but hopeful", "bibbo"]]],
  ["It is Friday! You...", [["Gift-wrap the whole weekend", "nubbi"], ["Present a chart about fun", "knotty"], ["High-five someone a bit too hard", "komy"], ["Arrive late, on purpose", "starla"], ["Smile. By accident. Delete it.", "murkle"], ["Scream joyfully at a spoon", "bibbo"]]],
  ["It is Saturday. Where are you?", [["Helping, unhelpfully", "nubbi"], ["Lost, holding the map proudly", "knotty"], ["Winning an argument with a sock", "komy"], ["Being admired, obviously", "starla"], ["Hiding under my own cloud", "murkle"], ["On the ceiling, somehow", "slugs"]]]
];
const QUIZ = [
  ["Today was a bit much. What fixes it?", [["A hug the size of a house", "nubbi"], ["A fact nobody asked for", "knotty"], ["Slapping a pillow. Politely.", "komy"], ["A compliment, then another", "starla"], ["Quiet. A cup. Nobody.", "murkle"], ["A giggle for no reason", "bibbo"]]],
  ["Your brain right now is...", [["Confetti in a box", "nubbi"], ["47 open tabs about moons", "knotty"], ["A knot with a face", "komy"], ["A mirror and a kazoo", "starla"], ["Light drizzle", "murkle"], ["One slug, buffering", "slugs"]]],
  ["Something explodes. You...", [["Ask if it wants a present", "nubbi"], ["Say you predicted it", "knotty"], ["Slap whoever is nearest", "komy"], ["Fix your lashes first", "starla"], ["Sigh for a very long time", "murkle"], ["Clap. You caused it.", "bibbo"]]],
  ["Pick a snack.", [["Soda with too many bubbles", "nubbi"], ["Noodles, correctly", "knotty"], ["Liquorice. A relative.", "komy"], ["Jam, extra sticky", "starla"], ["Tea, no talking", "murkle"], ["Whatever is on the floor", "bibbo"]]],
  ["Your socks today are...", [["Gift-wrapped", "nubbi"], ["On my hands, for science", "knotty"], ["I am basically a sock", "komy"], ["Sparkly, or I am not going", "starla"], ["Eight, none matching", "murkle"], ["Already in my mouth", "bibbo"]]],
  ["A volcano burps at you. You...", [["Say bless you", "nubbi"], ["Lecture it about manners", "knotty"], ["Stare until it apologises", "komy"], ["Burp back, but prettier", "starla"], ["Open an umbrella. Slowly.", "murkle"], ["Burp back, louder", "bibbo"]]],
  ["Your superpower, slightly broken:", [["Tidying, far too aggressively", "nubbi"], ["Being right, once a year", "knotty"], ["Slapping, but only myself", "komy"], ["Invisible when nobody looks", "starla"], ["Sunshine, then deep regret", "murkle"], ["Leaving shiny trails to my secrets", "slugs"]]],
  ["The moon is for sale. Your offer?", [["My best button and a hug", "nubbi"], ["A map. Upside down.", "knotty"], ["One slap, take it or leave it", "komy"], ["A wink. Paid in full.", "starla"], ["Nothing. It is too loud.", "murkle"], ["Three crumbs and a squeak", "slugs"]]],
  ["It is 3am. You are...", [["Wrapping a present for a rock", "nubbi"], ["Proving the ceiling wrong", "knotty"], ["Untangling yourself", "komy"], ["Buzzing in someone's ear", "starla"], ["Awake, furious, holding a cup", "murkle"], ["Watching you sleep. Politely.", "slugs"]]],
  ["How do you say sorry?", [["With a present bigger than the house", "nubbi"], ["Technically, I was not wrong", "knotty"], ["I do not", "komy"], ["By forgiving you instead", "starla"], ["A small rain cloud", "murkle"], ["Drool, then a smile", "bibbo"]]],
  ["Pick a pet.", [["A sneezing flower", "nubbi"], ["A telescope that bites", "knotty"], ["A very short piece of string", "komy"], ["My own reflection, with lashes", "starla"], ["A rock. It never talks.", "murkle"], ["I am the pet", "slugs"]]],
  ["Gravity switches off. First move?", [["Catch everyone's hats", "nubbi"], ["Calculate. Wrongly.", "knotty"], ["Finally, a fair fight", "komy"], ["Pose mid-air", "starla"], ["Float, frowning", "murkle"], ["Swim to the snacks", "bibbo"]]],
  ["Someone is having a hard day. You...", [["Give them your favourite thing", "nubbi"], ["Explain it will pass, with charts", "knotty"], ["Slap the problem, not the person", "komy"], ["Put on a little show", "starla"], ["Sit next to them. Say nothing.", "murkle"], ["Offer a sticky hug", "bibbo"]]],
  ["Choose a life motto.", [["Bigger is kinder", "nubbi"], ["Technically...", "knotty"], ["Never untie, never surrender", "komy"], ["Bzz first, think never", "starla"], ["Do. Not.", "murkle"], ["Slow is still going", "slugs"]]],
  ["The last slice of moon cheese. You...", [["Leave it for someone, loudly", "nubbi"], ["Confiscate it for research", "knotty"], ["Guard it with your whole body", "komy"], ["Take a photo with it", "starla"], ["Eat it without blinking", "murkle"], ["Lick it so it is yours", "bibbo"]]]
];
function today() {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date()).split("-").map(Number);
  const n = Date.UTC(y, m - 1, d) / 864e5;
  return [DAYS[new Date(n * 864e5).getUTCDay()], QUIZ[n * 2 % QUIZ.length], QUIZ[(n * 2 + 1) % QUIZ.length]];
}
let asked = today();
const WALL_FOR = { nubbi: "nubbi", bibbo: "nubbi", murkle: "murkle", starla: "starla", knotty: "crew", komy: "crew", slugs: "murkle" };
let step = 0, score = {};
function quiz() {
  const box = $("#quizbox");
  if (step < asked.length) {
    const [q, opts] = asked[step];
    box.innerHTML = `<h3>${q}</h3><div class="opts grid"></div><p>Question ${step + 1} of 3. New ones every day.</p>`;
    opts.forEach(([text, who]) => {
      const b = el("button", "btn", text);
      // later answers break ties
      b.onclick = () => { score[who] = (score[who] || 0) + 1 + step / 10; step++; quiz(); box.querySelector("button, a")?.focus({ preventScroll: true }); };
      box.querySelector(".opts").append(b);
    });
  } else {
    const id = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    const c = D.characters.find(x => x.id === id), theme = WALL_FOR[id];
    box.innerHTML = `<div class="result"><img src="assets/img/char-${id}.webp" alt=""><div><h3>Today you are ${c.name}.</h3><p>${c.secret}</p><br>
      <div class="opts"><a class="btn solid" href="#wallpapers">Get your wallpaper</a><button class="btn">Try again</button></div></div></div>`;
    box.querySelector(".result a").onclick = () => {
      const want = "wall-" + (device === "mobile" ? "m-" + id : theme);
      $$(".wall").forEach(w => w.classList.toggle("hit", w.id === want));
    };
    box.querySelector("button").onclick = () => { step = 0; score = {}; asked = today(); quiz(); };
  }
}
quiz();

/* keep the floating pill off the hero buttons */
new IntersectionObserver(([e]) => $(".pill").hidden = e.isIntersecting).observe($(".actions"));

/* one "download this?" box for stickers, GIFs and single colouring pages */
const sheet = $("#sheet");
function ask(title, preview, files, movie) {
  sheet.querySelector("video")?.remove();
  sheet.querySelector("img").hidden = false;
  sheet.querySelector("h3").textContent = title;
  Object.assign(sheet.querySelector("img"), { src: preview, alt: title });
  const row = sheet.querySelector(".row");
  row.innerHTML = "";
  files.forEach(([label, href], i) => row.append(Object.assign(el("a", i ? "btn" : "btn solid", label), { href, download: "" })));
  if (movie) {
    const play = el("button", "btn", "Play loop");
    play.dataset.keep = "";
    play.onclick = () => {
      const img = sheet.querySelector("img");
      img.after(Object.assign(document.createElement("video"), { src: movie, muted: true, loop: true, autoplay: true, playsInline: true }));
      img.hidden = true;
      play.remove();
    };
    row.append(play);
  }
  row.append(el("button", "btn", "Not now"));
  sheet.showModal();
}
sheet.onclick = e => { if (e.target === sheet || e.target.closest("button:not([data-keep]), a")) sheet.close(); };
sheet.onclose = () => sheet.querySelector("video")?.remove();

/* stickers + GIFs */
D.stickers.forEach(s => {
  const png = `assets/stickers/${s.id}.png`;
  const item = el("figure", "st", `<a href="${png}"><img src="assets/img/st-${s.id}.webp" alt="Sticker: ${s.word}" loading="lazy" width="200" height="200"></a>`);
  item.firstChild.onclick = e => {
    e.preventDefault();
    ask(`Download "${s.word}"?`, `assets/img/st-${s.id}.webp`, [["Yes, the sticker", png], ...(s.gif ? [["Yes, the wobbly GIF", `assets/stickers/${s.id}.gif`]] : [])]);
  };
  item.dataset.cat = /^slug-(1[1-9]|20)$/.test(s.id) ? "gotcha" : s.id.replace(/-\d+$/, "");
  $("#stickergrid").append(item);
});

/* sticker categories */
const CATS = { slug: "The Slug-a-boo Box", gotcha: "The Gotcha Drawer", nubbi: "Nubbi's Big Feelings", knotty: "Knotty Knows Best (Nope)", komy: "Komy's Slap Desk",
  starla: "Starla's Buzz Kit", murkle: "Murkle's Do Not Disturb", slugs: "The Slug Committee", bibbo: "Bibbo's Baby Riot" };
function showCat(cat) {
  $$("#stickercats button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
  $$("#stickergrid .st").forEach(f => f.hidden = f.dataset.cat !== cat);
}
Object.entries(CATS).forEach(([cat, label]) => {
  const b = el("button", "", label);
  b.dataset.cat = cat;
  b.onclick = () => showCat(cat);
  $("#stickercats").append(b);
});
showCat("slug");

/* colouring book: hover enlarges with a mouse, a click or tap asks before downloading */
const book = $("#book");
$(".colbox").onclick = () => book.showModal();
book.onclick = e => { if (e.target === book || e.target.closest("button")) book.close(); };
D.colouring.forEach(k => {
  const name = k.replace(/-/g, " ");
  const a = el("a", "page", `<img src="assets/img/col-${k}.webp" alt="Colouring page: ${name}" loading="lazy" width="480" height="679">`);
  a.href = `assets/colouring/${k}.png`;
  a.onpointerenter = () => {
    const r = a.getBoundingClientRect(), x = r.x + r.width / 2;
    a.style.transformOrigin = `${x < innerWidth * .3 ? "left" : x > innerWidth * .7 ? "right" : "center"} ${r.y + r.height / 2 > innerHeight / 2 ? "bottom" : "top"}`;
  };
  a.onclick = e => {
    e.preventDefault();
    a.blur();
    ask("Download this page?", `assets/img/col-${k}.webp`, [["Yes, download", a.getAttribute("href")]]);
  };
  $("#pagegrid").append(a);
});

/* characters do something silly when you point at them or tap them */
function bits(n, css, frames, dur) {
  for (let i = 0; i < n; i++) {
    const p = el("i", "fx");
    p.style.cssText = css(i);
    document.body.append(p);
    p.animate(frames(i), { duration: dur, delay: i * 25, easing: "cubic-bezier(.2,.6,.5,1)", fill: "both" }).onfinish = () => p.remove();
  }
}
const at = (x, y, w, h, extra) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}`;
const MOVES = {
  starla: ["bzzzz!", (img, b) => { // flies across the screen like a bug
    const l = 8 - b.left, r = document.documentElement.clientWidth - 8 - b.right;
    return img.animate([0, [l * .5, -50, -14, 1], [l, 10, 8, 1], [l * .4, 34, -6, -1], [0, -44, 10, -1], [r * .6, 16, -10, -1], [r, -30, 6, -1], [r * .4, 26, -8, 1], 0]
      .map(k => ({ transform: k ? `translate(${k[0]}px,${k[1]}px) rotate(${k[2]}deg) scaleX(${k[3]})` : "none" })), { duration: 2600, easing: "ease-in-out" });
  }],
  slugs: ["splat!", (img, b) => { // splashes against your screen
    const w = Math.min(innerWidth * .82, 460), c = img.cloneNode();
    c.removeAttribute("class");
    c.style.cssText = `position:fixed;z-index:45;pointer-events:none;left:${(innerWidth - w) / 2}px;top:${innerHeight * .28}px;width:${w}px`;
    document.body.append(c);
    const dx = b.x + b.width / 2 - innerWidth / 2, dy = b.y + b.height / 2 - innerHeight * .4;
    c.animate([{ transform: `translate(${dx}px,${dy}px) scale(.2)` }, { transform: "scale(1.3,.72)", offset: .2 }, { transform: "scale(.95,1.08)", offset: .3 },
      { transform: "scale(1.06,.96)", offset: .42 }, { transform: "translateY(12px)", offset: .62, opacity: 1 }, { transform: "translateY(45vh) scale(.9,1.35)", opacity: 0 }],
      { duration: 2400, easing: "ease-in" }).onfinish = () => c.remove();
    setTimeout(() => bits(18, i => at(innerWidth / 2, innerHeight * .4, 14 + i % 4 * 9, 14 + i % 4 * 9, `border-radius:50% 50% 45% 55%;background:${["#3fd0c9", "#e0663c", "#ff7ac8"][i % 3]}`),
      i => { const t = i / 18 * 6.28, d = w * (.3 + Math.random() * .3); return [{ transform: "none" }, { transform: `translate(${Math.cos(t) * d}px,${Math.sin(t) * d * .7}px)`, opacity: .9, offset: .25 }, { transform: `translate(${Math.cos(t) * d}px,${Math.sin(t) * d * .7 + 130}px) scaleY(2)`, opacity: 0 }]; }, 1900), 420);
    return img.animate([{ opacity: 0 }, { opacity: 0, offset: .85 }, { opacity: 1 }], 2400);
  }],
  nubbi: ["a present!", (img, b) => { // hops and showers you with gifts
    bits(10, i => at(b.x + b.width / 2, b.y + b.height / 3, 16 + i % 3 * 8, 16 + i % 3 * 8, `border-radius:4px;background:linear-gradient(90deg,#0000 40%,#fff3df 40% 60%,#0000 60%),linear-gradient(#0000 40%,#fff3df 40% 60%,#0000 60%),${["#2fe0c8", "#ff7ac8", "#ffb45c"][i % 3]}`),
      i => [{ transform: "none" }, { transform: `translate(${(i - 4.5) * 24}px,-${80 + i % 4 * 25}px) rotate(${i * 40}deg)`, offset: .45 }, { transform: `translate(${(i - 4.5) * 34}px,90px) rotate(${i * 90}deg)`, opacity: 0 }], 1100);
    return img.animate([{ transform: "none" }, { transform: "scale(1.15,.8)" }, { transform: "translateY(-40px)" }, { transform: "scale(1.1,.9)" }, { transform: "translateY(-18px)" }, { transform: "none" }], 900);
  }],
  knotty: ["I calculated this!", (img, b) => { // big brain moment: sums orbit while he levitates
    const cx = b.x + b.width / 2, cy = b.y + b.height * .28, rad = Math.max(b.width * .75, 46);
    bits(9, () => at(cx - 12, cy - 14, 24, 28, "font:1.5rem var(--disp);font-style:normal;text-align:center;color:#7ef9ff;text-shadow:0 0 10px #2fe0c8"),
      i => { const turn = k => { const t = i / 9 * 6.28 + k * 1.57; return `translate(${Math.cos(t) * rad}px,${Math.sin(t) * rad * .45}px) rotate(${Math.sin(t) * 25}deg)`; };
        return [{ transform: "scale(0)", opacity: 0 }, { transform: turn(1), opacity: 1 }, { transform: turn(2), opacity: 1 }, { transform: turn(3), opacity: 1 }, { transform: turn(4), opacity: 1 }, { transform: turn(5) + " scale(2)", opacity: 0 }]; }, 2100);
    $$(".fx").slice(-9).forEach((p, i) => p.textContent = "?π∑+★%√=!"[i]);
    return img.animate([{ transform: "none", filter: "none" }, { transform: "translateY(-24px) rotate(-7deg)", filter: "drop-shadow(0 0 14px #7ef9ff)" }, { transform: "translateY(-34px) rotate(7deg)", filter: "drop-shadow(0 0 22px #7ef9ff)" },
      { transform: "translateY(-30px) rotate(-5deg) scale(1.08)", filter: "drop-shadow(0 0 16px #7ef9ff)" }, { transform: "translateY(-34px) rotate(360deg) scale(1.15)", filter: "drop-shadow(0 0 26px #ffe27a)" }, { transform: "rotate(360deg)", filter: "none" }], { duration: 2300, easing: "ease-in-out" });
  }],
  komy: ["SLAP!", (img, b) => { // winds up and whips
    setTimeout(() => bits(8, () => at(b.right - 10, b.y + b.height * .35, 22, 6, "border-radius:6px;background:#ffe27a"),
      i => [{ transform: `rotate(${i * 45}deg) translateX(8px)` }, { transform: `rotate(${i * 45}deg) translateX(70px)`, opacity: 0 }], 450), 420);
    img.style.transformOrigin = "50% 90%";
    return img.animate([{ transform: "none" }, { transform: "rotate(-32deg) skewX(12deg)", offset: .4 }, { transform: "rotate(38deg) skewX(-22deg) scale(1.18,.92)", offset: .52 }, { transform: "rotate(-10deg)", offset: .72 }, { transform: "rotate(5deg)", offset: .86 }, { transform: "none" }], 1100);
  }],
  murkle: ["do. not.", (img, b) => { // personal rain storm
    bits(26, i => at(b.x + (i * 37 % 100) / 100 * b.width, b.y - 24, 4, 16, "border-radius:4px;background:#8fd8ff"),
      () => [{ transform: "none", opacity: 1 }, { transform: `translateY(${b.height + 30}px)`, opacity: 0 }], 700);
    return img.animate([0, -7, 7, -7, 7, -5, 5, 0].map((x, i) => ({ transform: `translateX(${x}px) scale(${i % 7 ? 1.08 : 1})`, filter: i % 7 ? "brightness(.7) saturate(1.6)" : "none" })), 1400);
  }],
  bibbo: ["ba-goo!", (img, b) => { // accidental laser rattle
    bits(4, i => at(b.x + b.width * .7, b.y + b.height * .55, Math.min(220, innerWidth * .4), 6, `transform-origin:0 50%;border-radius:6px;background:#7ef9ff;box-shadow:0 0 14px #7ef9ff,0 0 4px #fff`),
      i => { const t = [-150, -40, -110, -15][i]; return [{ transform: `rotate(${t}deg) scaleX(0)` }, { transform: `rotate(${t}deg) scaleX(1)`, offset: .4 }, { transform: `rotate(${t + 25}deg) translateX(60px) scaleX(.3)`, opacity: 0 }]; }, 700);
    return img.animate([0, -9, 9, -7, 7, -4, 0].map(r => ({ transform: `rotate(${r}deg) scale(${r ? 1.08 : 1})` })), 1000);
  }]
};
const busy = new WeakSet();
function act(e) {
  const img = e.target.closest?.('img[src*="char-"]');
  if (!img || calm || busy.has(img) || img.closest(".peek, .next, .card, #story, #contact, #sheet, #menu")) return;
  const move = MOVES[img.getAttribute("src").match(/char-([a-z]+)/)[1]];
  if (!move) return;
  busy.add(img);
  const [word, run] = move, b = img.getBoundingClientRect();
  const tag = el("b", "yip", word);
  tag.style.cssText = `left:${Math.min(Math.max(b.x + b.width / 2, 70), innerWidth - 70)}px;top:${Math.max(b.y, 70)}px`;
  (img.closest("dialog") || document.body).append(tag);
  tag.animate([{ opacity: 0, translate: "-50% 0" }, { opacity: 1, translate: "-50% -22px", offset: .3 }, { opacity: 1, translate: "-50% -30px", offset: .7 }, { opacity: 0, translate: "-50% -48px" }], 1300).onfinish = () => tag.remove();
  img.style.zIndex = 40;
  run(img, b).onfinish = () => { busy.delete(img); img.style.zIndex = img.style.transformOrigin = ""; };
}
document.addEventListener("pointerover", e => { if (e.pointerType === "mouse") act(e); });
document.addEventListener("click", e => { if (!matchMedia("(hover: hover)").matches) act(e); });

/* moon menu */
const menu = $("#menu");
$("#menubtn").onclick = () => menu.showModal();
$("#menuclose").onclick = () => menu.close();
menu.onclick = e => { if (e.target === menu || e.target.closest("a")) menu.close(); };

const nextCard = el("article", "next", `<img src="assets/img/char-bibbo.webp" alt="" loading="lazy"><h3>Coming soon</h3>
  <p>A brand new first episode is on its way. Slug-a-boo!</p><a class="btn solid" href="${D.youtube}" target="_blank" rel="noopener noreferrer">Subscribe so you don't miss it</a>`);
$("#eps").append(nextCard);

/* phones: a cocky way back to the top */
{
  const up = $("#up"), lines = ["↑ Top, obviously", "↑ Lift me, I'm famous", "↑ Scrolling is for peasants", "↑ Take me back, genius", "↑ Again? Fine."];
  let n = 0;
  addEventListener("scroll", () => up.hidden = scrollY < 900, { passive: true });
  up.onclick = () => { scrollTo(0, 0); up.textContent = lines[++n % lines.length]; };
}

// ---- enquiry form ----
const FORM_URL = "https://formspree.io/f/xwlbyybb"; // SluggyMoon's own Formspree form. Empty: the visitor's email app opens instead.
const REPLY_URL = "https://script.google.com/macros/s/AKfycbynXBWnJDCnnukVoZLirQozhFG_-AldNV9hQIfxams1W4bD8uPV46XiShgW68yKjesLQw/exec"; // Apps Script /exec link for the "we have your enquiry" email
const enquiry = $("#enquiry");
if (enquiry) {
  const note = enquiry.querySelector(".status"), button = enquiry.querySelector("button");
  enquiry.elements.type.onchange = e => $("#pal").src = `assets/img/char-${e.target.selectedOptions[0].dataset.pal}.webp`;
  enquiry.onsubmit = async e => {
    e.preventDefault();
    const d = new FormData(enquiry);
    if (d.get("_gotcha")) return;
    if (!FORM_URL) {
      location.href = `mailto:ropdidesignsproductions@gmail.com?subject=${encodeURIComponent("SluggyMoon: " + d.get("type"))}&body=${encodeURIComponent(d.get("message") + "\n\n" + d.get("name"))}`;
      return note.textContent = "Your email app should open. Press send there.";
    }
    button.disabled = true;
    note.textContent = "Flying...";
    try {
      const r = await fetch(FORM_URL, { method: "POST", body: d, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(r.status);
      // only after delivery; a failed confirmation must not look like a lost enquiry
      if (REPLY_URL) fetch(REPLY_URL, { method: "POST", mode: "no-cors", keepalive: true,
        body: new URLSearchParams(["name", "email", "type", "_gotcha"].map(k => [k, d.get(k)])) }).catch(() => {});
      enquiry.reset();
      $("#pal").src = "assets/img/char-bibbo.webp";
      note.textContent = "Slug-a-boo! It landed. We reply within 48 hours.";
    } catch {
      note.textContent = "It bounced off the moon. Try again in a minute.";
    }
    button.disabled = false;
  };
}
