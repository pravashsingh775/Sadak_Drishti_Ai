# SADAK DRISHTI AI — MATHEMATICAL CONFIDENCE & FRESHNESS SPECIFICATION

**Architecture Layer:** Core Road Intelligence & Multi-Source Evidence Fusion  
**Target:** Absolute deterministic road safety reasoning without arbitrary heuristics.

---

## 1. Multi-Source Bayesian Corroboration Model

When multiple sensor, satellite, authority, or telemetry sources report on a road segment or hazard event, Sadak Drishti computes a fused confidence probability $C_{fused} \in [0.0, 1.0]$.

### 1.1 Source Reliability Priors ($w_i$)
Each independent reporting provider is assigned an empirical reliability weight based on authority and spatial precision:

| Source Type ($i$) | Prior Weight ($w_i$) | Rationale |
| :--- | :--- | :--- |
| **Government / Infrastructure Authority (NHAI)** | $0.95$ | Statutory closure notices, legal barricade orders. |
| **Earth Observation Satellite (PlanetScope)** | $0.90$ | Objective multispectral visual confirmation of structural cuts. |
| **Verified Field Patrol / Traffic Police** | $0.85$ | On-ground human inspection. |
| **Atmospheric Sensors (Open-Meteo)** | $0.80$ | High-frequency meteorological measurements. |
| **Crowdsourced Citizen Reports** | $0.60$ | Unverified single-user observations (vulnerable to noise/spam). |

### 1.2 Mathematical Corroboration Formulation
Let $E = \{e_1, e_2, \dots, e_N\}$ be the set of independent observation events for a hazard. Each event has an intrinsic confidence $C_i \in (0, 1]$, a provider reliability weight $w_i \in (0, 1]$, and an elapsed age $t_i \ge 0$.

The effective event probability is defined as:
$$P(e_i) = C_i \cdot w_i \cdot \phi(t_i)$$

Assuming conditional independence between reporting modalities, the cumulative fused confidence $C_{fused}$ represents the complement of all sources simultaneously failing:

$$C_{fused} = 1 - \prod_{i=1}^N \left(1 - P(e_i)\right) = 1 - \prod_{i=1}^N \left(1 - C_i \cdot w_i \cdot \phi(t_i)\right)$$

Bounded by:
$$C_{fused} = \min(0.99, \max(0.05, C_{fused}))$$

---

## 2. Temporal Decay Function $\phi(t)$

Hazards are non-stationary; road conditions naturally evolve, are repaired, or degrade. The freshness decay $\phi(t)$ scales confidence over time using half-life decay.

### 2.1 Exponential Decay Equation
$$\phi(t) = \exp\left(-\lambda \cdot t\right) = \exp\left(-\frac{\ln(2)}{t_{\text{half}}} \cdot t\right) = 2^{-\frac{t}{t_{\text{half}}}}$$

Where:
- $t$: Elapsed time in hours since observation.
- $t_{\text{half}}$: Half-life period specific to hazard volatility:
  - *Structural Bridge Collapse / Missing Span:* $t_{\text{half}} = 168\text{ hours}$ (7 days)
  - *Construction / Diversion:* $t_{\text{half}} = 72\text{ hours}$ (3 days)
  - *Waterlogging / Flash Flooding:* $t_{\text{half}} = 6\text{ hours}$
  - *Temporary Road Debris:* $t_{\text{half}} = 2\text{ hours}$

### 2.2 Freshness Brackets

```
0h              2h                 12h                 48h
 |--------------|-------------------|-------------------|------------------->
     FRESH             RECENT               AGING               STALE
  [Full Weight]     [Minor Decay]       [50% Penalty]       [De-prioritized]
```

- **FRESH ($t < 2\text{h}$):** $\phi(t) \approx 1.0$. Immediate operational validity.
- **RECENT ($2\text{h} \le t < 12\text{h}$):** $\phi(t) \in [0.85, 0.99]$. Active warning status.
- **AGING ($12\text{h} \le t < 48\text{h}$):** $\phi(t) \in [0.50, 0.85]$. Requires re-verification pass.
- **STALE ($t \ge 48\text{h}$):** $\phi(t) < 0.50$. Suppressed from high-priority audible alarms unless backed by statutory structural notice.

---

## 3. Road Health Cost Function & Routing Selection

The routing engine evaluates candidate paths using a transparent, multi-attribute cost function balancing travel time, risk exposure, and uncertainty:

$$\text{Cost}(R) = \alpha \cdot T(R) + \beta \cdot \text{Risk}(R) + \gamma \cdot \text{Severity}(R) + \delta \cdot (1 - C_{fused}) + \varepsilon \cdot \mathbb{I}_{\text{Closed}}$$

Where:
- $T(R)$: Estimated travel time along route $R$ in minutes ($\alpha = 1.0$).
- $\text{Risk}(R)$: Sum of localized hazard risks along corridor ($\beta = 2.5$).
- $\text{Severity}(R)$: Hazard severity weight: Green=0, Yellow=10, Orange=30, Red=75, Black=200 ($\gamma = 1.5$).
- $\delta \cdot (1 - C_{fused})$: Uncertainty penalty for uncorroborated corridors ($\delta = 5.0$).
- $\varepsilon \cdot \mathbb{I}_{\text{Closed}}$: Mandatory passability barrier ($\varepsilon = 10,000$ when $\mathbb{I}_{\text{Closed}} = 1$).

### Mathematical Consequence:
A 10-minute route that traverses a terminated flyover span ($\mathbb{I}_{\text{Closed}} = 1$) incurs a cost of $> 10,000$. The routing engine deterministically discards it as the recommended path in favor of a 14-minute safe ground bypass.

---

## 4. Deterministic Conflict Resolution (Safety-First Principle)

When two conflicting observations exist for the same segment (e.g. Source A reports *Passable*, Source B reports *Structural Gap*):

1. **Non-Equivalence of Failure:** In navigation, a False Positive (warning about a cleared bridge) costs 3 minutes of detour time. A False Negative (driving off an incomplete bridge) costs human lives.
2. **Deterministic Precedence:**
   - Any report of `CRITICAL` structural termination or roadbed discontinuity from a verified authority ($w \ge 0.85$) **cannot be overridden** by passive crowdsourced "clear" flags.
   - A hazard may only be cleared if an active clearance notice is posted by the same or higher authority tier, or if verified satellite/field observation shows continuous paved carriageway.
