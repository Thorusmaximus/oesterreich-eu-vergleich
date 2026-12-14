B="https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data"
for f in "lc_lci_r2_a?format=JSON&lang=EN&geo=AT&lastTimePeriod=4" ; do
 curl -s -m 60 "$B/$f" > /tmp/a.json
 python3 - <<'P'
import json
j=json.load(open('/tmp/a.json'))
print("DIAG id",j.get('id'),j.get('size'))
for d in j['id']:
    c=j['dimension'][d]['category']; print("DIAG",d,{k:(c.get('label') or {}).get(k) for k in list(c['index'])[:12]})
P
done
for f in "lc_lci_r2_a?format=JSON&lang=EN&lcstruct=D11&nace_r2=B-S_X_O&unit=PCH_PRE&lastTimePeriod=3" "lc_lci_r2_a?format=JSON&lang=EN&lcstruct=D1_D4_MD5&nace_r2=B-S_X_O&unit=PCH_PRE&lastTimePeriod=3"; do
 curl -s -m 60 "$B/$f" > /tmp/b.json
 python3 - <<'P'
import json
j=json.load(open('/tmp/b.json'))
if 'error' in j: print("DIAG err",str(j)[:300]); raise SystemExit
geo=j['dimension']['geo']['category']['index']; tm=j['dimension']['time']['category']['index']
print("DIAG size",j['size'],list(tm), "AT", [j['value'].get(str(geo['AT']*len(tm)+t)) for t in range(len(tm))], "ngeo",len(geo), "nvalues",len(j['value']))
P
done
