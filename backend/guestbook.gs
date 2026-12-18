function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

function letters_() {
  const props = PropertiesService.getScriptProperties().getProperties();
  return Object.keys(props).filter(k => /^letter_[a-f0-9]{32}$/.test(k)).map(k => {
    const {name, message, time} = JSON.parse(props[k]);
    return {id:k.slice(7), name, message, time};
  }).sort((a,b) => b.time - a.time);
}

function doGet() {
  return json_({entries:letters_()});
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e.postData || e.postData.length > 4096) return json_({error:"invalid"});
    const {id,name,message} = JSON.parse(e.postData.contents);
    if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id) ||
        typeof name !== "string" || !name.trim() || name.length > 20 ||
        typeof message !== "string" || !message.trim() || message.length > 200 ||
        /https?:\/\/|www\.|[\x00-\x08\x0b\x0c\x0e-\x1f]/i.test(name+message)) return json_({error:"invalid"});
    if (!lock.tryLock(5000)) return json_({error:"busy"});
    const list = letters_();
    const same = list.find(x => x.id === id || (x.name === name && x.message === message));
    if (same) return json_({entry:same});
    const time = Date.now();
    if (list.filter(x => time-x.time < 60000).length >= 30) return json_({error:"busy"});
    const entry = {name:name.trim(), message:message.trim(), time};
    PropertiesService.getScriptProperties().setProperty("letter_"+id, JSON.stringify(entry));
    return json_({entry:{id,...entry}});
  } catch (err) {
    return json_({error:"failed"});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
