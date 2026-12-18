function setupWedding() {
  if (!store.getProperty('album')) {
    const folder = Drive.Files.create({name:'강건 김다희 결혼식 · 하객 사진',mimeType:'application/vnd.google-apps.folder'});
    store.setProperty('album',folder.id);
  }
  if (!store.getProperty('sheet')) {
    const book = Sheets.Spreadsheets.create({
      properties:{title:'강건 김다희 결혼식 · 참석 및 전세버스 신청',timeZone:'Asia/Seoul'},
      sheets:[{properties:{title:'참석 및 전세버스',sheetId:0,gridProperties:{frozenRowCount:1,rowCount:3000,columnCount:10}}}]
    });
    store.setProperty('sheet',book.spreadsheetId);
  }
  const id = store.getProperty('sheet');
  Sheets.Spreadsheets.Values.update({values:[['접수 시각','구분','성함','참석 여부','인원','식사','버스','연락처','탑승 인원 및 출발지','접수번호']]},id,'A1:J1',{valueInputOption:'RAW'});
  const requests = [{repeatCell:{range:{sheetId:0,startRowIndex:0,endRowIndex:1},cell:{userEnteredFormat:{backgroundColor:{red:.15,green:.24,blue:.21},textFormat:{bold:true,foregroundColor:{red:1,green:1,blue:1}}}},fields:'userEnteredFormat'}},
    {setBasicFilter:{filter:{range:{sheetId:0,startColumnIndex:0,endColumnIndex:10}}}}];
  [180,95,110,100,70,110,100,160,280,220].forEach((pixelSize,i)=>requests.push({updateDimensionProperties:{range:{sheetId:0,dimension:'COLUMNS',startIndex:i,endIndex:i+1},properties:{pixelSize,hiddenByUser:i===9},fields:'pixelSize,hiddenByUser'}}));
  Sheets.Spreadsheets.batchUpdate({requests},id);
  console.log('https://drive.google.com/drive/folders/'+store.getProperty('album'));
  console.log('https://docs.google.com/spreadsheets/d/'+id+'/edit');
}

