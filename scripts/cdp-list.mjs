const list = await (await fetch('http://127.0.0.1:9223/json/list')).json();
for (const t of list) console.log(t.type, '|', (t.title || '').slice(0, 60), '|', (t.url || '').slice(0, 90));
