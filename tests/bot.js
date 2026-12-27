/* Runs in the page: one move, right with the chance window.SKILL (1 = always). Returns what it did, or null when there was nothing to do. */
window.SKILL=1;
window.bot=()=>{const G=T.G,q=s=>document.querySelector(s);if(q('#sheet.on')){T.closeAll();return 'close'}
 if(q('#scene.on')){const nx=q('#body [data-next]');if(T.art){T.art.res(T.ans);return 'art'}
  if(T.typing){T.typing(Math.random()>SKILL?(Math.random()<.5?null:'xyz abc'):T.ans);return 'write'}
  const R=T.rows;if(!R)return null;if(!R.length){if(nx){nx.click();return 'next'}return null}
  const v=R.map(r=>r[1]),A=T.ans;let i=v.indexOf(A);if(i<0&&nx){nx.click();return 'next'}if(i<0){window.LOST=(window.LOST||0)+1;window.lostAt=q('#body').innerText.slice(0,300);i=0}
  if(Math.random()>SKILL)i=Math.random()*v.length|0;q(`#body [data-i="${i}"]`).click();return 'pick'}
 if(T.paused||!G.req)return null;const r=G.req;if(G.stage=='baby'){T.touch(T.things().find(o=>o.w==r.w));return 'do '+r.kind}T.enter(r.at);return 'go '+r.at};
