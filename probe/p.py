import sys,json
d=json.load(sys.stdin)
if 'value' not in d: print(str(d)[:300]); sys.exit()
g=d['dimension']['geo']['category']['index']; t=list(d['dimension']['time']['category']['index'])
inv={v:k for k,v in g.items()}; n=len(t)
print('label',d['dimension']['na_item']['category']['label'])
out={}
for k,v in d['value'].items():
    k=int(k); out[(inv[k//n],t[k%n])]=v
print({a:b for a,b in out.items() if a[0] in('AT','DE','FR','IT','FI','DK')})
print('Laender 2024:',len([1 for a in out if a[1]=='2024']),'2023:',len([1 for a in out if a[1]=='2023']))
