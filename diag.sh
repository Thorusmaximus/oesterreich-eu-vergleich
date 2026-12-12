B=https://sdmx.oecd.org/public/rest
curl -s -m 120 -H 'Accept: application/vnd.sdmx.data+csv' "$B/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/.TAX_REV.S13.T_1100+T_2000+T_3000._T.PT_B1GQ.A?startPeriod=2022" > /tmp/o.csv
wc -l /tmp/o.csv; head -2 /tmp/o.csv | cut -c1-400
python3 - <<'P'
import csv,collections
r=list(csv.DictReader(open('/tmp/o.csv')))
d=collections.defaultdict(dict)
for x in r: d[x['REF_AREA']].setdefault(x['TIME_PERIOD'],{})[x['STANDARD_REVENUE']]=float(x['OBS_VALUE'])
for y in ('2023','2024','2025'):
    out=[]
    for c,v in d.items():
        if y in v and len(v[y])==3: out.append((round(sum(v[y].values()),1),c))
    out.sort(reverse=True); print(y,len(out),out[:8], [x for x in out if x[1]=='AUT'])
print(sorted(d.keys()))
P
