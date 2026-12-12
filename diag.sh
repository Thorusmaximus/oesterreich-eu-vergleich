B=https://sdmx.oecd.org/public/rest
U="$B/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/.TAX_REV.S13.T_1100+T_2000+T_3000._T.PT_B1GQ.A?startPeriod=2022"
for i in 1 2 3; do echo "DIAG curl $(curl -s -m 60 -o /tmp/o.csv -w '%{http_code}' -H 'Accept: application/vnd.sdmx.data+csv' "$U") $(wc -c < /tmp/o.csv)"; sleep 5; done
echo "DIAG curl2 $(curl -s -m 60 -o /tmp/p.csv -w '%{http_code}' -H 'Accept: application/vnd.sdmx.data+csv' "$B/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/AUT.TAX_REV.S13.T_1100._T.PT_B1GQ.A")"
