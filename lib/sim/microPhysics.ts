import { MicroLabState, MicroLabType } from './types';

/* ============================================================================
 * Engine Q: Pure Deterministic Micro-Physics Simulation (Atoms → EM Waves)
 * All formulas are real SI physics (scaled cleanly for interactive visual labs)
 * and 100% decoupled from React UI for fast unit testing via node:test.
 * ========================================================================== */

const ELEMENTS = [
  { z: 1, sym: 'H', zh: '氢', en: 'Hydrogen' },
  { z: 2, sym: 'He', zh: '氦', en: 'Helium' },
  { z: 3, sym: 'Li', zh: '锂', en: 'Lithium' },
  { z: 4, sym: 'Be', zh: '铍', en: 'Beryllium' },
  { z: 5, sym: 'B', zh: '硼', en: 'Boron' },
  { z: 6, sym: 'C', zh: '碳', en: 'Carbon' },
  { z: 7, sym: 'N', zh: '氮', en: 'Nitrogen' },
  { z: 8, sym: 'O', zh: '氧', en: 'Oxygen' },
  { z: 9, sym: 'F', zh: '氟', en: 'Fluorine' },
  { z: 10, sym: 'Ne', zh: '氖', en: 'Neon' },
  { z: 11, sym: 'Na', zh: '钠', en: 'Sodium' },
  { z: 12, sym: 'Mg', zh: '镁', en: 'Magnesium' },
  { z: 13, sym: 'Al', zh: '铝', en: 'Aluminum' },
  { z: 14, sym: 'Si', zh: '硅', en: 'Silicon' },
];

export interface MicroTelemetryRow {
  labelZh: string;
  labelEn: string;
  value: string;
  tone?: 'neutral' | 'ok' | 'warn' | 'accent';
}

export interface MicroPhysicsResult {
  passed: boolean;
  messageZh: string;
  messageEn: string;
  metricValue: number; // Primary numeric metric for scoring
  telemetry: MicroTelemetryRow[];
  // Structured numbers used by the animated canvas renderer
  derived: Record<string, number | string | boolean>;
}

export function getShellDistribution(electrons: number): number[] {
  const caps = [2, 8, 8];
  const shells: number[] = [];
  let rem = Math.max(0, Math.round(electrons));
  for (const cap of caps) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    shells.push(take);
    rem -= take;
  }
  return shells.length > 0 ? shells : [0];
}

