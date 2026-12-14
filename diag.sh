for d in bd_9bd_sz_cl_r2 bd_size; do
 echo "DIAG == $d"; curl -s "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/$d?format=JSON&lang=EN&geo=AT&geo=DE&sinceTimePeriod=2021" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG ERR',str(j['error'])[:200]);sys.exit()
for k,v in j['dimension'].items():
  if k in('geo','freq'): continue
  print('DIAG',k,{c:l for c,l in list(v['category'].get('label',{}).items())[:14]})
print('DIAG size',j['size'])"
done
for q in "bd_9bd_sz_cl_r2?indic_sb=V97020&sizeclas=TOTAL&nace_r2=B-S_X_O_S94_X_K642" "bd_9bd_sz_cl_r2?indic_sb=V97020&sizeclas=TOTAL&nace_r2=B-S_X_K642" "bd_9bd_sz_cl_r2?indic_sb=V11920&sizeclas=TOTAL&nace_r2=B-S_X_K642" "bd_size?indic_sbs=ENT_BIRTH_RT&sizeclas=TOTAL&age=TOTAL"; do
 echo "DIAG $q"; curl -s "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${q%%\?*}?format=JSON&lang=EN&geo=AT&geo=DE&geo=EU27_2020&sinceTimePeriod=2020&${q#*\?}" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG ERR',str(j['error'])[:160]);sys.exit()
print('DIAG ok',j['size'],list(j['dimension']['time']['category']['index']),j['value'])"
done