const store = PropertiesService.getScriptProperties();
const hex = s => typeof s === 'string' && /^[0-9a-f]{32}$/.test(s);
const digest = s => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s));
const out = v => ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);
const valid = (v,max) => typeof v === 'string' && v.length <= max && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const bad = {error:'invalid'};
function records_(prefix) {
  const props = store.getProperties();
  return Object.keys(props).filter(k => k.startsWith(prefix) && hex(k.slice(prefix.length)))
    .map(k => ({...JSON.parse(props[k]),id:k.slice(prefix.length)})).sort((a,b)=>b.time-a.time);
}
function doGet() {
  return out({entries:records_('letter_').map(({id,name,message,time})=>({id,name,message,time}))});
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e.postData || e.postData.length > 2400000) return out(bad);
    const p = JSON.parse(e.postData.contents);
    if (p.action === 'photos') {
      const offset = Number.isInteger(p.offset) && p.offset >= 0 ? p.offset : 0;
      const all = records_('photo_');
      const photos = [];
      for (const x of all.slice(offset,offset+9)) {
        try {
          const thumb = image_(x.preview,x.file);
          photos.push({id:x.id,name:x.name,thumb});
        } catch (_) { /* A removed file cannot be served. */ }
      }
      return out({photos,more:all.length>offset+9});
    }
    if (!hex(p.id)) return out(bad);
    if (p.action === 'photo') {
      const photo = JSON.parse(store.getProperty('photo_'+p.id));
      return out(photo ? {image:image_(photo.view,photo.file)} : bad);
    }
    if (!lock.tryLock(10000)) return out({error:'busy'});
    if (p.action === 'rsvp') return out(rsvp_(p));
    if (!hex(p.secret)) return out(bad);
    if (p.action === 'removePhoto' || p.action === 'removeLetter') {
      const key = (p.action === 'removePhoto' ? 'photo_' : 'letter_')+p.id;
      const row = JSON.parse(store.getProperty(key));
      if (!row || row.owner !== digest(p.secret)) return out({error:'forbidden'});
      if (p.action === 'removePhoto') {
        trash_(row.file);
        trash_(row.preview);
        trash_(row.view);
      }
      store.deleteProperty(key);
      return out({ok:true});
    }
    if (!valid(p.name,20) || /https?:\/\/|www\./i.test(p.name)) return out(bad);
    if (p.action === 'upload') return out(upload_(p));
    if (p.action !== 'letter' || !p.name.trim() || !valid(p.message,200) ||
        !p.message.trim() || /https?:\/\/|www\./i.test(p.message)) return out(bad);
    const key = 'letter_'+p.id;
    const old = JSON.parse(store.getProperty(key));
    if (old && old.owner !== digest(p.secret)) return out(bad);
    if (!old && limited_('letter',30)) return out({error:'busy'});
    const {name,message,time} = old || {name:p.name.trim(),message:p.message.trim(),time:Date.now()};
    if (!old) store.setProperty(key,JSON.stringify({name,message,time,owner:digest(p.secret)}));
    return out({entry:{id:p.id,name,message,time}});
  } catch (_) {
    return out({error:'failed'});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
function limited_(key,max) {
  const now = Date.now();
  const list = JSON.parse(store.getProperty('recent_'+key)||'[]').filter(t=>now-t<60000);
  if (list.length>=max) return true;
  store.setProperty('recent_'+key,JSON.stringify(list.concat(now)));
  return false;
}
function trash_(id) {
  Drive.Files.update({trashed:true},id,null,{fields:'id'});
}
// The advanced Drive service parses JSON responses. Keep JPEGs for the couple
// and private display copies so the browser needs neither a public folder nor login.
function image_(id,original) {
  const file = Drive.Files.get(original,{fields:'mimeType,trashed'});
  if (file.trashed || file.mimeType !== 'image/jpeg') throw new Error();
  const image = Drive.Files.get(id,{alt:'media'}).image;
  if (!image || !image.startsWith('data:image/jpeg;base64,')) throw new Error();
  return image;
}
function view_(folder,name,image) {
  const blob=Utilities.newBlob(JSON.stringify({image}),'application/json',name+'.json');
  return Drive.Files.create({name:blob.getName(),parents:[folder]},blob);
}
function jpeg_(url,limit,name) {
  if (typeof url !== 'string' || !url.startsWith('data:image/jpeg;base64,/9j/') || url.length>limit) throw new Error();
  const bytes = Utilities.base64Decode(url.slice(23));
  if (bytes.length<100 || bytes[bytes.length-2]!==-1 || bytes[bytes.length-1]!==-39) throw new Error();
  return Utilities.newBlob(bytes,'image/jpeg',name+'.jpg');
}
function upload_(p) {
  const key = 'photo_'+p.id;
  const old = JSON.parse(store.getProperty(key));
  if (old) return old.owner === digest(p.secret) ? {ok:true} : bad;
  const image = jpeg_(p.image,2110000,p.id);
  jpeg_(p.thumb,72000,p.id);
  if (records_('photo_').length>=500 || limited_('photo',30)) return {error:'busy'};
  const folder = store.getProperty('album');
  let thumbs = store.getProperty('previews');
  if (!thumbs) {
    thumbs = Drive.Files.create({name:'미리보기',parents:[folder],mimeType:'application/vnd.google-apps.folder'}).id;
    store.setProperty('previews',thumbs);
  }
  let f, t, v;
  try {
    f = Drive.Files.create({name:image.getName(),parents:[folder]},image);
    t = view_(thumbs,p.id+'-thumb',p.thumb);
    v = view_(thumbs,p.id+'-view',p.image);
    store.setProperty(key,JSON.stringify({name:p.name.trim(),time:Date.now(),file:f.id,preview:t.id,view:v.id,owner:digest(p.secret)}));
    return {ok:true};
  } catch (err) {
    if (f) trash_(f.id);
    if (t) trash_(t.id);
    if (v) trash_(v.id);
    throw err;
  }
}
function rsvp_(p) {
  if (!valid(p.name,20) || !p.name.trim() || !['신랑측','신부측'].includes(p.side) ||
      !['참석','불참'].includes(p.attend) || !Number.isInteger(p.count) || p.count>30 ||
      (p.attend==='참석' ? p.count<1 : p.count!==0 || p.charter) ||
      !['식사 예정','식사 안 함','미정'].includes(p.meal) || typeof p.charter!=='boolean' ||
      (p.charter && (!valid(p.phone,15) || !/^\d{9,15}$/.test(p.phone) || !valid(p.charterNote,80)))) return bad;
  if (limited_('rsvp',40)) return {error:'busy'};
  const id = store.getProperty('sheet');
  const keys = Sheets.Spreadsheets.Values.get(id,'J2:J').values || [];
  if (keys.some(row=>row[0]===p.id)) return {ok:true};
  const time = Utilities.formatDate(new Date(),'Asia/Seoul','yyyy-MM-dd HH:mm:ss');
  const row = [time,p.side,p.name.trim(),p.attend,p.count,p.attend==='참석'?p.meal:'—',
    p.charter?'신청':'미신청',p.charter?p.phone:'',p.charter?p.charterNote.trim():'',p.id];
  Sheets.Spreadsheets.Values.append({values:[row]},id,'A:J',{valueInputOption:'RAW',insertDataOption:'INSERT_ROWS'});
  return {ok:true};
}
