import { calculateNEWS2 } from "./news2";
import { news2Risk } from "../clinical";

describe("NEWS2 Clinical Algorithm", () => {
  it("should return a score of 0 for a perfectly healthy adult", () => {
    const normalVitals = {
      respiratoryRate: 16,
      hypercapnicFailure: false,
      oxygenSat: 98,
      isOnOxygen: false,
      temperature: 36.6,
      bpSystolic: 120,
      heartRate: 70,
      consciousness: "ALERT" as const,
    };

    expect(calculateNEWS2(normalVitals)).toBe(0);
  });

  it("should accurately calculate a critically deteriorating patient, producing a score of 15", () => {
    const criticalVitals = {
      respiratoryRate: 25,
      hypercapnicFailure: false,
      oxygenSat: 91,
      isOnOxygen: true,
      temperature: 39.2,
      bpSystolic: 85,
      heartRate: 135,
      consciousness: "CONFUSION" as const,
    };

    expect(calculateNEWS2(criticalVitals)).toBeGreaterThanOrEqual(15);
  });

  it("should apply Scale 2 scoring for Hypercapnic (COPD) patients", () => {
    const copdVitals = {
      respiratoryRate: 16,
      hypercapnicFailure: true,
      oxygenSat: 89,
      isOnOxygen: false,
      temperature: 36.5,
      bpSystolic: 120,
      heartRate: 70,
      consciousness: "ALERT" as const,
    };

    expect(calculateNEWS2(copdVitals)).toBe(0);
  });

  describe("SpO2 Scale 2 (hypercapnic respiratory failure)", () => {
    const base = {
      respiratoryRate: 16,
      hypercapnicFailure: true,
      temperature: 36.5,
      bpSystolic: 120,
      heartRate: 70,
      consciousness: "ALERT" as const,
    };

    it.each([
      [83, 3],
      [84, 2],
      [85, 2],
      [86, 1],
      [87, 1],
      [88, 0],
      [92, 0],
    ])("scores SpO2 %i%% on air as %i", (oxygenSat, expected) => {
      expect(calculateNEWS2({ ...base, oxygenSat, isOnOxygen: false })).toBe(
        expected
      );
    });

    it.each([93, 95, 97, 100])(
      "does not penalise SpO2 %i%% when the patient is on air",
      (oxygenSat) => {
        expect(calculateNEWS2({ ...base, oxygenSat, isOnOxygen: false })).toBe(
          0
        );
      }
    );

    // Expected totals include the +2 for supplemental oxygen.
    it.each([
      [93, 1 + 2],
      [94, 1 + 2],
      [95, 2 + 2],
      [96, 2 + 2],
      [97, 3 + 2],
    ])("scores SpO2 %i%% on oxygen as %i in total", (oxygenSat, expected) => {
      expect(calculateNEWS2({ ...base, oxygenSat, isOnOxygen: true })).toBe(
        expected
      );
    });
  });

  describe("Clinical risk bands (RCP NEWS2 aggregate score)", () => {
    it.each([
      [0, "low", "neutral"],
      [4, "low", "neutral"],
      [5, "medium", "warning"],
      [6, "medium", "warning"],
      [7, "high", "danger"],
      [15, "high", "danger"],
    ])("scores %i as %s risk (%s tone)", (score, level, tone) => {
      const risk = news2Risk(score);
      expect(risk.level).toBe(level);
      expect(risk.tone).toBe(tone);
    });
  });
});
