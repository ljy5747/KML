function listedLineCards(mine){
  const search=ui.lineSearch.toLowerCase();
  const lines=db.lines.filter(line=>(!mine||mineLine(line))&&
    [line.name,line.generation,line.year,line.note,line.method].some(value=>String(value??'').toLowerCase().includes(search)));
  lines.sort((a,b)=>compareNumberedText(a.name,b.name));
  return lines.map(lineCard).join('')||
    '<div class="panel section-pad">'+(search?'검색 결과가 없습니다.':'등록된 라인이 없습니다.')+'</div>';
}
function linesPage(){const mine=route().page!=='archive';return `${pageHead('BREEDING LINES',mine?'내 라인 관리':'전체 라인 목록',mine?'내가 생성한 교배 라인을 관리합니다.':'브리더들의 교배 라인을 검색하고 조회합니다.',mine?button('라인 생성','new-line','btn-dark','plus')+button('Excel 가져오기','excel-import','btn-light','upload').replace('data-action="excel-import"','data-action="excel-import" data-kind="larvae"')+button('BeetleLog 가져오기','beetle-import','btn-light','download').replace('data-action="beetle-import"','data-action="beetle-import" data-type="lines"'):'')}<div class="data-tools"><label class="searchbox">${icon('search')}<input id="line-search" value="${attr(ui.lineSearch)}" placeholder="라인명 · 시즌 · 메모 검색" /></label></div><div class="line-cards" id="line-cards">${listedLineCards(mine)}</div>`;}
  function lineCard(l){const f=adult(l.father),m=adult(l.mother);return `<article role="button" tabindex="0" class="line-card" data-nav="line/${attr(l.id)}"><div class="line-card-top"><span class="tag gold">${esc(l.year||'연도 미등록')}</span><span class="tag">${breederLink(l.createdBy)}</span></div><strong>${esc(l.name)}${l.isWild?' <span class="tag gold">Wild</span>':''}</strong><p>${esc(l.generation||'누대수 미입력')} · 유충 ${db.larvae.filter(v=>v.lineId===l.id).length}마리${l.note?' · '+esc(l.note):''}</p><div class="pair"><span><em>♂ ${esc(f?.code||(l.isWild?'Wild':'미등록'))}</em><br>${fmtSize(f?.size)}</span><span><em>♀ ${esc(m?.code||'미등록')}</em><br>${fmtSize(m?.size)}</span></div></article>`;}
  function linePedigreeNode(a,expected,withPhoto=false,wild=false){
    const gender=a?.sex||expected,symbol=gender==='F'?'♀':'♂',name=a?.code||(wild?'Wild':'미등록'),lineage=a?[a.lineage||'—',a.generation].filter(Boolean).join(' · '):'';
    const photo=withPhoto?`<${a?'button type="button"':'div'} class="line-pedigree-photo" ${a?`data-nav="adult/${attr(a.id)}" aria-label="${attr(name)} 상세 보기"`:''}><img src="${attr(a?specimenPhotoUrl(a):defaultAdultPhoto(expected))}" alt="${attr(name)} ${gender==='F'?'암컷':'수컷'} ${a?'사진':'기본 이미지'}" loading="lazy" /></${a?'button':'div'}>`:'';
    return `<div class="line-pedigree-node ${withPhoto?'line-pedigree-stock':''}"><div class="line-pedigree-size"><span class="line-pedigree-sex ${gender==='F'?'female':'male'}" role="img" aria-label="${gender==='F'?'암컷':'수컷'}">${symbol}</span><strong>${a?fmtSize(a.size):esc(name)}</strong></div>${photo}${a?`<div class="line-pedigree-identity"><span class="line-pedigree-lineage">${esc(lineage)}</span><button type="button" class="plain-link line-pedigree-code" data-nav="adult/${attr(a.id)}">${deathName(a.code,a.status)}</button></div>${adultBreederLink(a,'line-pedigree-breeder')}`:''}</div>`;
  }
  function linePairPedigree(l){
    const rows=[];
    for(const [root,expected,wild]of [[adult(l.father),'M',l.isWild],[adult(l.mother),'F',false]]){
      const parents=[adult(root?.father),adult(root?.mother)];
      for(let i=0;i<4;i++){
        const parent=parents[Math.floor(i/2)],grandparent=adult(i%2===0?parent?.father:parent?.mother);
        rows.push(`<tr class="line-pedigree-branch-${expected==='M'?'male':'female'}">${i===0?`<td rowspan="4" class="line-pedigree-root">${linePedigreeNode(root,expected,true,wild)}</td>`:''}${i%2===0?`<td rowspan="2">${linePedigreeNode(parent,i===0?'M':'F')}</td>`:''}<td>${linePedigreeNode(grandparent,i%2===0?'M':'F')}</td></tr>`);
      }
    }
    return `<div class="line-pedigree-scroll" role="region" tabindex="0" aria-label="종충과 부모, 조부모 계통표"><table class="line-pedigree-table" aria-label="수컷·암컷 종충의 조부모까지 계통"><colgroup><col style="width:34%"><col style="width:33%"><col style="width:33%"></colgroup><tbody>${rows.join('')}</tbody></table></div>`;
  }
  function lineDetail(id){const l=byId(db.lines,id);if(!l)return pageHead('NOT FOUND','라인을 찾을 수 없습니다.','');const list=db.larvae.filter(v=>v.lineId===id).sort((a,b)=>compareNumberedText(a.number,b.number));const bottles=Array.from({length:Math.max(3,...list.map(v=>v.records.length))},(_,i)=>i);return `<div class="line-detail-toolbar"><button class="backlink" data-nav="${mineLine(l)?'lines':'archive'}">${icon('back')} ${mineLine(l)?'내 라인':'전체 라인'} 목록으로</button>${mineLine(l)||isAdmin()?`<button class="btn btn-light" data-action="edit-line" data-id="${attr(l.id)}">${icon('edit')} 라인 수정</button>`:''}</div><div class="line-detail-title"><h1>${esc(l.name)}</h1></div><section class="panel line-pair-panel"><div class="line-detail-head"><div><span class="eyebrow">BREEDING PAIR</span>${l.note?`<p>${esc(l.note)}</p>`:''}</div><div class="line-pair-meta"><span class="tag gold">${l.isWild?'Wild · ':''}${esc(l.year||'연도 미등록')} · ${esc(l.generation||'누대수 미입력')}</span><span class="tag">유충 ${list.length}마리</span></div></div><div class="section-pad line-pair-body">${linePairPedigree(l)}</div></section><section class="panel line-larvae" id="line-larvae"><div class="panel-head"><div class="panel-title" id="line-larvae-title">라인 유충 리스트</div></div><div class="line-larvae-scrollbar" hidden><input type="range" min="0" max="0" step="any" value="0" aria-label="유충 표 가로 이동" aria-controls="line-larvae-table"></div><div class="datatable-wrap" id="line-larvae-table" role="region" aria-labelledby="line-larvae-title"><table class="datatable"><thead><tr><th scope="col" class="larva-number">번호</th><th>성별</th><th>상태</th>${bottles.map(i=>`<th>${i+1}병</th>`).join('')}<th>우화일</th><th>체장</th>${canEditLarvaLine(l)?'<th>수정</th>':''}</tr></thead><tbody>${list.length?list.map(v=>`<tr class="${isDead(v.sourceData?.status)?'dead-record':''}"><td class="larva-number"><button type="button" class="plain-link id-link" data-nav="larva/${attr(v.id)}">${esc(v.number)}</button></td><td>${sex(v.sex)}</td><td class="state-cell">${status(v.sourceData?.status||'—',true)}</td>${bottles.map(i=>`<td class="bottle-cell">${v.records[i]?`<span>${esc(v.records[i][0]||'—')}</span><br><span>${esc(v.records[i][1]||'—')}</span><br><span>${v.records[i][2]!==''&&v.records[i][2]!=null?esc(v.records[i][2])+' cc':'—'}</span><br><span>${v.records[i][3]!==''&&v.records[i][3]!=null?esc(v.records[i][3])+' g':'—'}</span>`:'—'}</td>`).join('')}<td>${esc(v.emerged||'—')}</td><td>${fmtSize(v.size)}</td>${canEditLarvaLine(l)?`<td><button class="btn btn-light btn-sm" data-action="edit-larva" data-id="${attr(v.id)}">${icon('edit')} 기록 수정</button></td>`:''}</tr>`).join(''):'<tr><td colspan="${bottles.length+5+(canEditLarvaLine(l)?1:0)}" class="empty-table">등록된 유충이 없습니다.</td></tr>'}</tbody></table></div></section>`;}
  let lineLarvaeResize;
  function mountLineLarvaeScroll(){
    lineLarvaeResize?.disconnect();
    const panel=document.getElementById('line-larvae');
    if(!panel)return;
    const viewport=panel.querySelector('.datatable-wrap');
    const scrollbar=panel.querySelector('.line-larvae-scrollbar');
    const slider=scrollbar.querySelector('input');
    const topbar=document.querySelector('.topbar');

    function syncSlider(){slider.value=viewport.scrollLeft;}
    function measure(){
      const width=Math.max(0,viewport.scrollWidth-viewport.clientWidth);
      scrollbar.hidden=width===0;
      slider.max=width;
      panel.style.setProperty('--line-larvae-sticky-top',(topbar?.offsetHeight||0)+'px');
      syncSlider();
    }

    slider.addEventListener('input',()=>{viewport.scrollLeft=slider.valueAsNumber;});
    viewport.addEventListener('scroll',syncSlider,{passive:true});
    lineLarvaeResize=new ResizeObserver(measure);
    lineLarvaeResize.observe(viewport);
    lineLarvaeResize.observe(viewport.querySelector('table'));
    if(topbar)lineLarvaeResize.observe(topbar);
    measure();
  }
