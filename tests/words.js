/* Runs in the page: words on the screen that are cut in two or run out of their box. Words of 30 letters and more, and those with soft hyphens at their seams, may take several lines. */
window.torn=()=>{const bad=[];for(const id of ['body','sheet','pop','task']){const root=document.getElementById(id);if(!root.offsetWidth)continue;
 const R=root.getBoundingClientRect(),tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=tw.nextNode()){const p=n.parentElement;if(!p.offsetWidth&&!p.getClientRects().length||p.closest('.life,.tabs,svg'))continue;
  for(const m of n.data.matchAll(/[\p{L}\p{N}]+/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const q=[...r.getClientRects()].filter(x=>x.width>0);if(!q.length)continue;
   const box=p.closest('.tile,.row,.say,.cr,.set,.btn,.bub,.board,.slip,.led')?.getBoundingClientRect()||R;
   if(q.some(x=>Math.abs(x.top-q[0].top)>4)){if(m[0].length<30&&n.data[m.index-1]!='\u00ad'&&n.data[m.index+m[0].length]!='\u00ad')bad.push('split: '+m[0])}else if(q.some(x=>x.right>Math.min(box.right,R.right)+1||x.left<Math.max(box.left,R.left)-1))bad.push('out of its box: '+m[0]+' ('+(p.closest('[class]')?.className||'')+')')}}}return bad};
