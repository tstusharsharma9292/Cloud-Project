import {
  ABES_RATE_CARD,
  IaaSSize,
  SYSTEM_PARAMETERS,
} from "@/config/cloudwise";

export interface WorkloadInput {
  name?: string;
  users: number;
  hourlyRps: number[]; // length 24
  storageGb: number;
  dataOutGb: number;
  osControlNeeded: boolean;
  dataMustStayOnCampus: boolean;
  iaasSize: IaaSSize;
}

export interface CostBreakdown {
  id: string;
  label: string;
  computeInr: number;
  storageInr: number;
  transferInr: number;
  totalInr: number;
  notes: string;
}

export interface HourlyElasticityPoint {
  hour: number;
  hourLabel: string;
  rps: number;
  neededInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  slaBreach: boolean;
  shortfallInstances: number;
}

export interface ElasticitySummary {
  hourly: HourlyElasticityPoint[];
  peakInstances: number;
  totalNeededInstanceHours24h: number;
  totalFixedInstanceHours24h: number;
  overProvisioningWastePct: number;
  monthlyElasticComputeInr: number;
  monthlyFixedComputeInr: number;
  monthlyMoneySavedInr: number;
  slaBreachHours: number[];
  slaBreachCount: number;
}

export interface MixedPlanResult {
  optimalReservedInstances: number;
  peakInstances: number;
  reservedComputeInr: number;
  onDemandBurstComputeInr: number;
  storageInr: number;
  transferInr: number;
  totalInr: number;
  savingsVsOnDemandInr: number;
  savingsVsReservedInr: number;
}

export interface BreakEvenPoint {
  month: number;
  onPremiseCumulativeInr: number;
  bestCloudCumulativeInr: number;
}

export interface BreakEvenResult {
  breakEvenMonth: number | null;
  bestCloudLabel: string;
  bestCloudMonthlyInr: number;
  onPremiseServersRequired: number;
  series: BreakEvenPoint[];
}

export interface RecommendationResult {
  serviceModel: "IaaS" | "PaaS" | "SaaS" | "On-Premise";
  deploymentModel: "Public" | "Private" | "Hybrid" | "Community";
  reasons: string[];
  matchedRuleIds: string[];
}

export interface AdvisorResult {
  input: WorkloadInput;
  recommendation: RecommendationResult;
  costs: CostBreakdown[];
  elasticity: ElasticitySummary;
  mixedPlan: MixedPlanResult;
  breakEven: BreakEvenResult;
}

export function validateWorkloadInput(raw: Partial<WorkloadInput>): {
  valid: boolean;
  errors: string[];
  data?: WorkloadInput;
} {
  const errors: string[] = [];

  const users = Number(raw.users);
  if (!Number.isFinite(users) || users < 1 || users > 1000000) {
    errors.push("Users must be a number between 1 and 1,000,000.");
  }

  const storageGb = Number(raw.storageGb);
  if (!Number.isFinite(storageGb) || storageGb < 0 || storageGb > 1000000) {
    errors.push("Storage (GB) must be between 0 and 1,000,000.");
  }

  const dataOutGb = Number(raw.dataOutGb);
  if (!Number.isFinite(dataOutGb) || dataOutGb < 0 || dataOutGb > 1000000) {
    errors.push("Data transfer out (GB) must be between 0 and 1,000,000.");
  }

  if (!Array.isArray(raw.hourlyRps) || raw.hourlyRps.length !== 24) {
    errors.push("hourlyRps must be an array of exactly 24 hourly numbers.");
  } else {
    const badIdx = raw.hourlyRps.findIndex(
      (v) => !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 1000000
    );
    if (badIdx !== -1) {
      errors.push(`hourlyRps[${badIdx}] must be a non-negative number.`);
    }
  }

  const iaasSize: IaaSSize =
    raw.iaasSize === "small" || raw.iaasSize === "medium" || raw.iaasSize === "large"
      ? raw.iaasSize
      : "medium";

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Custom Workload",
      users: Math.round(users),
      hourlyRps: raw.hourlyRps!.map((v) => Math.max(0, Number(v))),
      storageGb,
      dataOutGb,
      osControlNeeded: Boolean(raw.osControlNeeded),
      dataMustStayOnCampus: Boolean(raw.dataMustStayOnCampus),
      iaasSize,
    },
  };
}

export function calculateInstancesNeeded(rps: number, capacityRps: number): number {
  const effectiveCapacity = capacityRps * SYSTEM_PARAMETERS.targetUtilisation;
  return Math.max(
    SYSTEM_PARAMETERS.minimumInstances,
    Math.ceil(rps / effectiveCapacity)
  );
}

