// How the web pages look: the colours, signs and tickets of the game. One style and one small script for all pages.
import { SIGNS } from "./signs.ts";

const picture = (w: number, h: number, body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`;
/** One wave of the water line, repeated sideways or downwards. The line goes on beyond both edges, so that no joint can be seen. */
const wave = (isUpright: boolean) => {
  const line = isUpright ? "M12-28Q24-14 12 0Q0 14 12 28T12 56Q0 70 12 84" : "M-28 12Q-14 24 0 12Q14 0 28 12T56 12Q70 0 84 12", rest = isUpright ? "H40V-28Z" : "V40H-28Z";
  const paths = `<path d='${line}${rest}' fill='#2F86D6'/><path d='${line}' transform='translate(${isUpright ? "6 0" : "0 6"})' fill='none' stroke='#FFFDF6' stroke-width='2.5' opacity='.75'/><path d='${line}' fill='none' stroke='#211A2C' stroke-width='3.5'/>`;
  return isUpright ? picture(24, 56, paths) : picture(56, 24, paths);
};
/** Small strokes of light on the water. */
const ripples = picture(260, 190, `<g fill='none' stroke='#FFFDF6' stroke-width='3' stroke-linecap='round' opacity='.13'><path d='M22 34q9-8 18 0t18 0t18 0'/><path d='M150 70q8-7 16 0t16 0'/><path d='M62 122q8-7 16 0t16 0t16 0'/><path d='M190 158q9-8 18 0t18 0'/><path d='M8 172q7-6 14 0t14 0'/></g>`);
/** The contour of letters, `w` in units of their size. Letters that stand free have ink around them, those on a painted board its own dark shade, as in the game. */
const outline = (w: number, colour = "var(--ink)") => {
  const at = Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)].map((v) => `${(v * w).toFixed(3)}em`).join(" ") + " 0 " + colour);
  return [...at, `0 ${(w * 1.9).toFixed(3)}em 0 ${colour}`].join(",");
};

export const STYLE = `
@font-face{font-family:Latin;src:url(/p/latin.woff2) format("woff2");font-display:swap}
@font-face{font-family:Signs;src:url(${SIGNS}) format("woff2");font-display:swap}
:root{color-scheme:light dark;--ink:#211A2C;--navy:#17355E;--cream:#FFF3D6;--leaf:#3E9A3A;--paper:#FFF3D6;--text:#211A2C;--line:#211A2C;--link:#1C5C9E;--top:#2F86D6;--deep:#1C5C9E;--w:min(92vw,max(430px,60vw))}
@media(prefers-color-scheme:dark){:root{--paper:#1B2A45;--text:#FFF3D6;--line:#4C6D9B;--link:#9CD0F5;--deep:#0F2340}.scene,.ticket,.sign{filter:brightness(.9)}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{font:16px/1.5 system-ui,"PingFang SC","Noto Sans CJK SC",sans-serif;-webkit-text-size-adjust:100%;background:var(--deep)}
body{margin:0;min-height:100vh;min-height:100svh;color:var(--text);overflow-x:hidden;overflow-x:clip;display:flex;flex-direction:column}
h1,.sign,.code,.label,.copy,.guide b{font-family:Latin,Signs,system-ui,"PingFang SC",sans-serif;font-weight:400}
.scene{display:block;width:100%;height:auto;aspect-ratio:1200/630;max-height:max(30vh,calc(100vh - 42rem));object-fit:cover;object-position:50% 12%;background:#E9B8A0}
.sea{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:.9rem;margin-top:-10px;padding:.7rem max(1rem,env(safe-area-inset-right)) calc(1rem + env(safe-area-inset-bottom)) max(1rem,env(safe-area-inset-left));background:${ripples},linear-gradient(var(--top),var(--deep) 26rem)}
.sea::before{content:"";position:absolute;left:0;right:0;top:-12px;height:24px;background:${wave(false)}}
.sea>*{position:relative}
h1{margin:.5rem 0 0;font-size:min(8.1vw,3rem);line-height:1.15;text-align:center;color:var(--cream);text-wrap:balance;text-shadow:${outline(0.08)}}
h1:lang(zh){font-size:min(10.8vw,3.9rem)}
.what{max-width:min(90vw,25rem);margin:-.2rem 0 0;font:400 17px/1.4 Latin,Signs,system-ui,"PingFang SC",sans-serif;text-align:center;text-wrap:balance;color:var(--cream);text-shadow:${outline(0.09)}}
.what:lang(zh){font-size:19px}
.ticket{--t:var(--w);width:var(--t);aspect-ratio:865/448;background:url(/p/ferry_ticket.png) 50%/100% 100%;transform:rotate(-1.5deg)}
.ticket>*{position:absolute;left:3%;width:73%;margin:0;text-align:center;line-height:1}
.label{top:15.5%;font-size:calc(var(--t)*.058);color:var(--navy)}
.label:lang(zh){font-size:calc(var(--t)*.072)}
.code{top:33%;font-size:calc(var(--t)*.168);color:var(--navy);white-space:nowrap;-webkit-user-select:all;user-select:all}
.copy{top:67%;left:39.5%;transform:translateX(-50%);width:auto;min-height:44px;padding:0 1.1rem 0 .8rem;display:flex;align-items:center;gap:.45rem;font-size:1.15rem;color:var(--navy);background:var(--cream);border:3px solid var(--ink);border-radius:12px;box-shadow:0 4px 0 var(--ink);cursor:pointer;white-space:nowrap}
.copy:lang(zh){font-size:1.4rem}
.copy[hidden]{display:none}
.copy::before{content:"";width:1.5rem;height:1.5rem;background:url(/p/icon_copy.png) 50%/contain no-repeat}
.copy:active{transform:translate(-50%,4px);box-shadow:none}
.copy.done{color:var(--cream);background:var(--leaf)}
.copy.done::before{background:none;width:.7rem;height:1.15rem;margin:-.3rem .35rem 0 .35rem;border:solid currentColor;border-width:0 .28rem .28rem 0;transform:rotate(42deg)}
.signs{display:flex;flex-direction:column;align-items:center;gap:.6rem;width:100%}
.sign{--h:76px;position:relative;z-index:0;display:flex;align-items:center;justify-content:center;width:min(86vw,340px);height:var(--h);padding:0 1.6rem calc(var(--h)*.17);font-size:1.8rem;line-height:1;color:var(--cream);text-decoration:none;white-space:nowrap;text-shadow:${outline(0.06, "#7E1B2B")}}
.sign::before{content:"";position:absolute;inset:0;z-index:-1;border:0 solid transparent;border-width:0 calc(var(--h)*.396);border-image:url(/p/sign_coral.png) 0 120 fill/0 calc(var(--h)*.396) stretch}
.sign.blue::before{border-image-source:url(/p/sign_sea.png)}
.sign:active{padding-top:calc(var(--h)*.17);padding-bottom:0}
.sign:active::before{top:calc(var(--h)*.165);border-image-source:url(/p/sign_coral_down.png)}
.sign.blue:active::before{border-image-source:url(/p/sign_sea_down.png)}
.sign.blue{--h:64px;font-size:1.45rem;text-shadow:${outline(0.06, "#0F3468")}}
.sign:lang(zh){font-size:2.25rem}
.sign.blue:lang(zh){font-size:1.8rem}
.sign:focus-visible,.copy:focus-visible,a:focus-visible{outline:3px solid #FFC93C;outline-offset:3px;border-radius:10px}
.strip{max-width:min(92vw,430px);padding:.55rem .95rem;font-size:.95rem;text-align:center;text-wrap:balance;color:var(--text);background:var(--paper);border:2.5px solid var(--line);border-radius:8px}
.strip p{margin:0}
.strip p+p{margin-top:.3rem}
.strip span,.guide span,.what span{display:inline-block}
.strip[hidden]{display:none}
.strip.look{animation:look .5s 3}
.guide{display:flex;align-items:center;gap:.8rem;margin:0;padding:calc(.6rem + env(safe-area-inset-top)) max(.7rem,env(safe-area-inset-right)) .7rem max(1rem,env(safe-area-inset-left));color:var(--ink);background:#FFC93C;border-bottom:3.5px solid var(--ink)}
.guide b{flex:1;font-size:1.2rem;line-height:1.35;text-wrap:balance}
.guide b:lang(zh){font-size:1.45rem}
.guide svg{flex:none;width:52px;height:52px}
footer{margin-top:auto;padding-top:.4rem;display:flex;flex-wrap:wrap;justify-content:center;gap:0 1.4rem;font-size:.9rem}
footer a{padding:.65rem .2rem;color:var(--cream)}
article{width:min(100%,42rem);padding:1.1rem 1.25rem 1.4rem;background:var(--paper);border:3px solid var(--line);border-radius:12px}
article h2{margin:1.25rem 0 .25rem;font-size:1.06rem}
article p{margin:.35rem 0}
article a{color:var(--link);overflow-wrap:anywhere}
.mac .guide,.mac .signs{display:none}
.off{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);font-size:16px}
@media(orientation:portrait),(max-width:559px){.here .ticket{--t:calc(var(--w)*.72)}.here .label{top:14%}.here .code{top:28%}.here .copy{top:63%}}
/* Sentences grow with the text size that is set on the phone; the signs are big anyway. */
@supports(font:-apple-system-body){@media(pointer:coarse){article{font:-apple-system-body;line-height:1.5}.strip,footer{font:-apple-system-subheadline;line-height:1.45}}}
@media(prefers-reduced-motion:no-preference){.sea::before{animation:drift 7s linear infinite}.ticket{animation:land .5s cubic-bezier(.3,1.5,.5,1)}.guide svg{animation:point 1.1s ease-in-out infinite alternate}}
@keyframes drift{to{background-position:56px 0}}
@keyframes land{from{transform:rotate(-7deg) translateY(-22px) scale(.94)}}
@keyframes point{to{transform:translate(4px,-6px)}}
@keyframes look{50%{background:#FFC93C;color:#211A2C}}
@media(orientation:landscape) and (min-width:560px){
:root{--w:max(15rem,min(39vw,560px,calc((100vh - 15.4rem)*1.93)))}
body{display:grid;grid-template:auto 1fr/50% 50%}
.guide{grid-column:1/3}
.scene{position:sticky;top:0;height:100vh;height:100svh;max-height:none;aspect-ratio:auto;object-position:50% 50%}
.sea{margin:0;justify-content:center;gap:min(1.1rem,2vh);padding-top:.4rem;padding-bottom:calc(.3rem + env(safe-area-inset-bottom));padding-left:1.6rem;background:${ripples},linear-gradient(90deg,var(--top),var(--deep) 45%)}
.sea::before{left:-12px;right:auto;top:0;bottom:0;width:24px;height:auto;background:${wave(true)}}
h1{margin-top:.2rem;font-size:min(3.6vw,2.9rem)}
h1:lang(zh){font-size:min(4.8vw,3.8rem)}
.what{max-width:100%;font-size:clamp(13px,1.95vw,20px)}
.what:lang(zh){font-size:clamp(15px,2.25vw,23px)}
.here{--w:max(14rem,min(36vw,520px,calc((100vh - 17.6rem)*1.93)))}
.signs{flex-direction:row;justify-content:center;width:var(--w)}
.here .signs{width:min(100%,38rem)}
.sign,.sign.blue{--h:clamp(52px,14.5vh,84px);flex:1 1 0;width:auto;max-width:20rem;padding-left:1.35rem;padding-right:1.45rem;font-size:clamp(1.05rem,2.1vw,1.9rem)}
.sign:lang(zh),.sign.blue:lang(zh){font-size:clamp(1.5rem,2.9vw,2.5rem)}
.here .sign,.here .sign.blue{flex:1 1 auto;padding-left:.9rem;padding-right:.9rem;font-size:clamp(.85rem,2.05vw,1.9rem)}
.here .sign:lang(zh),.here .sign.blue:lang(zh){font-size:clamp(1.1rem,2.6vw,2.4rem)}
.strip{max-width:max(var(--w),min(43vw,24rem));font-size:clamp(.82rem,1.35vw,1.05rem);line-height:1.4;padding:.35rem .8rem}
.strip p+p{margin-top:.15rem}
footer{margin-top:0;padding-top:0}
footer a{padding:.4rem .2rem}
.long{display:flex}
.long .scene{position:static;height:auto;aspect-ratio:1200/238;object-position:50% 0}
.long .sea{padding:1rem max(1rem,env(safe-area-inset-right)) calc(1rem + env(safe-area-inset-bottom)) max(1rem,env(safe-area-inset-left));justify-content:flex-start;background:${ripples},linear-gradient(var(--top),var(--deep) 26rem)}
.long .sea::before{left:0;right:0;top:-12px;bottom:auto;width:auto;height:24px;background:${wave(false)}}
}
@supports(font:-apple-system-body){@media(orientation:landscape) and (max-height:500px) and (pointer:coarse){.strip,footer{font:-apple-system-footnote;line-height:1.4}}}
@media(orientation:landscape) and (min-width:560px) and (prefers-reduced-motion:no-preference){body:not(.long) .sea::before{animation-name:fall}}
@keyframes fall{to{background-position:0 56px}}
`.trim();

/** Without it everything but the help can still be read and tapped. It copies the digits, tells a Mac from an iPad (both give the same name)
 *  says what comes after the shop, and shows where to look when nothing has opened a moment after the tap. */
export const SCRIPT = `
document.addEventListener("touchstart",()=>{},{passive:true});
const byId=(i)=>document.getElementById(i),copy=byId("copy"),get=byId("get"),open=byId("open"),hint=byId("hint"),help=hint&&hint.innerHTML;
const tell=(html)=>{hint.innerHTML=html;hint.hidden=false;hint.classList.remove("look");void hint.offsetWidth;hint.classList.add("look");hint.scrollIntoView({block:"nearest",behavior:"smooth"})};
const byHand=(t)=>{const a=document.createElement("textarea");a.value=t;a.readOnly=true;a.className="off";document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch{}a.remove();return ok};
if(copy){const word=copy.firstElementChild,before=word.textContent;let t;copy.hidden=false;
copy.addEventListener("click",async()=>{let ok=true;try{await navigator.clipboard.writeText(copy.value)}catch{ok=byHand(copy.value)}
if(!ok){getSelection().selectAllChildren(byId("code"));return}
word.textContent=copy.dataset.done;copy.classList.add("done");clearTimeout(t);t=setTimeout(()=>{word.textContent=before;copy.classList.remove("done")},2200)})}
if(/Macintosh/.test(navigator.userAgent)&&!navigator.maxTouchPoints){document.body.classList.add("mac");if(hint&&hint.dataset.mac){hint.textContent=hint.dataset.mac;hint.hidden=false}}
if(open&&hint)open.addEventListener("click",()=>setTimeout(()=>{if(!document.hidden)tell(help)},1500));
if(get&&hint&&hint.dataset.got)get.addEventListener("click",()=>setTimeout(()=>tell("<p>"+hint.dataset.got+"</p>"),300));
`.trim();
