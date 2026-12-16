import { ParametricLabSpec, ParametricLabState } from './types';

/* ============================================================================
 * Engine P: Pure Deterministic 18-Law Parametric Electrical Physics Engine
 * Powers all 840 data-driven labs across the 14 Districts × 4 Academic Tiers
 * of "关于电的一切 · 电力之城 (1,000 Stages)".
 * 100% pure math, zero React coupling, unit-tested across every single stage.
 * ========================================================================== */

export interface ParametricEvalResult {
  primaryValue: number;
  secondaryValue: number;
  primaryText: string;
  secondaryText: string;
  passed: boolean;
  primaryInBand: boolean;
  secondaryInBand: boolean;
  safetyTripped: boolean;
  faultActive: boolean;
  safetyReasonZh?: string;
  safetyReasonEn?: string;
  summaryZh: string;
  summaryEn: string;
  visualNorm: number; // 0..1 normalized energy/brightness/speed for canvas animation
}

export function evaluateParametricPhysics(
  spec: ParametricLabSpec,
  state: ParametricLabState
): ParametricEvalResult {
  const { a, b, c } = state;
  let primaryValue = 0;
  let secondaryValue = 0;
  let safetyTripped = false;
  let safetyReasonZh: string | undefined;
  let safetyReasonEn: string | undefined;
  let visualNorm = 0.5;

  switch (spec.formulaKind) {
    case 'ohm_dc': {
      // a = Voltage (V), b = Load Resistance (Ohm), c = Internal/Series R (Ohm)
      const rTotal = Math.max(0.2, b + c);
      const current = a / rTotal;
      const powerLoad = current * current * b;
      primaryValue = current;
      secondaryValue = powerLoad;
      if (current > 15) {
        safetyTripped = true;
        safetyReasonZh = '电流过载超过 15A，保险丝触发保护！请增大电阻或降低电源电压。';
        safetyReasonEn = 'Overcurrent (>15A) tripped the fuse! Raise resistance or lower voltage.';
      }
      visualNorm = Math.min(1, current / Math.max(0.1, spec.targetMax * 1.2));
      break;
    }

    case 'capacitor_geo': {
      // a = Plate Area (cm²), b = Gap d (mm), c = Dielectric eps_r
      // C (pF) = 8.854 * eps_r * A_cm2 / (d_mm * 10)
      const capPf = (8.854 * c * a) / Math.max(0.1, b * 10);
      // Energy at 10V reference in nJ: 0.5 * C(pF) * 100 / 1000
      const energyNj = 0.05 * capPf;
      primaryValue = capPf;
      secondaryValue = energyNj;
      visualNorm = Math.min(1, capPf / Math.max(1, spec.targetMax * 1.15));
      break;
    }

    case 'coulomb_force': {
      // a = |q1| (uC), b = |q2| (uC), c = distance r (m)
      const forceMn = (8.988 * a * b) / Math.max(0.04, c * c);
      const fieldKv = (8.988 * a) / Math.max(0.04, c * c);
      primaryValue = forceMn;
      secondaryValue = fieldKv;
      visualNorm = Math.min(1, forceMn / Math.max(1, spec.targetMax * 1.15));
      break;
    }

    case 'resistivity_wire': {
      // a = resistivity factor (1..10 * 0.017 Ohm·mm²/m), b = Length L (m), c = Cross-section S (mm²)
      const rho = a * 0.017;
      const resistance = (rho * b) / Math.max(0.1, c);
      const currentAt12V = 12 / Math.max(0.1, resistance);
      primaryValue = resistance;
      secondaryValue = currentAt12V;
      visualNorm = Math.min(1, currentAt12V / 12);
      break;
    }

    case 'electrochem_cell': {
      // a = Open-circuit EMF E0 (V), b = Internal Resistance r (Ohm), c = Load R (Ohm)
      const current = a / Math.max(0.1, b + c);
      const vTerminal = current * c;
      const efficiencyPct = (c / Math.max(0.1, b + c)) * 100;
      primaryValue = vTerminal;
      secondaryValue = efficiencyPct;
      visualNorm = Math.min(1, vTerminal / Math.max(1, a));
      break;
    }

    case 'faraday_emf': {
      // a = Turns N, b = Field B (T), c = Speed/Freq f (Hz)
      // E_peak = N * B * A(0.005) * 2*pi*f
      const peakV = a * b * 0.005 * 2 * Math.PI * c;
      const rmsV = peakV / Math.SQRT2;
      primaryValue = peakV;
      secondaryValue = rmsV;
      visualNorm = Math.min(1, peakV / Math.max(1, spec.targetMax * 1.2));
      break;
    }

    case 'transformer_ac': {
      // a = Primary Voltage V1 (V), b = Primary Turns N1, c = Secondary Turns N2
      const v2 = a * (c / Math.max(1, b));
      const ratio = c / Math.max(1, b);
      primaryValue = v2;
      secondaryValue = ratio;
      visualNorm = Math.min(1, v2 / Math.max(1, spec.targetMax * 1.2));
      break;
    }

    case 'motor_drive': {
      // a = Armature Voltage V (V), b = Flux/Ke (0.5..2.0), c = Mechanical Load Torque (0.2..5.0)
      const rpm = Math.max(0, (a * 120) / Math.max(0.2, b) - c * 45);
      const torquePowerW = (rpm * c) / 95.5;
      primaryValue = rpm;
      secondaryValue = torquePowerW;
      visualNorm = Math.min(1, rpm / Math.max(100, spec.targetMax * 1.15));
      break;
    }

    case 'hv_transmission': {
      // a = Power P (MW), b = Transmission Voltage U (kV), c = Line Resistance R (Ohm)
      // I(kA) = P(MW) / U(kV); P_loss(MW) = I(kA)^2 * R(Ohm)
      const iKa = a / Math.max(1, b);
      const lossMw = iKa * iKa * c;
      const effPct = Math.max(0, ((a - lossMw) / Math.max(0.1, a)) * 100);
      primaryValue = effPct;
      secondaryValue = lossMw;
      if (lossMw >= a) {
        safetyTripped = true;
        safetyReasonZh = '线路热损耗已超过送出功率！请提高输电电压或降低线路电阻。';
        safetyReasonEn = 'Line heat loss exceeds delivered power! Raise transmission voltage.';
      }
      visualNorm = effPct / 100;
      break;
    }

    case 'rlc_resonance': {
      // a = Inductance L (mH), b = Capacitance C (uF), c = Drive Frequency f (Hz)
      // f0 = 1 / (2*pi*sqrt(L*1e-3 * C*1e-6))
      const f0 = 1 / (2 * Math.PI * Math.sqrt(Math.max(1e-12, a * 1e-3 * b * 1e-6)));
      const ratio = c / Math.max(1, f0);
      // Resonant sharpness Q-response 0..100%
      const resonancePct = 100 / Math.sqrt(1 + Math.pow(4 * (ratio - 1 / Math.max(0.05, ratio)), 2));
      primaryValue = f0;
      secondaryValue = resonancePct;
      visualNorm = resonancePct / 100;
      break;
    }

    case 'buck_pwm': {
      // a = Input DC Voltage V_in (V), b = Duty Cycle D (%), c = Load Resistance R (Ohm)
      const vOut = a * (b / 100);
      const pOut = (vOut * vOut) / Math.max(0.5, c);
      primaryValue = vOut;
      secondaryValue = pOut;
      visualNorm = b / 100;
      break;
    }

    case 'solar_mppt': {
      // a = Irradiance G (W/m², 200..1000), b = Operating Voltage V_op (V, 1..40), c = Cell Temp (°C, 15..75)
      // Optimal V_mp shifts slightly down with temperature: V_mp = 30 - 0.12*(T - 25)
      const vMp = Math.max(12, 30 - 0.12 * (c - 25));
      const pMax = (a / 1000) * 300 * Math.max(0.7, 1 - 0.004 * (c - 25));
      // Smooth bell curve peaking at V_op == V_mp
      const delta = (b - vMp) / 10;
      const pActual = Math.max(0, pMax * Math.exp(-delta * delta));
      const mpptPct = (pActual / Math.max(1, pMax)) * 100;
      primaryValue = pActual;
      secondaryValue = mpptPct;
      visualNorm = mpptPct / 100;
      break;
    }

    case 'rc_transient': {
      // a = Resistance R (kOhm), b = Capacitance C (uF), c = Elapsed Time t (ms)
      // tau (ms) = R(kOhm) * C(uF)
      const tauMs = a * b;
      const chargePct = (1 - Math.exp(-c / Math.max(0.1, tauMs))) * 100;
      primaryValue = tauMs;
      secondaryValue = chargePct;
      visualNorm = chargePct / 100;
      break;
    }

    case 'opamp_gain': {
      // a = Feedback Resistor Rf (kOhm), b = Input Resistor Rin (kOhm), c = Input Signal Vin (V)
      const gain = a / Math.max(0.5, b);
      const vOutRaw = gain * c;
      const vOut = Math.min(12, vOutRaw); // 12V supply rail saturation
      primaryValue = vOut;
      secondaryValue = gain;
      if (vOutRaw > 12.2) {
        safetyTripped = true;
        safetyReasonZh = '运放输出已触及 12V 供电轨发生削波失真！请减小增益或输入幅度。';
        safetyReasonEn = 'Op-Amp saturated at 12V supply rail! Reduce gain or input amplitude.';
      }
      visualNorm = Math.min(1, vOut / 12);
      break;
    }

    case 'nyquist_sample': {
      // a = Signal Freq f_sig (kHz), b = Sampling Rate f_s (kHz), c = ADC Bit Depth (bits)
      const nyquistRatio = b / Math.max(0.1, a);
      const snrDb = 6.02 * c + 1.76;
      primaryValue = nyquistRatio;
      secondaryValue = snrDb;
      if (nyquistRatio < 2.0) {
        safetyTripped = false; // Educational aliasing state, not hard damage
      }
      visualNorm = Math.min(1, nyquistRatio / 4);
      break;
    }

    case 'sensor_bridge': {
      // a = Environment Stimulus (Lux/Temp/dB, 10..100), b = Reference Resistor R_ref (kOhm), c = Supply V_cc (V)
      // Sensor R_sens varies inversely with stimulus: R_sens = 100 / a (kOhm)
      const rSens = 100 / Math.max(1, a);
      const vOut = c * (b / (b + rSens));
      primaryValue = vOut;
      secondaryValue = rSens;
      visualNorm = Math.min(1, vOut / Math.max(1, c));
      break;
    }

    case 'cmos_power': {
      // a = Supply Vdd (V, 0.6..3.3), b = Clock Freq f (MHz, 10..1000), c = Load Cap C (pF, 1..20)
      // Dynamic Power (mW) = 0.5 * C(pF)*1e-12 * V^2 * f(MHz)*1e6 * 1e3 = 0.5e-3 * C * V^2 * f
      const pMw = 0.0005 * c * a * a * b;
      // Delay proxy (ns) = (C * V) / max(0.08, (V - 0.35)^2) * 0.25
      const delayNs = (c * a * 0.25) / Math.max(0.08, Math.pow(Math.max(0.2, a - 0.35), 2));
      primaryValue = pMw;
      secondaryValue = delayNs;
      visualNorm = Math.min(1, b / 1000);
      break;
    }

    case 'photon_quantum': {
      // a = Bandgap / Energy E (eV, 1.0..4.0), b = Temp T (K, 4..300), c = Optical/Drive Power (1..10)
      // Emission wavelength lambda (nm) = 1240 / E_g(eV)
      const lambdaNm = 1240 / Math.max(0.5, a);
      // Quantum efficiency / coherence boost at lower temperature
      const coherencePct = Math.min(100, Math.max(5, (1 - (b - 4) / 360) * 100 * (0.6 + c * 0.04)));
      primaryValue = lambdaNm;
      secondaryValue = coherencePct;
      visualNorm = Math.min(1, coherencePct / 100);
      break;
    }
  }

  const primaryInBand =
    primaryValue >= spec.targetMin && primaryValue <= spec.targetMax;
  const hasSecondaryBand =
    spec.secondaryMin !== undefined || spec.secondaryMax !== undefined;
  const secondaryInBand =
    (!hasSecondaryBand) ||
    ((spec.secondaryMin === undefined || secondaryValue >= spec.secondaryMin) &&
      (spec.secondaryMax === undefined || secondaryValue <= spec.secondaryMax));

  const faultActive =
    spec.playMode === 'fault_diagnosis' && !state.faultCleared;

  const passed = !safetyTripped && !faultActive && primaryInBand && secondaryInBand;

  const fmt = (v: number) =>
    Math.abs(v) >= 100 ? v.toFixed(1) : Math.abs(v) >= 10 ? v.toFixed(2) : v.toFixed(2);
  const primaryText = `${fmt(primaryValue)} ${spec.primaryUnit}`;
  const secondaryText = spec.secondaryUnit
    ? `${fmt(secondaryValue)} ${spec.secondaryUnit}`
    : `${fmt(secondaryValue)}`;

  let summaryZh: string;
  let summaryEn: string;
  if (faultActive) {
    const fNameZh = spec.faultLabel?.zh ?? '主回路断路器跳闸';
    const fNameEn = spec.faultLabel?.en ?? 'Main Breaker Tripped';
    summaryZh = `检测到硬件故障【${fNameZh}】：请先在实验画布上点击闪烁的故障点完成排障修复，再继续调校！`;
    summaryEn = `Hardware fault active (${fNameEn}): click the pulsing fault node on the apparatus canvas to repair it first!`;
  } else if (safetyTripped) {
    summaryZh = safetyReasonZh ?? '安全保护触发，请调整参数！';
    summaryEn = safetyReasonEn ?? 'Safety protection triggered!';
  } else if (passed) {
    summaryZh = `实验目标达成！${spec.primaryLabel.zh} = ${primaryText}${
      spec.secondaryLabel ? `，${spec.secondaryLabel.zh} = ${secondaryText}` : ''
    }，精准落入目标区间！`;
    summaryEn = `Target achieved! ${spec.primaryLabel.en} = ${primaryText}${
      spec.secondaryLabel ? `, ${spec.secondaryLabel.en} = ${secondaryText}` : ''
    }!`;
  } else if (!primaryInBand) {
    summaryZh = `当前 ${spec.primaryLabel.zh} = ${primaryText}（目标 ${spec.targetMin}～${spec.targetMax} ${spec.primaryUnit}），继续微调实验参数或直接拖拽画布装置！`;
    summaryEn = `Current ${spec.primaryLabel.en} = ${primaryText} (target ${spec.targetMin}–${spec.targetMax} ${spec.primaryUnit}).`;
  } else {
    summaryZh = `${spec.primaryLabel.zh}已达标（${primaryText}），但 ${spec.secondaryLabel?.zh ?? '副指标'} = ${secondaryText} 超出约束范围，请协同微调参数！`;
    summaryEn = `${spec.primaryLabel.en} is in band, but ${spec.secondaryLabel?.en ?? 'secondary metric'} = ${secondaryText} is outside constraints.`;
  }

  return {
    primaryValue,
    secondaryValue,
    primaryText,
    secondaryText,
    passed,
    primaryInBand,
    secondaryInBand,
    safetyTripped,
    faultActive,
    safetyReasonZh,
    safetyReasonEn,
    summaryZh,
    summaryEn,
    visualNorm,
  };
}
