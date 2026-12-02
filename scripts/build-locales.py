"""Validate and build the browser's bundled locale catalogues (no runtime fetch)."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parent.parent
ru=json.loads((root/'scripts/i18n-source.json').read_text())
extra={'m485':'Куда','m486':'Основная программа','m487':'Внутрь: {0}','m488':'Ветка «иначе»: {0}','m489':'Переместить','m490':'Нельзя вложить блок в самого себя','m491':'Перетащи блок внутрь','m492':'Язык интерфейса','m493':'Останови программу или заверши баттл, чтобы изменить язык.','m494':'В файле некорректный JSON.'}
ru.update(extra)
# The original lesson uses ascending numbers, so the title should say so as well.
ru['m218']='Считаем до пяти'
rows={}
for line in (root/'scripts/translations.tsv').read_text().splitlines():
 if not line:continue
 k,en,kk=line.split('|',2)
 if k in rows:raise ValueError('Duplicate key '+k)
 rows[k]=(en.replace('\\n','\n'),kk.replace('\\n','\n'))
en={k:v[0] for k,v in rows.items()};kk={k:v[1] for k,v in rows.items()}
for locale,comments,name in [(en,('Text-based robot adapter for standard Python 3.','The visual scene is available in the workshop.'),'Py'),(kk,('Кәдімгі Python 3 үшін роботтың мәтіндік адаптері.','Көрнекі ойын алаңы шеберханада қолжетімді.'),'Пай')]:
 locale['m065']=ru['m065'].replace('Текстовый адаптер робота для обычного Python 3.',comments[0]).replace('Визуальная сцена доступна в мастерской.',comments[1]).replace('Пай:',name+':')
kk['m410']='Қарсыластың деңгейі'
kk['m288']='Жиналған жұлдыздар: {0}/{1}. Бағытыңды тексер.'
en['m380']='Both players start with an empty program and equal time.'
kk['m380']='Екі ойыншыда да бос бағдарлама және бірдей уақыт бар.'
kk['m162']='Әрбір {0} үшін: {1} санынан {2} санына дейін'
kk['m215']='«Әрбір i үшін: 1 санынан 6 санына дейін» блогы 1–5 сандарын қарастырады. Ішіне «i шығару» блогын орналастыр.'
for name,data in [('ru',ru),('en',en),('kk',kk)]:
 assert set(data)==set(ru),(name,'missing',set(ru)-set(data),'extra',set(data)-set(ru))
 for k,v in data.items():
  assert v.strip(),(name,k,'empty')
  assert sorted(re.findall(r'\{\d+\}',v))==sorted(re.findall(r'\{\d+\}',ru[k])),(name,k,'placeholder mismatch')
 (root/'web/locales'/f'{name}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(root/'web/locales.js').write_text("'use strict';\nconst LOCALES = "+json.dumps({'ru':ru,'en':en,'kk':kk},ensure_ascii=False,indent=2)+';\n')
print('Built',len(ru),'messages per language; placeholders verified.')
