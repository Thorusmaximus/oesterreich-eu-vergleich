B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
curl -s "$B/road_if_motorwa?format=JSON&lang=EN&tra_infr=MWAY&unit=KM&sinceTimePeriod=2022" | python3 -c "
import sys,json
j=json.load(sys.stdin)
g=list(j['dimension']['geo']['category']['index']);t=list(j['dimension']['time']['category']['index']);n=len(t)
print('DIAG road',len(g),t)
for gg in g:
  print('DIAG',gg,[j['value'].get(str(g.index(gg)*n+k)) for k in range(n)])" | head -40
dims(){ curl -s "$B/$1?format=JSON&lang=EN&geo=AT11&geo=AT13&sinceTimePeriod=${3:-2014}&$2" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG $1 ERR',str(j['error'])[:140]);sys.exit()
out=[]
for k,v in j['dimension'].items():
  if k=='geo': continue
  c=v['category']; idx=list(c['index']); out.append(k+'='+','.join(idx[:14]))
print('DIAG $1 $2',j['size'],len(j['value']),' | '.join(out)[:500])"; }
dims lfst_r_lfe2eftpt "sex=T&age=Y20-64&unit=PC"
dims lfst_r_lfe2eftpt "sex=T"
dims lfst_r_lfe2emprt "sex=T&age=Y55-64&unit=PC"
dims lfst_r_lfe2emprt "sex=M&age=Y20-64&unit=PC"
dims tour_occ_nin2 "c_resid=TOTAL&nace_r2=I551-I553&unit=NR"
dims isoc_r_gov_i "ind_type=IND_TOTAL"
dims isoc_r_iuse_i "unit=PC_IND"
dims demo_r_find2 "indic_de=TOTFERRT"
