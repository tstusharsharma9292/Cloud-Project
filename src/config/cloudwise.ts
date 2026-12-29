/**
 * CloudWise System Parameters & ABES Cloud Rate Card
 * All system parameters from Page 1 of the Problem Statement are kept here
 * so they are easy to find, inspect, and modify during evaluation/viva.
 */

export const SYSTEM_PARAMETERS = {
  targetUtilisation: 0.7, // 70% per instance
  minimumInstances: 1, // 1, at every hour
  scaleUpDelayHours: 1, // 1 hour: a new instance serves traffic only from the next hour
  daysPerMonth: 30, // 30-day month
  hoursPerMonth: 720, // 30 * 24 = 720 hours
  onPremiseAmortisationMonths: 36,
} as const;

export type IaaSSize = "small" | "medium" | "large";

export interface RateCardOption {
  id: string;
  name: string;
  specs: string;
  hourlyRateInr: number;
  capacityRps: number;
}

export const ABES_RATE_CARD = {
  iaas: {
    small: {
      id: "iaas-small",
      name: "IaaS VM Small",
      specs: "2 vCPU, 4 GB RAM",
      hourlyRateInr: 4,
      capacityRps: 100,
    },
    medium: {
      id: "iaas-medium",
      name: "IaaS VM Medium",
      specs: "4 vCPU, 8 GB RAM",
      hourlyRateInr: 8,
      capacityRps: 200,
    },
    large: {
      id: "iaas-large",
      name: "IaaS VM Large",
      specs: "8 vCPU, 16 GB RAM",
      hourlyRateInr: 16,
      capacityRps: 400,
    },
  } satisfies Record<IaaSSize, RateCardOption>,
  reservedDiscount: 0.4, // 40% off, charged for all 720 hours of the month
  paas: {
    id: "paas-instance",
    name: "PaaS App Instance",
    specs: "Managed runtime, scales 1 instance at a time",
    hourlyRateInr: 6,
    capacityRps: 150,
  },
  saas: {
    id: "saas-subscription",
    name: "SaaS Subscription",
    specs: "Fully managed, unlimited capacity",
    monthlyPerUserInr: 150,
  },
  onPremise: {
    id: "on-premise",
    name: "On-Premise Server (= VM Large)",
    specs: "8 vCPU, 16 GB RAM",
    oneTimeCapexInr: 240000, // ₹2,40,000 over 36 months
    monthlyUpkeepInr: 3000, // ₹3,000/month for power & upkeep
    capacityRps: 400,
  },
  storagePerGbMonthInr: 2, // ₹2 per GB-month
  dataTransferOutPerGbInr: 5, // ₹5 per GB
} as const;

export interface WorkloadTemplate {
  id: string;
  name: string;
  description: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  osControlNeeded: boolean;
  dataMustStayOnCampus: boolean;
  iaasSize: IaaSSize;
  hourlyRps: number[];
}

export const WORKLOAD_TEMPLATES: WorkloadTemplate[] = [
  {
    id: "college-erp",
    name: "College ERP (ABES Campus)",
    description: "Daytime academic portal with attendance & exam spikes (9 AM – 5 PM)",
    users: 800,
    storageGb: 250,
    dataOutGb: 120,
    osControlNeeded: false,
    dataMustStayOnCampus: true,
    iaasSize: "medium",
    hourlyRps: [
      15, 10, 8, 8, 12, 20, 45, 95, 220, 340, 380, 360,
      290, 310, 350, 330, 260, 180, 110, 85, 65, 45, 30, 20,
    ],
  },
  {
    id: "food-delivery",
    name: "Campus Food Delivery",
    description: "Sharp lunch (12–2 PM) and dinner (7–10 PM) traffic peaks",
    users: 1200,
    storageGb: 180,
    dataOutGb: 450,
    osControlNeeded: false,
    dataMustStayOnCampus: false,
    iaasSize: "medium",
    hourlyRps: [
      30, 18, 12, 10, 12, 20, 35, 65, 110, 140, 190, 420,
      580, 490, 240, 150, 170, 230, 380, 620, 680, 510, 260, 90,
    ],
  },
  {
    id: "ecommerce-flash",
    name: "Incubation E-Commerce Flash Sale",
    description: "Low baseline with extreme evening flash-sale spike",
    users: 2500,
    storageGb: 500,
    dataOutGb: 900,
    osControlNeeded: true,
    dataMustStayOnCampus: false,
    iaasSize: "large",
    hourlyRps: [
      40, 30, 25, 20, 25, 35, 60, 90, 140, 180, 200, 220,
      210, 190, 200, 240, 310, 480, 850, 1120, 980, 620, 280, 110,
    ],
  },
  {
    id: "iot-telemetry",
    name: "24×7 Smart Lab Telemetry",
    description: "Steady, predictable sensor ingestion around the clock",
    users: 120,
    storageGb: 1000,
    dataOutGb: 200,
    osControlNeeded: true,
    dataMustStayOnCampus: false,
    iaasSize: "small",
    hourlyRps: [
      180, 175, 170, 170, 175, 185, 195, 210, 220, 225, 230, 225,
      220, 225, 230, 225, 215, 210, 205, 195, 190, 185, 180, 180,
    ],
  },
];

export const DEMO_ACCOUNTS = [
  {
    email: "evaluator@abes.ac.in",
    password: "CloudWise@2026",
    name: "Faculty Evaluator",
    role: "Evaluator",
  },
  {
    email: "startup@abes.ac.in",
    password: "Startup@2026",
    name: "ABES Incubation Startup",
    role: "Founder",
  },
] as const;
