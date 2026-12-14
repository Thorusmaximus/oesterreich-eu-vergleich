B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
dims(){ curl -s "$B/$1?format=JSON&lang=EN&geo=AT11&geo=AT13&sinceTimePeriod=${3:-2022}&$2" | python3 -c "
import sys,json
j=json.load(sys.stdin)
if 'error' in j: print('DIAG $1 ERR',str(j['error'])[:140]);sys.exit()
out=[]
for k,v in j['dimension'].items():
  if k in('geo',): continue
  c=v['category']; lab=c.get('label',{}); idx=list(c['index'])
  out.append(k+'='+(','.join(idx[:12]) if k!='time' else ','.join(idx)))
print('DIAG $1 $2',j['size'],len(j['value']),' | '.join(out)[:700])"; }
dims demo_r_pjanind3 "indic_de=MEDAGEPOP"
dims demo_r_pjanind2 "indic_de=MEDAGEPOP"
dims demo_r_pjanind3 "indic_de=OLDDEP1"
dims demo_r_pjanind3 "indic_de=YOUNGDEP1"
dims edat_lfse_22 "sex=T&age=Y15-29"
dims lfst_r_lfu2ltu "sex=T"
dims hlth_rs_prsrg "unit=P_HTHAB"
dims tour_occ_nin2 "c_resid=TOTAL&nace_r2=I551-I553&unit=NR"
dims nrg_ind_ren "geo=AT"
curl -s "$B/bd_9bd_sz_cl_r2?format=JSON&lang=EN&geo=AT&indic_sb=V97020&sizeclas=TOTAL&nace_r2=B-S_X_K642&sinceTimePeriod=2014" | python3 -c "
import sys,json
j=json.load(sys.stdin);print('DIAG old',list(j['dimension']['time']['category']['index']),j['value'])"
