for q in "hlth_rs_prsrg?unit=P_HTHAB&med_spec=PRACT" "hlth_rs_prsrg?unit=P_HTHAB" "edat_lfse_22?sex=T&age=Y15-29&wstatus=NEMP_NEDU" "edat_lfse_22?sex=T" "lfst_r_lfu2ltu?sex=T&age=Y15-74&unit=PC" "lfst_r_lfu3rt?sex=T&age=Y15-24&isced11=TOTAL&unit=PC" "trng_lfse_04?sex=T&age=Y25-64&unit=PC" "lfst_r_lfe2emprt?sex=F&age=Y20-64" "isoc_r_broad_h?unit=PC_HH" "tran_r_vehst?vehicle=PC" "tour_occ_nin2?unit=NR&c_resid=TOTAL&nace_r2=I551-I553" "demo_r_pjanind3?indic_de=OLDDEP1" "ilc_peps11n?unit=PC" "hlth_rs_bdsrg?unit=P_HTHAB"; do
 d=${q%%\?*}; f=${q#*\?}
 echo "DIAG $d $f"; curl -s "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/$d?format=JSON&lang=EN&geo=AT11&geo=AT13&geo=AT22&geo=AT33&$f&sinceTimePeriod=2022" | python3 -c "
import sys,json
try:
 j=json.load(sys.stdin)
 if 'error' in j: print('DIAG ERR',str(j['error'])[:150]);sys.exit()
 t=j['dimension']['time']['category']['index']; print('DIAG ok size',j['size'],'times',list(t)[-3:],'vals',list(j['value'].items())[:4])
except Exception as e: print('DIAG fail',e)"
done
