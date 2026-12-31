import math
# origem: estação do Cacém
LON0,LAT0=-9.2990,38.7675
KX=111320*math.cos(math.radians(LAT0)); KY=110990
B=(-9.3135,38.7588,-9.2845,38.7770)
def P(lon,lat): return ((lon-LON0)*KX,-(lat-LAT0)*KY)   # x leste, z sul
