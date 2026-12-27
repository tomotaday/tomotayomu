/* ともたよむ 作者JSON共通処理 v1.0.1
 * index.html と app/author/author.html で同じ圧縮JSONを生成する。
 * 正本は tomotaYomuWorksDB / works。作者管理用Object Store追加後のv3にも対応。
 */
(function(global){
  "use strict";
  async function openWorksDB(){
    if(!indexedDB.databases)throw new Error("ブラウザがIndexedDB一覧に対応していません");
    const list=await indexedDB.databases();
    if(!list.some(x=>x.name==="tomotaYomuWorksDB"))throw new Error("新DB tomotaYomuWorksDB が見つかりません");
    return await new Promise((resolve,reject)=>{
      const req=indexedDB.open("tomotaYomuWorksDB");
      req.onupgradeneeded=()=>{req.transaction.abort();reject(new Error("新DBの更新が必要なため停止しました"));};
      req.onsuccess=()=>{
        const db=req.result;
        if(![2,3].includes(db.version)||!db.objectStoreNames.contains("works")){
          db.close();reject(new Error("新DBの構造が想定外です"));return;
        }
        resolve(db);
      };
      req.onerror=()=>reject(req.error||new Error("新DBを開けません"));
      req.onblocked=()=>reject(new Error("新DBを別タブが使用中です"));
    });
  }
  async function buildCompactJson(){
    const db=await openWorksDB();
    let rows;
    try{
      rows=await new Promise((resolve,reject)=>{
        const tx=db.transaction("works","readonly");
        const req=tx.objectStore("works").getAll();
        req.onsuccess=()=>resolve(req.result||[]);
        req.onerror=()=>reject(req.error||new Error("新DB作品一覧を読み込めません"));
        tx.onerror=()=>reject(tx.error||new Error("新DB作品読込に失敗しました"));
      });
    }finally{db.close();}
    const byKey=new Map();
    for(const work of rows){
      if(!work||work.site!=="narou"||work.deletedAt||!String(work.authorId||"").trim())continue;
      const id=String(work.authorId).trim();
      const type=work.siteData?.isR18===true?"r18":"normal";
      byKey.set(type+":"+id,{id,type});
    }
    const authors=[...byKey.values()].sort((a,b)=>
      a.type.localeCompare(b.type)||a.id.localeCompare(b.id,undefined,{numeric:true})
    );
    if(!authors.length)throw new Error("コピー対象の作者が0人です");
    const compact={
      v:1,
      e:new Date().toISOString(),
      n:authors.filter(a=>a.type==="normal").map(a=>a.id),
      r:authors.filter(a=>a.type==="r18").map(a=>a.id)
    };
    return {json:JSON.stringify(compact),authorCount:authors.length};
  }
  async function copyCompactJson(button,status){
    if(button)button.disabled=true;
    try{
      const result=await buildCompactJson();
      await navigator.clipboard.writeText(result.json);
      if(status)status.textContent="作者"+result.authorCount+"人分の圧縮JSONをコピーしました（"+result.json.length.toLocaleString()+"文字）。続けて「② Atom更新」を押してください。";
      return result;
    }catch(error){
      if(status)status.textContent="JSONコピー失敗："+(error?.message||String(error))+"。クリップボードの許可を確認してください。";
      throw error;
    }finally{
      if(button)button.disabled=false;
    }
  }
  global.TomotaAuthorSync=Object.freeze({buildCompactJson,copyCompactJson});
})(window);
