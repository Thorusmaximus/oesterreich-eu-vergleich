b="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/bd_size?format=JSON&lang=EN&sinceTimePeriod=2022&sizeclas=TOTAL&nace_r2=B-S_X_O_S94&age=TOTAL"
curl -s "$b&geo=AT" | python3 -c "
import sys,json
j=json.load(sys.stdin)
print('DIAG',[c for c in j['dimension']['indic_sbs']['category']['index']])"
for ind in ENT_BRTH_NR ENT_BRTH_RT ENT_BRTHR_PC; do curl -s "$b&indic_sbs=$ind" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG $ind ERR',str(j['error'])[:100]);sys.exit()
g=j['dimension']['geo']['category']['index'];t=list(j['dimension']['time']['category']['index'])
print('DIAG $ind',len(g),t,len(j['value']),{k:v for k,v in j['value'].items()} if len(j['value'])<8 else '')
import collections
n=len(t);gi=list(g);print('DIAG AT/DE:',[(gg,[j['value'].get(str(gi.index(gg)*n+k)) for k in range(n)]) for gg in ('AT','DE') if gg in g])"; done
