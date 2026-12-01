// Turns the built home page into a 1200x630 share card: hero text on the left,
// the hand-drawn city map (the same SVG the page shows without WebGL) on the right.
(() => {
  const map = document.querySelector('#city svg.citymap');
  if (!map) return 'no map';
  const css = document.createElement('style');
  css.textContent = `
    #og{position:fixed;inset:0;width:1200px;height:630px;z-index:2147483000;overflow:hidden;font-family:'Space Grotesk',system-ui,sans-serif;color:#FFF3DC;
      background:radial-gradient(rgba(255,243,220,.08) 1.2px,transparent 1.4px) 0 0/12px 12px,linear-gradient(180deg,#2B0F4C 0%,#5B2A86 35%,#FF3D81 72%,#FF7A1A 100%)}
    #og .t{position:absolute;left:52px;top:62px;width:500px}
    #og .logo{display:inline-block;background:#FFC93C;color:#170B26;border:3px solid #170B26;box-shadow:5px 5px 0 #170B26;border-radius:14px;padding:8px 16px;font:20px Bungee,sans-serif;transform:rotate(-3deg)}
    #og h1{font:70px/.95 Bungee,sans-serif;margin:26px 0 18px;color:#FFF3DC;text-shadow:4px 4px 0 #FF3D81,8px 8px 0 #170B26}
    #og p{font-size:21px;font-weight:500;line-height:1.35;margin:0 0 24px;text-shadow:2px 2px 0 #170B26}
    #og .c{display:flex;gap:10px;flex-wrap:wrap}
    #og .c span{background:#FFF3DC;color:#170B26;border:3px solid #170B26;border-radius:999px;padding:5px 14px;font-weight:700;font-size:16px;box-shadow:3px 3px 0 #170B26}
    #og .c span:nth-child(2){background:#00C9A7;transform:rotate(2deg)} #og .c span:nth-child(3){background:#3FA9F5;transform:rotate(-2deg)}
    #og .f{position:absolute;right:44px;top:92px;width:590px;height:414px;border:4px solid #170B26;border-radius:22px;box-shadow:10px 10px 0 #170B26;transform:rotate(1.5deg);overflow:hidden;
      background:linear-gradient(180deg,#FF7A1A 0%,#FF3D81 55%,#5B2A86 100%)}
    #og .f svg{position:absolute;left:-4%;top:-6%;width:108%;height:112%}
    #og .u{position:absolute;left:56px;bottom:34px;font:18px Bungee,sans-serif;color:#FFC93C;text-shadow:2px 2px 0 #170B26}
    .passport,#selftest,.toast{display:none!important}`;
  document.head.appendChild(css);
  const og = document.createElement('div');
  og.id = 'og';
  og.innerHTML = `<div class="t"><span class="logo">SHYAM KOTNANA</span><h1>BUILDER OF USEFUL THINGS</h1>
    <p>Tech for market research, websites and AI videos for local businesses, and free tools for everyone.</p>
    <div class="c"><span>Market research tech</span><span>Local SEO</span><span>7 free tools</span></div></div>
    <div class="f"></div><div class="u">SHYAMKOTNANA.COM</div>`;
  og.querySelector('.f').appendChild(map.cloneNode(true));
  document.body.appendChild(og);
  return 'ok';
})()