export function simulateElasticity(
  hourlyRps: number[],
  hourlyRateInr: number,
  capacityRps: number
): ElasticitySummary {
  const needed = hourlyRps.map((rps) => calculateInstancesNeeded(rps, capacityRps));
  const peakInstances = Math.max(...needed);

  const hourly: HourlyElasticityPoint[] = [];
  const slaBreachHours: number[] = [];

  for (let h = 0; h < 24; h++) {
    // At hour 0, initial baseline equals needed[0].
    // For h >= 1, a scale-up requested at h takes 1 hour (available at h+1),
    // so active capacity at h is capped by needed[h-1] when scaling up.
    const active =
      h === 0
        ? needed[0]
        : needed[h] <= needed[h - 1]
          ? needed[h]
          : needed[h - 1];

    const slaBreach = active < needed[h];
    if (slaBreach) {
      slaBreachHours.push(h);
    }

    hourly.push({
      hour: h,
      hourLabel: `${String(h).padStart(2, "0")}:00`,
      rps: hourlyRps[h],
      neededInstances: needed[h],
      activeInstances: active,
      fixedPeakInstances: peakInstances,
      slaBreach,
      shortfallInstances: Math.max(0, needed[h] - active),
    });
  }

  const totalNeededInstanceHours24h = needed.reduce((acc, v) => acc + v, 0);
  const totalFixedInstanceHours24h = peakInstances * 24;

  const overProvisioningWastePct =
    totalFixedInstanceHours24h > 0
      ? Number(
          (
            ((totalFixedInstanceHours24h - totalNeededInstanceHours24h) /
              totalFixedInstanceHours24h) *
            100
          ).toFixed(1)
        )
      : 0;

  const monthlyElasticComputeInr =
    totalNeededInstanceHours24h * SYSTEM_PARAMETERS.daysPerMonth * hourlyRateInr;
  const monthlyFixedComputeInr =
    totalFixedInstanceHours24h * SYSTEM_PARAMETERS.daysPerMonth * hourlyRateInr;

  return {
    hourly,
    peakInstances,
    totalNeededInstanceHours24h,
    totalFixedInstanceHours24h,
    overProvisioningWastePct,
    monthlyElasticComputeInr,
    monthlyFixedComputeInr,
    monthlyMoneySavedInr: monthlyFixedComputeInr - monthlyElasticComputeInr,
    slaBreachHours,
    slaBreachCount: slaBreachHours.length,
  };
}

export function recommendModels(
  input: WorkloadInput,
  costs: CostBreakdown[],
  elasticity: ElasticitySummary
): RecommendationResult {
  const reasons: string[] = [];
  const matchedRuleIds: string[] = [];

  const peakRps = Math.max(...input.hourlyRps);
  const avgRps = input.hourlyRps.reduce((a, b) => a + b, 0) / 24;
  const peakToAvgRatio = avgRps > 0 ? peakRps / avgRps : 1;

  // Deployment model rules
  let deploymentModel: RecommendationResult["deploymentModel"] = "Public";
  if (input.dataMustStayOnCampus && peakToAvgRatio >= 1.8) {
    deploymentModel = "Hybrid";
    matchedRuleIds.push("D1-HYBRID-CAMPUS-BURST");
    reasons.push(
      `Data must stay on campus, and traffic has sharp spikes (peak/avg ratio ${peakToAvgRatio.toFixed(1)}×), so Hybrid keeps sensitive data on-campus while bursting peak load to public cloud.`
    );
  } else if (input.dataMustStayOnCampus) {
    deploymentModel = "Private";
    matchedRuleIds.push("D2-PRIVATE-CAMPUS");
    reasons.push(
      "Data must remain on campus with steady/predictable traffic, requiring a Private deployment."
    );
  } else {
    deploymentModel = "Public";
    matchedRuleIds.push("D3-PUBLIC-DEFAULT");
    reasons.push(
      "No campus data-residency restriction is set, so Public cloud gives the lowest entry cost and full elasticity."
    );
  }

  // Service model rules
  const saasCost = costs.find((c) => c.id === "saas")?.totalInr ?? Infinity;
  const paasCost = costs.find((c) => c.id === "paas")?.totalInr ?? Infinity;
  const iaasOnDemandCost = costs.find((c) => c.id === "iaas-ondemand")?.totalInr ?? Infinity;
  const iaasReservedCost = costs.find((c) => c.id === "iaas-reserved")?.totalInr ?? Infinity;
  const onPremCost = costs.find((c) => c.id === "on-premise")?.totalInr ?? Infinity;

  let serviceModel: RecommendationResult["serviceModel"] = "PaaS";

  if (input.dataMustStayOnCampus && deploymentModel === "Private" && onPremCost <= Math.min(iaasOnDemandCost, paasCost)) {
    serviceModel = "On-Premise";
    matchedRuleIds.push("S1-ONPREM-CAMPUS-CHEAPEST");
    reasons.push(
      "On-Premise server is both campus-compliant and more economical than cloud for this steady workload."
    );
  } else if (input.osControlNeeded) {
    serviceModel = "IaaS";
    matchedRuleIds.push("S2-IAAS-OS-CONTROL");
    reasons.push(
      `OS-level control is required, ruling out PaaS/SaaS; IaaS (${ABES_RATE_CARD.iaas[input.iaasSize].name}) is recommended${iaasReservedCost < iaasOnDemandCost ? " (Reserved or Mixed plan lowers cost further)" : ""}.`
    );
  } else if (saasCost < paasCost && saasCost < iaasOnDemandCost && input.users <= 500) {
    serviceModel = "SaaS";
    matchedRuleIds.push("S3-SAAS-LOW-USER-COST");
    reasons.push(
      `With ${input.users} users and no OS-level control needed, SaaS (₹${ABES_RATE_CARD.saas.monthlyPerUserInr}/user/mo) is cheaper and eliminates scaling management.`
    );
  } else {
    serviceModel = "PaaS";
    matchedRuleIds.push("S4-PAAS-MANAGED-ELASTIC");
    reasons.push(
      `Without OS-level control requirements, PaaS (₹${ABES_RATE_CARD.paas.hourlyRateInr}/hr, ${ABES_RATE_CARD.paas.capacityRps} req/s) handles ${elasticity.overProvisioningWastePct}% traffic variability automatically with minimal ops overhead.`
    );
  }

  return {
    serviceModel,
    deploymentModel,
    reasons,
    matchedRuleIds,
  };
}

