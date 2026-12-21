"""Genera insumos offline de Radar con el motor original. Sin cotizaciones ni datos de usuarios.

git -C /ruta/portfolio-radar archive 66f441892c8284da5b660e175cf3f1857994a3ff radar_cartera | tar -x -C /tmp/radarsource
PYTHONPATH=/tmp/radarsource python3 scripts/radar.py
Numpy 2.3.5, scipy 1.17.0, pandas 2.2.3. Las entradas son datos sintéticos.
"""
import base64
import json
from pathlib import Path

import numpy as np
import pandas as pd
from radar_cartera import laboratory as lab
from radar_cartera.core import projections, tail_risk

ROOT = Path(__file__).resolve().parents[1]
SESSIONS = lab.DIAS_ANIO
N, H = 400, 63
RF = 0.03

# Exposiciones ilustrativas en USD. Sin precios, pesos del índice ni tasas reales.
# Los dos primeros instrumentos comparten el mismo choque del mercado.
rng = np.random.default_rng(1986)
market, company, long_rate, short_rate = rng.standard_normal((SESSIONS, 4)).T
vti = .0105 * market
aapl = 1.20 * vti + .010 * company
# Variación de precio ≈ −duración modificada × cambio de tasa en tanto por uno.
# La letra y el bono se renuevan para mantener el plazo. Sus tasas pueden divergir.
delta_10y = .0006 * long_rate
delta_3m = .0003 * long_rate + .0005 * short_rate
returns = np.column_stack([aapl, vti, -8 * delta_10y, -.24 * delta_3m])
# Una jornada de tensión común y medias anuales aritméticas impuestas al caso.
returns[111] -= [.075, .045, .012, .00036]
returns += np.array([.13, .078, .043, RF]) / SESSIONS - returns.mean(axis=0)
returns = np.round(returns, 8)
data = pd.DataFrame(returns, columns=["AAPL", "VTI", "UST10Y", "UST3M"])
cov, shrink = lab.covarianza_ledoit_wolf(data)
mu = returns.mean(axis=0)
# Mejora la tolerancia numérica de SLSQP. Escalar la función objetivo por
# una constante positiva no cambia el mínimo; deshacerlo al leer la volatilidad.
scale = 1e4
frontier = [(x / np.sqrt(scale), y) for x, y in lab.frontera_eficiente(mu, cov * scale, 65)]
start = min(range(len(frontier)), key=lambda i: frontier[i][0])
benchmark = lab.laboratorio(data, RF, n_sim_fragilidad=200).optimos[1]

# Los mismos sorteos de core.projections quedan disponibles sin traer Python al móvil.
indices = np.random.default_rng(projections.SEMILLA).integers(0, SESSIONS, size=(N, H))
series = {
    "source": "mastergio1/portfolio-radar@66f441892c8284da5b660e175cf3f1857994a3ff",
    "instruments": data.columns.tolist(), "days": SESSIONS, "returns": returns.tolist(), "cov": cov.tolist(),
    "corr": data.corr().values.round(7).tolist(), "shrink": shrink, "rf": RF,
    "frontier": frontier[start:], "fragility": benchmark.turnover_medio,
    "maxSharpe": benchmark.sharpe, "horizon": H, "paths": N,
    "sample": base64.b64encode(indices.astype("uint8").tobytes()).decode("ascii"),
}
# Valores de control generados por Python, separados del paquete de producción.
checks = []
portfolios = [[2500]*4, [7000, 1000, 1000, 1000], [0, 1250, 6525, 2225], [0, 1, 0, 9999]]
portfolios.extend((np.eye(4, dtype=int) * 10000).tolist())
for weights in portfolios:
    w = np.array(weights) / 10000
    r = returns @ w
    projection = projections.montecarlo_trayectorias(r, H, N)
    checks.append(dict(weights=weights, **lab._metricas(w, mu, cov, RF),
                       var=tail_risk._var_historico(r, .95), cvar=tail_risk._cvar_historico(r, .95),
                       p5=projection.terminal_p5, p95=projection.terminal_p95))

for filename, obj, name in [("src/radarModelData.ts", series, "model"),
                            ("tests/radarControl.ts", checks, "controls")]:
    content = json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    (ROOT / filename).write_text("// Generado por scripts/radar.py\nexport const " + name + " = " + content + ";\n",encoding="utf-8")
