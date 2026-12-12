B=https://sdmx.oecd.org/public/rest
echo "== dataflows"; curl -s -m 60 "$B/dataflow/OECD.CTP.TPS" -H 'Accept: application/vnd.sdmx.structure+json' | python3 -c "import sys,json;d=json.load(sys.stdin);[print(x['id'],x['name']) for x in d['data']['dataflows']]" | head -30
echo "== DSD"; curl -s -m 60 "$B/dataflow/OECD.CTP.TPS/DSD_REV_COMP_OECD@DF_RSOECD/latest?references=all" -H 'Accept: application/vnd.sdmx.structure+json' | python3 -c "
import sys,json
d=json.load(sys.stdin)
for c in d['data']['dataStructures'][0]['dataStructureComponents']['dimensionList']['dimensions']: print(c['id'])
" 2>&1 | head -20
echo "== sample AUT csv"; curl -s -m 90 -H 'Accept: application/vnd.sdmx.data+csv' "$B/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/AUT........?lastNObservations=1&dimensionAtObservation=AllDimensions" | head -6 | cut -c1-700