export function runAdvisor(rawInput: WorkloadInput): AdvisorResult {
  const vm = ABES_RATE_CARD.iaas[rawInput.iaasSize];
  const storageInr = rawInput.storageGb * ABES_RATE_CARD.storagePerGbMonthInr;
  const transferInr = rawInput.dataOutGb * ABES_RATE_CARD.dataTransferOutPerGbInr;

  // 1. Elasticity simulation on selected IaaS VM
  const elasticity = simulateElasticity(
    rawInput.hourlyRps,
    vm.hourlyRateInr,
    vm.capacityRps
  );

  // 2. Monthly costs across all 5 options
  const iaasOnDemandCompute = elasticity.monthlyElasticComputeInr;
  const iaasReservedCompute =
    elasticity.peakInstances *
    SYSTEM_PARAMETERS.hoursPerMonth *
    vm.hourlyRateInr *
    (1 - ABES_RATE_CARD.reservedDiscount);

  const paasHourlyNeeded = rawInput.hourlyRps.map((rps) =>
    calculateInstancesNeeded(rps, ABES_RATE_CARD.paas.capacityRps)
  );
  const paasCompute =
    paasHourlyNeeded.reduce((a, b) => a + b, 0) *
    SYSTEM_PARAMETERS.daysPerMonth *
    ABES_RATE_CARD.paas.hourlyRateInr;

  const saasCompute = rawInput.users * ABES_RATE_CARD.saas.monthlyPerUserInr;

  const peakRps = Math.max(...rawInput.hourlyRps);
  const onPremServersRequired = calculateInstancesNeeded(
    peakRps,
    ABES_RATE_CARD.onPremise.capacityRps
  );
  const onPremMonthlyAmortized =
    (ABES_RATE_CARD.onPremise.oneTimeCapexInr /
      SYSTEM_PARAMETERS.onPremiseAmortisationMonths +
      ABES_RATE_CARD.onPremise.monthlyUpkeepInr) *
    onPremServersRequired;

  const costs: CostBreakdown[] = [
    {
      id: "iaas-ondemand",
      label: `On-Demand ${vm.name}`,
      computeInr: Math.round(iaasOnDemandCompute),
      storageInr: Math.round(storageInr),
      transferInr: Math.round(transferInr),
      totalInr: Math.round(iaasOnDemandCompute + storageInr + transferInr),
      notes: `${elasticity.totalNeededInstanceHours24h * 30} instance-hrs/mo @ ₹${vm.hourlyRateInr}/hr`,
    },
    {
      id: "iaas-reserved",
      label: `Reserved ${vm.name} (40% off)`,
      computeInr: Math.round(iaasReservedCompute),
      storageInr: Math.round(storageInr),
      transferInr: Math.round(transferInr),
      totalInr: Math.round(iaasReservedCompute + storageInr + transferInr),
      notes: `${elasticity.peakInstances} reserved × 720 hrs @ ₹${(vm.hourlyRateInr * 0.6).toFixed(2)}/hr`,
    },
    {
      id: "paas",
      label: "PaaS App Instance",
      computeInr: Math.round(paasCompute),
      storageInr: Math.round(storageInr),
      transferInr: Math.round(transferInr),
      totalInr: Math.round(paasCompute + storageInr + transferInr),
      notes: `${paasHourlyNeeded.reduce((a, b) => a + b, 0) * 30} instance-hrs/mo @ ₹${ABES_RATE_CARD.paas.hourlyRateInr}/hr`,
    },
    {
      id: "saas",
      label: "SaaS Subscription",
      computeInr: Math.round(saasCompute),
      storageInr: Math.round(storageInr),
      transferInr: Math.round(transferInr),
      totalInr: Math.round(saasCompute + storageInr + transferInr),
      notes: `${rawInput.users} users × ₹${ABES_RATE_CARD.saas.monthlyPerUserInr}/user/mo`,
    },
    {
      id: "on-premise",
      label: "On-Premise Server",
      computeInr: Math.round(onPremMonthlyAmortized),
      storageInr: Math.round(storageInr),
      transferInr: Math.round(transferInr),
      totalInr: Math.round(onPremMonthlyAmortized + storageInr + transferInr),
      notes: `${onPremServersRequired} server(s) amortized over 36 mo + upkeep`,
    },
  ];

  // 3. Mixed Plan Optimizer (Bonus): Reserved base + On-Demand peak
  const neededPerHour = elasticity.hourly.map((p) => p.neededInstances);
  let bestMixed: MixedPlanResult | null = null;
  for (let r = 0; r <= elasticity.peakInstances; r++) {
    const reservedCost =
      r *
      SYSTEM_PARAMETERS.hoursPerMonth *
      vm.hourlyRateInr *
      (1 - ABES_RATE_CARD.reservedDiscount);
    const burstHours24h = neededPerHour.reduce(
      (sum, n) => sum + Math.max(0, n - r),
      0
    );
    const burstCost =
      burstHours24h * SYSTEM_PARAMETERS.daysPerMonth * vm.hourlyRateInr;
    const total = reservedCost + burstCost + storageInr + transferInr;

    if (!bestMixed || total < bestMixed.totalInr) {
      bestMixed = {
        optimalReservedInstances: r,
        peakInstances: elasticity.peakInstances,
        reservedComputeInr: Math.round(reservedCost),
        onDemandBurstComputeInr: Math.round(burstCost),
        storageInr: Math.round(storageInr),
        transferInr: Math.round(transferInr),
        totalInr: Math.round(total),
        savingsVsOnDemandInr: Math.round(iaasOnDemandCompute + storageInr + transferInr - total),
        savingsVsReservedInr: Math.round(iaasReservedCompute + storageInr + transferInr - total),
      };
    }
  }

  // 4. Break-even analysis (Bonus): On-Premise CapEx + Upkeep vs Best Cloud
  const cloudCandidates = [
    ...costs.filter((c) => c.id !== "on-premise"),
    ...(bestMixed
      ? [
          {
            id: "mixed",
            label: "Mixed IaaS Plan",
            totalInr: bestMixed.totalInr,
          },
        ]
      : []),
  ];
  const bestCloud = cloudCandidates.reduce((min, cur) =>
    cur.totalInr < min.totalInr ? cur : min
  );

  const series: BreakEvenPoint[] = [];
  let breakEvenMonth: number | null = null;
  const capexTotal =
    onPremServersRequired * ABES_RATE_CARD.onPremise.oneTimeCapexInr;
  const onPremMonthlyOpex =
    onPremServersRequired * ABES_RATE_CARD.onPremise.monthlyUpkeepInr +
    storageInr +
    transferInr;

  for (let m = 1; m <= 48; m++) {
    const onPremCum = Math.round(capexTotal + m * onPremMonthlyOpex);
    const cloudCum = Math.round(m * bestCloud.totalInr);
    if (breakEvenMonth === null && onPremCum <= cloudCum) {
      breakEvenMonth = m;
    }
    series.push({
      month: m,
      onPremiseCumulativeInr: onPremCum,
      bestCloudCumulativeInr: cloudCum,
    });
  }

  const recommendation = recommendModels(rawInput, costs, elasticity);

  return {
    input: rawInput,
    recommendation,
    costs,
    elasticity,
    mixedPlan: bestMixed!,
    breakEven: {
      breakEvenMonth,
      bestCloudLabel: bestCloud.label,
      bestCloudMonthlyInr: bestCloud.totalInr,
      onPremiseServersRequired: onPremServersRequired,
      series,
    },
  };
}