export function evaluateMicroLab(
  labType: MicroLabType,
  state: MicroLabState
): MicroPhysicsResult {
  switch (labType) {
    /* -------------------- 0-01: Atom & Charge Origin -------------------- */
    case 'atom_charge': {
      const protons = Math.max(1, Math.min(14, Math.round(state.protons ?? 11)));
      const electrons = Math.max(0, Math.min(16, Math.round(state.electrons ?? 11)));
      const elem = ELEMENTS[protons - 1] ?? ELEMENTS[10];
      const netCharge = protons - electrons; // in units of elementary charge +e
      const chargeStr =
        netCharge === 0
          ? '0 e (电中性)'
          : netCharge > 0
            ? `+${netCharge} e (阳离子 ${elem.sym}${netCharge > 1 ? netCharge : ''}⁺)`
            : `${netCharge} e (阴离子 ${elem.sym}${Math.abs(netCharge) > 1 ? Math.abs(netCharge) : ''}⁻)`;
      const chargeStrEn =
        netCharge === 0
          ? '0 e (Neutral)'
          : netCharge > 0
            ? `+${netCharge} e (Cation ${elem.sym}${netCharge > 1 ? netCharge : ''}⁺)`
            : `${netCharge} e (Anion ${elem.sym}${Math.abs(netCharge) > 1 ? Math.abs(netCharge) : ''}⁻)`;
      const shells = getShellDistribution(electrons);
      const freedElectrons = Math.max(0, protons - electrons);

      // Goal: Strip the single 3s valence electron from Sodium (Z=11 -> 10e⁻, Na⁺ + 1 free electron)
      const passed = protons === 11 && electrons === 10;

      return {
        passed,
        messageZh: passed
          ? '成功电离钠原子！最外层 3s 孤立电子挣脱原子核束缚成为自由电子，同时留下带 +1e 净电荷的 Na⁺ 阳离子——这就是一切电现象的起点！'
          : protons !== 11
            ? `请保持原子核为 11 号钠原子（当前 ${elem.sym}，Z=${protons}），并剥离其最外层 1 个价电子！`
            : electrons > 10
              ? `当前钠原子电子排布为 ${shells.join('-')}（电中性），点击「电离最外层电子」将第 3 层的孤立价电子剥离！`
              : `剥离了过多内层稳定电子（当前 ${electrons} 个电子），请恢复至 10 个电子（2-8 稳定内壳 + 1 个自由电子）！`,
        messageEn: passed
          ? 'Sodium ionized! The lone 3s valence electron escaped as a free charge carrier, leaving a +1e Na⁺ cation—the atomic origin of electricity!'
          : protons !== 11
            ? `Keep Sodium (Z=11, currently ${elem.sym}) and strip its lone outer valence electron!`
            : `Adjust electron count to 10 (stable 2-8 core + 1 freed electron; currently ${electrons}).`,
        metricValue: Math.abs(netCharge),
        telemetry: [
          {
            labelZh: '元素符号',
            labelEn: 'Element',
            value: `${elem.sym} (${elem.zh}, Z=${protons})`,
            tone: 'accent',
          },
          {
            labelZh: '电子壳层',
            labelEn: 'Electron Shells',
            value: shells.join(' - '),
            tone: 'neutral',
          },
          {
            labelZh: '净电荷 q',
            labelEn: 'Net Charge q',
            value: chargeStr,
            tone: passed ? 'ok' : netCharge === 0 ? 'neutral' : 'warn',
          },
          {
            labelZh: '电荷量 (C)',
            labelEn: 'Charge (C)',
            value: `${(netCharge * 1.602).toFixed(3)} × 10⁻¹⁹ C`,
            tone: 'neutral',
          },
        ],
        derived: {
          protons,
          electrons,
          netCharge,
          freedElectrons,
          symbol: elem.sym,
          shellsText: shells.join('-'),
          chargeStrEn,
        },
      };
    }

    /* ---------------- 0-02: Conductor, Insulator & Band Gap ---------------- */
    case 'band_conductor': {
      const material = state.material ?? 'insulator';
      const fieldStrength = Math.max(0, Math.min(10, state.fieldStrength ?? 0));
      const temperatureK = Math.max(100, Math.min(600, state.temperatureK ?? 300));

      const bandGapEv =
        material === 'insulator' ? 9.0 : material === 'semiconductor' ? 1.12 : 0.0;

      // Normalized effective carrier density & current density J (A/mm^2)
      let carrierFactor = 0;
      if (material === 'conductor') {
        // Metallic free-electron sea (slight phonon scattering reduction at high T)
        carrierFactor = 0.85 * (300 / (220 + temperatureK * 0.27));
      } else if (material === 'semiconductor') {
        // Intrinsic thermal excitation rises exponentially with T
        carrierFactor = Math.min(0.28, 0.015 * Math.exp((temperatureK - 300) / 110));
      } else {
        carrierFactor = 0.0;
      }

      const currentDensity = Number((carrierFactor * fieldStrength).toFixed(2));
      const driftMmPerSec = Number((currentDensity * 0.14).toFixed(3));
      const passed = material === 'conductor' && fieldStrength >= 6 && currentDensity >= 4.5;

      return {
        passed,
        messageZh: passed
          ? `自由电子海成功觉醒！铜导体禁带宽度 E_g = 0 eV，外加电场 E = ${fieldStrength.toFixed(1)} V/m 驱动电子定向漂移，电流密度达 ${currentDensity.toFixed(2)} A/mm²！`
          : material !== 'conductor'
            ? material === 'insulator'
              ? '玻璃绝缘体禁带高达 9.0 eV，电子被死死束缚在共价键内无法导电。请切换至「铜导体」释放自由电子海！'
              : `本征硅半导体禁带 1.12 eV，仅有少量热激发载流子（J = ${currentDensity.toFixed(2)} A/mm²）。请切换至「铜导体」观察自由电子海！`
            : `已切换至铜导体，请将外加电场 E 提升至 ≥ 6.0 V/m，使电流密度 J ≥ 4.50 A/mm²（当前 ${currentDensity.toFixed(2)} A/mm²）！`,
        messageEn: passed
          ? `Free electron sea awakened! Copper (E_g = 0 eV) at E = ${fieldStrength.toFixed(1)} V/m achieves J = ${currentDensity.toFixed(2)} A/mm²!`
          : `Switch material to Copper Conductor and raise electric field E ≥ 6.0 V/m so J ≥ 4.50 A/mm² (currently ${currentDensity.toFixed(2)} A/mm²).`,
        metricValue: Math.round(currentDensity * 100),
        telemetry: [
          {
            labelZh: '禁带宽度 E_g',
            labelEn: 'Band Gap E_g',
            value: `${bandGapEv.toFixed(2)} eV`,
            tone: material === 'conductor' ? 'ok' : 'accent',
          },
          {
            labelZh: '外加电场 E',
            labelEn: 'Electric Field E',
            value: `${fieldStrength.toFixed(1)} V/m`,
            tone: fieldStrength >= 6 ? 'ok' : 'neutral',
          },
          {
            labelZh: '电流密度 J',
            labelEn: 'Current Density J',
            value: `${currentDensity.toFixed(2)} A/mm²`,
            tone: passed ? 'ok' : 'warn',
          },
          {
            labelZh: '电子漂移速率 v_d',
            labelEn: 'Drift Velocity v_d',
            value: `${driftMmPerSec.toFixed(3)} mm/s`,
            tone: 'neutral',
          },
        ],
        derived: {
          material,
          bandGapEv,
          fieldStrength,
          temperatureK,
          currentDensity,
          driftMmPerSec,
        },
      };
    }

    /* ---------------- 0-03: Coulomb's Law & Electrostatic Field ---------------- */
    case 'coulomb_field': {
      const q1 = Math.max(-5, Math.min(5, Math.round(state.q1 ?? 2)));
      const q2 = Math.max(-5, Math.min(5, Math.round(state.q2 ?? 2)));
      const r = Math.max(0.8, Math.min(5.0, Number((state.distance ?? 3.0).toFixed(2))));

      // F = k * q1 * q2 / r^2; with q in uC (1e-6 C), k*1e-12 = 8.98755e-3 N = 8.98755 mN
      const signedForceMn = (8.98755 * q1 * q2) / (r * r);
      const forceMagMn = Math.abs(signedForceMn);
      const isAttractive = signedForceMn < 0;
      const midFieldKvPerM = Math.abs((8.98755 * (q1 - q2)) / ((r / 2) * (r / 2)));

      const passed = isAttractive && forceMagMn >= 35.0 && forceMagMn <= 45.0;

      return {
        passed,
        messageZh: passed
          ? `库仑力精准锁定！异号电荷相互吸引，|F| = k·|q₁q₂|/r² = ${forceMagMn.toFixed(1)} mN（目标 35~45 mN），电场线从正电荷优雅汇入负电荷！`
          : !isAttractive
            ? q1 === 0 || q2 === 0
              ? '存在零电荷，静电力为 0 mN。请赋予 q₁ 与 q₂ 异号电荷（一正一负）！'
              : `当前为同号电荷相斥（F = +${forceMagMn.toFixed(1)} mN）。请将 q₁、q₂ 调为异号电荷产生吸引力，并微调距离 r 使 |F| 落在 35～45 mN！`
            : `已产生静电吸引力，当前 |F| = ${forceMagMn.toFixed(1)} mN，请调节电荷量或间距 r 使 |F| 落在 35.0～45.0 mN 之间！`,
        messageEn: passed
          ? `Coulomb lock achieved! Opposite charges attract with |F| = ${forceMagMn.toFixed(1)} mN (target 35–45 mN)!`
          : `Set opposite charges (q₁·q₂ < 0) and adjust distance r so attractive force |F| is between 35.0 and 45.0 mN (now ${forceMagMn.toFixed(1)} mN).`,
        metricValue: Math.round(forceMagMn * 10),
        telemetry: [
          {
            labelZh: '相互作用类型',
            labelEn: 'Interaction',
            value:
              q1 === 0 || q2 === 0
                ? '无静电力'
                : isAttractive
                  ? '异号相吸 (Attract)'
                  : '同号相斥 (Repel)',
            tone: isAttractive ? 'ok' : 'warn',
          },
          {
            labelZh: '库仑力 |F|',
            labelEn: 'Coulomb Force |F|',
            value: `${forceMagMn.toFixed(1)} mN`,
            tone: passed ? 'ok' : 'accent',
          },
          {
            labelZh: '电荷间距 r',
            labelEn: 'Distance r',
            value: `${r.toFixed(2)} m`,
            tone: 'neutral',
          },
          {
            labelZh: '中点场强 |E_mid|',
            labelEn: 'Midpoint |E|',
            value: `${midFieldKvPerM.toFixed(1)} kV/m`,
            tone: 'neutral',
          },
        ],
        derived: {
          q1,
          q2,
          r,
          signedForceMn,
          forceMagMn,
          isAttractive,
          midFieldKvPerM,
        },
      };
    }

    /* ------------ 0-04: Potential Difference, Drift & Microscopic Ohm ------------ */
    case 'electron_drift': {
      const voltage = Math.max(0, Math.min(12, Number((state.voltage ?? 3.0).toFixed(1))));
      const lengthFactor = Math.max(0.5, Math.min(3.0, Number((state.lengthFactor ?? 2.0).toFixed(2))));
      const tempScattering = Math.max(1.0, Math.min(4.0, Number((state.tempScattering ?? 2.5).toFixed(2))));

      const resistance = Number((1.2 * lengthFactor * tempScattering).toFixed(2));
      const current = resistance > 0 ? voltage / resistance : 0;
      const joulePower = voltage * current;
      const driftVelocity = current * 0.18; // scaled mm/s for visual readability

      const passed = current >= 2.2 && current <= 2.8 && joulePower <= 18.0;

      return {
        passed,
        messageZh: passed
          ? `宏观欧姆定律的微观真相达成！自由电子逆电场定向漂移（- → +），形成 I = ${current.toFixed(2)} A 的稳定电流，晶格碰撞焦耳热 ${joulePower.toFixed(1)} W 处于安全区间！`
          : joulePower > 18.0
            ? `晶格热耗散过大（P = ${joulePower.toFixed(1)} W > 18.0 W）！降低电压同时缩短导线或降低晶格散射（降温），保持 I 在 2.2～2.8 A！`
            : `当前微观漂移电流 I = ${current.toFixed(2)} A（目标 2.20～2.80 A，且焦耳热 P ≤ 18.0 W）。调节电势差 V、导线长度与晶格散射阻力！`,
        messageEn: passed
          ? `Microscopic Ohm’s Law mastered! Electrons drift (- → +) producing I = ${current.toFixed(2)} A with safe lattice heating (${joulePower.toFixed(1)} W ≤ 18 W)!`
          : `Tune voltage, wire length, and lattice scattering for I ∈ [2.20, 2.80] A and P ≤ 18.0 W (now I = ${current.toFixed(2)} A, P = ${joulePower.toFixed(1)} W).`,
        metricValue: Math.round(joulePower * 10),
        telemetry: [
          {
            labelZh: '等效电阻 R',
            labelEn: 'Resistance R',
            value: `${resistance.toFixed(2)} Ω`,
            tone: 'neutral',
          },
          {
            labelZh: '电流 I = V/R',
            labelEn: 'Current I',
            value: `${current.toFixed(2)} A`,
            tone: current >= 2.2 && current <= 2.8 ? 'ok' : 'warn',
          },
          {
            labelZh: '焦耳发热 P',
            labelEn: 'Joule Heat P',
            value: `${joulePower.toFixed(1)} W`,
            tone: joulePower <= 18 ? 'ok' : 'warn',
          },
          {
            labelZh: '电子漂移 v_d',
            labelEn: 'Drift Speed v_d',
            value: `${driftVelocity.toFixed(2)} mm/s (-→+)`,
            tone: 'accent',
          },
        ],
        derived: {
          voltage,
          lengthFactor,
          tempScattering,
          resistance,
          current,
          joulePower,
          driftVelocity,
        },
      };
    }

    /* ---------------- 0-05: Oersted Effect & Solenoid Electromagnet ---------------- */
    case 'oersted_solenoid': {
      const current = Math.max(-6, Math.min(6, Number((state.current ?? 1.0).toFixed(1))));
      const turns = Math.max(10, Math.min(100, Math.round(state.turns ?? 20)));
      const coreType = state.coreType ?? 'air';
      const muR = coreType === 'iron' ? 50 : 1;
      const mu0 = 4 * Math.PI * 1e-7; // T·m/A
      const lengthM = 0.1; // 10cm solenoid
      // B in mT
      const bFieldMt = mu0 * muR * (turns / lengthM) * current * 1000;
      const bMagMt = Math.abs(bFieldMt);
      const armaturePulled = bFieldMt >= 250;

      const passed = coreType === 'iron' && armaturePulled;

      return {
        passed,
        messageZh: passed
          ? `电生磁成功吸合！插入软铁芯后磁导率放大 50 倍，螺线管内部磁感应强度达 B = +${bFieldMt.toFixed(0)} mT（右端 N 极），成功吸合铁质衔铁！`
          : coreType !== 'iron'
            ? `空心线圈磁通密度仅 ${bFieldMt.toFixed(1)} mT（空气 μ_r = 1），请插入「软铁芯（μ_r = 50）」显著聚磁！`
            : bFieldMt < 0
              ? `当前电流为负值（右端为 S 极，B = ${bFieldMt.toFixed(0)} mT）。请按右手螺旋定则改用正向电流（I > 0）使右端呈 N 极且 B ≥ 250 mT！`
              : `磁感应强度 B = +${bFieldMt.toFixed(0)} mT 尚未达到 250 mT 吸合阈值，请增加线圈匝数 N 或提高正向电流 I！`,
        messageEn: passed
          ? `Electromagnet energized! Soft iron core (μ_r=50) boosts B to +${bFieldMt.toFixed(0)} mT (North on right), pulling the armature closed!`
          : `Insert the soft-iron core and increase turns/positive current so B ≥ +250 mT (currently ${bFieldMt.toFixed(1)} mT).`,
        metricValue: Math.round(bMagMt),
        telemetry: [
          {
            labelZh: '磁芯相对磁导率',
            labelEn: 'Core μ_r',
            value: coreType === 'iron' ? '软铁芯 (μ_r = 50)' : '空心 (μ_r = 1)',
            tone: coreType === 'iron' ? 'ok' : 'warn',
          },
          {
            labelZh: '磁感应强度 B',
            labelEn: 'Magnetic Flux B',
            value: `${bFieldMt >= 0 ? '+' : ''}${bFieldMt.toFixed(1)} mT`,
            tone: passed ? 'ok' : 'accent',
          },
          {
            labelZh: '右手定则极性',
            labelEn: 'Polarity (RHR)',
            value: current === 0 ? '无磁场' : current > 0 ? '左 S — 右 N' : '左 N — 右 S',
            tone: current > 0 ? 'ok' : 'neutral',
          },
          {
            labelZh: '衔铁状态',
            labelEn: 'Armature',
            value: armaturePulled ? '已吸合 (≥250 mT)' : '未吸合',
            tone: armaturePulled ? 'ok' : 'neutral',
          },
        ],
        derived: {
          current,
          turns,
          coreType,
          muR,
          bFieldMt,
          armaturePulled,
        },
      };
    }

    /* ---------------- 0-06: Faraday Induction & AC Generator ---------------- */
    case 'faraday_induction': {
      const omega = Math.max(0, Math.min(120, Math.round(state.omega ?? 15)));
      const coilTurns = Math.max(5, Math.min(50, Math.round(state.coilTurns ?? 10)));
      const magnetB = Math.max(0.2, Math.min(1.5, Number((state.magnetB ?? 0.5).toFixed(2))));

      const areaM2 = 0.008; // 80 cm^2 coil loop area
      const peakEmf = coilTurns * magnetB * areaM2 * omega; // E_max = N * B * A * omega
      const rmsEmf = peakEmf / Math.SQRT2;
      const freqHz = omega / (2 * Math.PI);

      const emfOk = peakEmf >= 10.0 && peakEmf <= 14.0;
      const freqOk = freqHz >= 8.0 && freqHz <= 12.0;
      const passed = emfOk && freqOk;

      return {
        passed,
        messageZh: passed
          ? `法拉第磁生电成功并网！切割磁感线感生出平滑正弦交流电：峰值 E_max = ${peakEmf.toFixed(1)} V（有效值 ${rmsEmf.toFixed(1)} V），频率 f = ${freqHz.toFixed(1)} Hz！`
          : !freqOk
            ? `转子角速度 ω = ${omega} rad/s 对应交流频率 f = ${freqHz.toFixed(1)} Hz（目标 8.0～12.0 Hz，即 ω ≈ 51～75 rad/s），请先校准转速！`
            : `频率已达标（${freqHz.toFixed(1)} Hz），当前峰值电动势 E_max = ${peakEmf.toFixed(1)} V（目标 10.0～14.0 V），请调节线圈匝数 N 或磁体强度 B！`,
        messageEn: passed
          ? `AC Generator synchronized! Induced sine wave hits E_peak = ${peakEmf.toFixed(1)} V (RMS ${rmsEmf.toFixed(1)} V) at f = ${freqHz.toFixed(1)} Hz!`
          : `Target E_peak ∈ [10.0, 14.0] V and f ∈ [8.0, 12.0] Hz (now ${peakEmf.toFixed(1)} V, ${freqHz.toFixed(1)} Hz).`,
        metricValue: Math.round(peakEmf * 10),
        telemetry: [
          {
            labelZh: '峰值电动势 E_max',
            labelEn: 'Peak EMF E_max',
            value: `${peakEmf.toFixed(2)} V`,
            tone: emfOk ? 'ok' : 'warn',
          },
          {
            labelZh: '交流有效值 V_rms',
            labelEn: 'AC RMS Voltage',
            value: `${rmsEmf.toFixed(2)} V`,
            tone: 'accent',
          },
          {
            labelZh: '交流频率 f',
            labelEn: 'Frequency f',
            value: `${freqHz.toFixed(2)} Hz`,
            tone: freqOk ? 'ok' : 'warn',
          },
          {
            labelZh: '角速度 ω',
            labelEn: 'Angular Speed ω',
            value: `${omega} rad/s`,
            tone: 'neutral',
          },
        ],
        derived: {
          omega,
          coilTurns,
          magnetB,
          peakEmf,
          rmsEmf,
          freqHz,
        },
      };
    }

    /* ---------------- 0-07: Silicon Doping & PN Junction ---------------- */
    case 'pn_junction': {
      const pDoping = Math.max(0, Math.min(5, Math.round(state.pDoping ?? 0)));
      const nDoping = Math.max(0, Math.min(5, Math.round(state.nDoping ?? 0)));
      const biasVoltage = Math.max(-3.0, Math.min(2.0, Number((state.biasVoltage ?? 0).toFixed(2))));

      const junctionFormed = pDoping >= 3 && nDoping >= 3;
      const vBuiltIn = junctionFormed ? 0.7 : 0.0;
      const depletionWidth = junctionFormed
        ? Math.max(0.08, Math.min(2.4, Math.sqrt(Math.max(0.04, vBuiltIn - biasVoltage))))
        : 0;

      let currentMa = 0;
      if (junctionFormed) {
        if (biasVoltage > 0.35) {
          // Smooth Shockley-like conduction above 0.7V barrier
          currentMa = Math.min(250, 0.25 * Math.exp((biasVoltage - 0.35) * 6.8));
        } else {
          // Tiny reverse leakage
          currentMa = -0.01;
        }
      } else {
        // Pure or single-sided silicon (no rectifying PN junction!)
        currentMa = biasVoltage * 0.4;
      }

      const passed =
        junctionFormed && biasVoltage >= 0.85 && currentMa >= 15.0 && currentMa <= 120.0;

      return {
        passed,
        messageZh: passed
          ? `硅芯片心脏诞生！硼（P型空穴）与磷（N型电子）构成 PN 结，正向偏压 ${biasVoltage.toFixed(2)} V 压扁耗尽层势垒，导通电流达 ${currentMa.toFixed(1)} mA（反向则彻底截止）！`
          : !junctionFormed
            ? `尚未形成完整 PN 结：请将左侧硼（B，P型空穴）与右侧磷（P，N型电子）掺杂浓度均提升至 ≥ 3 级！`
            : biasVoltage < 0.7
              ? `PN 结内建势垒约 0.70 V（当前偏压 ${biasVoltage.toFixed(2)} V，耗尽层阻挡载流子）。请施加正向偏压（≥ +0.85 V）导通 PN 结！`
              : currentMa > 120.0
                ? `正向偏压过高（${biasVoltage.toFixed(2)} V），电流飙升至 ${currentMa.toFixed(0)} mA 存在热击穿风险！请回调偏压使导通电流落在 15～120 mA！`
                : `导通电流 ${currentMa.toFixed(1)} mA 偏小，请微调正向偏压至 0.95～1.20 V 使 I_d 落在 15～120 mA！`,
        messageEn: passed
          ? `PN Junction conducting! P/N doping + forward bias ${biasVoltage.toFixed(2)} V collapsed the depletion barrier to ${currentMa.toFixed(1)} mA!`
          : `Set P-doping ≥ 3, N-doping ≥ 3, and forward bias so I_d ∈ [15, 120] mA (now ${currentMa.toFixed(1)} mA).`,
        metricValue: Math.round(Math.max(0, currentMa)),
        telemetry: [
          {
            labelZh: 'PN 结状态',
            labelEn: 'Junction Status',
            value: junctionFormed
              ? biasVoltage >= 0.7
                ? '正向导通 (Forward)'
                : biasVoltage < 0
                  ? '反向截止 (Reverse)'
                  : '势垒平衡 (0.7V)'
              : '未形成 PN 结',
            tone: passed ? 'ok' : junctionFormed ? 'accent' : 'warn',
          },
          {
            labelZh: '耗尽层宽度',
            labelEn: 'Depletion Width',
            value: junctionFormed ? `${depletionWidth.toFixed(2)} μm` : '无势垒',
            tone: 'neutral',
          },
          {
            labelZh: '外加偏压 V_bias',
            labelEn: 'Bias Voltage',
            value: `${biasVoltage >= 0 ? '+' : ''}${biasVoltage.toFixed(2)} V`,
            tone: 'neutral',
          },
          {
            labelZh: '结电流 I_d',
            labelEn: 'Junction Current',
            value: `${currentMa.toFixed(1)} mA`,
            tone: passed ? 'ok' : currentMa > 120 ? 'warn' : 'accent',
          },
        ],
        derived: {
          pDoping,
          nDoping,
          biasVoltage,
          junctionFormed,
          depletionWidth,
          currentMa,
        },
      };
    }

    /* ---------------- 0-08: Maxwell's Electromagnetic Wave (Boss) ---------------- */
    case 'maxwell_wave': {
      const frequencyMHz = Math.max(10, Math.min(200, Math.round(state.frequencyMHz ?? 40)));
      const permittivity = Math.max(1.0, Math.min(4.0, Number((state.permittivity ?? 1.0).toFixed(2))));
      const amplitude = Math.max(1, Math.min(10, Math.round(state.amplitude ?? 4)));

      // c = 300 m·MHz -> v = c / sqrt(eps_r), lambda = v / f
      const waveSpeedRatio = 1 / Math.sqrt(permittivity); // v / c
      const waveSpeedKmS = 299792 * waveSpeedRatio;
      const wavelengthM = (300 * waveSpeedRatio) / frequencyMHz;

      const lambdaOk = wavelengthM >= 2.8 && wavelengthM <= 3.2;
      const ampOk = amplitude >= 6;
      const passed = lambdaOk && ampOk;

      return {
        passed,
        messageZh: passed
          ? `麦克斯韦统一达成！振荡偶极子激发正交交变的电场 E 与磁场 B（E ⊥ B ⊥ c），以 ${(waveSpeedRatio * 100).toFixed(0)}% 光速辐射出 λ = ${wavelengthM.toFixed(2)} m 的标准电磁波！`
          : !lambdaOk
            ? `当前波长 λ = v/f = ${wavelengthM.toFixed(2)} m（目标 2.80～3.20 m）。提示：真空（ε_r = 1）中 100 MHz 恰好对应 3.00 m 波长，或在介电介质中按 √ε_r 缩放频率！`
            : `波长已精准谐振（λ = ${wavelengthM.toFixed(2)} m），请将辐射振幅提升至 ≥ 6 以满足远场通信信噪比！`,
        messageEn: passed
          ? `Maxwell’s Wave locked! Orthogonal E ⊥ B fields propagate at ${(waveSpeedRatio * 100).toFixed(0)}% c with λ = ${wavelengthM.toFixed(2)} m!`
          : `Tune frequency & permittivity ε_r so λ ∈ [2.80, 3.20] m and amplitude ≥ 6 (currently λ = ${wavelengthM.toFixed(2)} m, amp = ${amplitude}).`,
        metricValue: Math.round(wavelengthM * 100),
        telemetry: [
          {
            labelZh: '电磁波波长 λ',
            labelEn: 'Wavelength λ',
            value: `${wavelengthM.toFixed(2)} m`,
            tone: lambdaOk ? 'ok' : 'warn',
          },
          {
            labelZh: '传播速度 v',
            labelEn: 'Wave Speed v',
            value: `${(waveSpeedRatio * 100).toFixed(0)}% c (${Math.round(waveSpeedKmS).toLocaleString()} km/s)`,
            tone: 'accent',
          },
          {
            labelZh: '振荡频率 f',
            labelEn: 'Frequency f',
            value: `${frequencyMHz} MHz`,
            tone: 'neutral',
          },
          {
            labelZh: '空间相位关系',
            labelEn: 'Orthogonality',
            value: 'E ⊥ B ⊥ k (横波)',
            tone: passed ? 'ok' : 'neutral',
          },
        ],
        derived: {
          frequencyMHz,
          permittivity,
          amplitude,
          waveSpeedRatio,
          wavelengthM,
        },
      };
    }
  }
}
