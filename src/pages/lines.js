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
  function lineDetail(id){const l=byId(db.lines,id);if(!l)return pageHead('NOT FOUND','라인을 찾을 수 없습니다.','');const list=db.larvae.filter(v=>v.lineId===id).sort((a,b)=>compareNumberedText(a.number,b.number));const bottles=Array.from({length:Math.max(3,...list.map(v=>v.records.length))},(_,i)=>i);return `<div class="line-detail-toolbar"><button class="backlink" data-nav="${mineLine(l)?'lines':'archive'}">${icon('back')} ${mineLine(l)?'내 라인':'전체 라인'} 목록으로</button>${mineLine(l)||isAdmin()?`<button class="btn btn-light" data-action="edit-line" data-id="${attr(l.id)}">${icon('edit')} 라인 수정</button>`:''}</div><div class="line-detail-title"><h1>${esc(l.name)}</h1></div><section class="panel line-pair-panel"><div class="line-detail-head"><div><span class="eyebrow">BREEDING PAIR</span>${l.note?`<p>${esc(l.note)}</p>`:''}</div><div class="line-pair-meta"><span class="tag gold">${l.isWild?'Wild · ':''}${esc(l.year||'연도 미등록')} · ${esc(l.generation||'누대수 미입력')}</span><span class="tag">유충 ${list.length}마리</span></div></div><div class="section-pad line-pair-body">${linePairPedigree(l)}</div></section>${lineLarvaeTable(list,bottles,canEditLarvaLine(l))}`;}

  function larvaTableCell(label,content,className=''){
    return `<td role="cell" class="${className}"><span class="larva-cell-label" aria-hidden="true">${label}</span><div>${content}</div></td>`;
  }

  function larvaBottleCell(record,index){
    if(!record)return larvaTableCell(`${index+1}병`,'—','bottle-cell empty-bottle');
    const [date,feed,capacity,weight]=record;
    const measurement=(value,unit)=>value!==''&&value!=null?esc(value)+' '+unit:'—';
    return larvaTableCell(`${index+1}병`,`<span>${esc(date||'—')}</span><br><span>${esc(feed||'—')}</span><br><span>${measurement(capacity,'cc')}</span><br><span>${measurement(weight,'g')}</span>`,'bottle-cell');
  }

  function lineLarvaeTable(list,bottles,editable){
    const columns=[['번호',42],['성별',36],['두폭',51],...bottles.map(i=>[`${i+1}병`,78]),['우화일',72],['비고',56]];
    if(editable)columns.push(['수정',60]);
    const minWidth=columns.reduce((width,[,size])=>width+size,0);
    const rows=list.map(v=>{
      const size=fmtSize(v.size);
      const eclosion=esc(v.emerged||'—')+(size==='—'?'':'<br>'+size);
      return `
      <tr role="row" class="${isDead(v.sourceData?.status)?'dead-record':''}">
        ${larvaTableCell('번호',`<button type="button" class="plain-link id-link" data-nav="larva/${attr(v.id)}">${esc(v.number)}</button>`,'larva-identity')}
        ${larvaTableCell('성별',sex(v.sex),'larva-identity')}
        ${larvaTableCell('두폭',fmtSize(larvaHeadWidth(v)),'larva-identity')}
        ${bottles.map(i=>larvaBottleCell(v.records[i],i)).join('')}
        ${larvaTableCell('우화일',eclosion)}
        ${larvaTableCell('비고',esc(v.sourceData?.memo||'—'),'larva-note')}
        ${editable?larvaTableCell('수정',`<button type="button" class="btn btn-light btn-sm" data-action="edit-larva" data-id="${attr(v.id)}" aria-label="기록 수정">수정</button>`,'control-cell'):''}
      </tr>`;
    }).join('');
    return `<section class="panel line-larvae" id="line-larvae" data-table-width="${minWidth}">
      <div class="panel-head"><div class="panel-title" id="line-larvae-title">라인 유충 리스트</div></div>
      ${rows?`<table class="datatable" role="table" aria-labelledby="line-larvae-title">
        <colgroup>${columns.map(([,width])=>`<col style="width:${width/minWidth*100}%">`).join('')}</colgroup>
        <thead role="rowgroup"><tr role="row">${columns.map(([label])=>`<th role="columnheader" scope="col">${label}</th>`).join('')}</tr></thead>
        <tbody role="rowgroup">${rows}</tbody>
      </table>`:'<div class="section-pad">등록된 유충이 없습니다.</div>'}
    </section>`;
  }

  let lineLarvaeResize;
  function mountLineLarvaeLayout(){
    lineLarvaeResize?.disconnect();
    const panel=document.getElementById('line-larvae');
    if(!panel)return;
    function measure(){
      panel.classList.toggle('is-wrapped',panel.clientWidth<Number(panel.dataset.tableWidth));
    }
    measure();
    lineLarvaeResize=new ResizeObserver(measure);
    lineLarvaeResize.observe(panel);
  }
