b="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/bd_size?format=JSON&lang=EN&geo=AT&geo=DE&sinceTimePeriod=2019&sizeclas=TOTAL&nace_r2=B-S_X_O_S94"
curl -s "$b" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG ERR',str(j['error'])[:300]);sys.exit()
for k,v in j['dimension'].items():
  if k in('geo','freq'): continue
  print('DIAG',k,{c:l for c,l in list(v['category'].get('label',{}).items())[:20]})
print('DIAG size',j['size'])"
for ind in ENT_BIRTH_NR ENT_BIRTH_RT ENT_BIRTH ENT_NR BIRTH_RT; do echo "DIAG $ind"; curl -s "$b&indic_sbs=$ind&age=TOTAL" | python3 -c "
import sys,json
j=json.load(sys.stdin)
print('DIAG',str(j.get('error'))[:120] if 'error' in j else (j['size'],list(j['dimension']['time']['category']['index']),j['value']))"; done
