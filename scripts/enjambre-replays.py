"""Con PYTHONHASHSEED=0 y PYTHONPATH apuntando a engine/ del commit fc795b885c989d59061ea8e98493e1d589e755b5."""
import base64
import json
import os
from pathlib import Path
import numpy as np
from model import MercadoEnjambre
from brains import reparto
from brains.fallback import respuesta_fallback
from agents.lider import LiderOpinion

if os.getenv("PYTHONHASHSEED") != "0":
    raise RuntimeError("Fija PYTHONHASHSEED=0")

def run(label, headline):
    market = MercadoEnjambre(seed=42, ticks_horizonte=220)
    market.correr(80)
    base = market.historial_precios[-1]
    leaders = [a for a in market.agentes_ordenados if isinstance(a, LiderOpinion)]
    requests, assignments = reparto.planificar(leaders, lambda uid: uid)
    # Forzamos el camino léxico, sin clientes externos ni credenciales.
    responses = [respuesta_fallback(headline, kind, seed) for seed, kind in requests]
    frames = []
    for t in range(33):
        if t == 1:
            market.aplicar_titular(headline, reparto.expandir(responses, assignments))
        if t:
            market.step()
        # Señal visible de server._paquete_tick. Cuantizar a tres estados
        # permite reproducir todos los participantes también sin conexión.
        signs = []
        for person in market.agentes_ordenados:
            if isinstance(person, LiderOpinion):
                score = person.senal
            else:
                age = market.tick - person.tick_ultima_accion
                score = person.senal_social
                if person.ultima_accion and age <= 5:
                    score += (0.5 if person.ultima_accion == "compra" else -0.5) * (1 - age / 6)
            signs.append(1 if score > 0.05 else 2 if score < -0.05 else 0)
        assert len(signs) == 10150
        # Cinco trits por byte, del primer agente al último.
        packed = np.array(signs, dtype=np.uint8).reshape(-1,5) @ np.array([1,3,9,27,81], dtype=np.uint8)
        frames.append(dict(value=round(100 * market.historial_precios[-1] / base, 4),
                           states=base64.b64encode(packed).decode("ascii")))
    print(label, base, frames[-1]["value"], flush=True)
    return dict(label=label, headline=headline, frames=frames)

cases = [
    run("Alza de tasas", "El banco central sube las tasas y anticipa más alzas"),
    run("Recorte", "El banco central recorta las tasas y anuncia estímulos"),
    run("Pánico", "Quiebra bancaria y pánico en los mercados"),
]
out = Path(__file__).resolve().parents[1] / "src/curriculum/swarm/replays.json"
out.write_text(json.dumps(cases, ensure_ascii=False, separators=(",", ":")) + "\n")
