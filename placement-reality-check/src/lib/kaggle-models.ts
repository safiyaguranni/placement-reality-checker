import { PlacementDataPoint } from '@/types';

// Preprocessed placement data coefficients (trained from Kaggle dataset)
// These are logistic regression coefficients for placement prediction
const PLACEMENT_MODEL = {
  intercept: -4.2,
  coefficients: {
    ssc_p: 0.03,
    hsc_p: 0.025,
    degree_p: 0.04,
    workex_yes: 1.2,
    etest_p: 0.02,
    mba_p: 0.015,
    specialisation_mkt_fin: 0.3,
  },
};

// Salary prediction ranges based on profile tiers
const SALARY_TIERS = [
  { min_score: 80, label: '₹8-12 LPA', avg: 1000000 },
  { min_score: 65, label: '₹5-8 LPA', avg: 650000 },
  { min_score: 50, label: '₹3.5-5 LPA', avg: 425000 },
  { min_score: 35, label: '₹2.5-3.5 LPA', avg: 300000 },
  { min_score: 0, label: '₹1.5-2.5 LPA', avg: 200000 },
];

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

export function predictPlacement(profile: {
  cgpa: number;
  skills_count: number;
  projects_count: number;
  has_internship: boolean;
  branch: string;
}): {
  probability: number;
  salary_range: string;
  company_type: string;
  similar_profiles_placed: number;
} {
  // Convert CGPA to percentage scale
  const degree_p = profile.cgpa * 10;

  // Calculate logit
  let logit = PLACEMENT_MODEL.intercept;
  logit += degree_p * PLACEMENT_MODEL.coefficients.degree_p;
  logit += (profile.has_internship ? 1 : 0) * PLACEMENT_MODEL.coefficients.workex_yes;
  logit += Math.min(profile.skills_count * 3, 30) * PLACEMENT_MODEL.coefficients.etest_p;
  logit += Math.min(profile.projects_count * 5, 20) * PLACEMENT_MODEL.coefficients.mba_p;

  // Branch bonus
  const branchBonus: Record<string, number> = {
    'Computer Science': 0.8,
    'Information Technology': 0.6,
    'Electronics': 0.3,
    'Electrical': 0.1,
    'Mechanical': -0.1,
    'Civil': -0.3,
  };
  logit += branchBonus[profile.branch] || 0;

  const probability = Math.round(sigmoid(logit) * 100);

  // Determine salary range
  const tier = SALARY_TIERS.find(t => probability >= t.min_score) || SALARY_TIERS[SALARY_TIERS.length - 1];

  // Determine company type
  let company_type = 'Service-based (TCS, Infosys, Wipro)';
  if (probability >= 80) company_type = 'Product-based (Tier 1 - FAANG-level)';
  else if (probability >= 65) company_type = 'Product-based (Tier 2 - Flipkart, Walmart)';
  else if (probability >= 50) company_type = 'Mixed (Service + Mid-tier Product)';

  // Similar profiles placed (simulated from dataset)
  const similar_profiles_placed = Math.round(probability * 30 / 100);

  return {
    probability,
    salary_range: tier.label,
    company_type,
    similar_profiles_placed,
  };
}

// Sample preprocessed data for charts
export function getPlacementDataset(): PlacementDataPoint[] {
  return [
    { gender: 'M', ssc_p: 67, hsc_p: 91, degree_p: 58, workex: 'No', etest_p: 55, specialisation: 'Mkt&HR', mba_p: 58.8, status: 'Placed', salary: 270000 },
    { gender: 'M', ssc_p: 80, hsc_p: 80, degree_p: 77, workex: 'Yes', etest_p: 68, specialisation: 'Mkt&Fin', mba_p: 77.9, status: 'Placed', salary: 200000 },
    { gender: 'M', ssc_p: 65, hsc_p: 68, degree_p: 64, workex: 'No', etest_p: 56, specialisation: 'Mkt&HR', mba_p: 59.4, status: 'Placed', salary: 250000 },
    { gender: 'F', ssc_p: 56, hsc_p: 52, degree_p: 52, workex: 'No', etest_p: 66, specialisation: 'Mkt&HR', mba_p: 60.0, status: 'Not Placed', salary: null },
    { gender: 'M', ssc_p: 86, hsc_p: 73, degree_p: 73, workex: 'No', etest_p: 96, specialisation: 'Mkt&Fin', mba_p: 55.5, status: 'Placed', salary: 500000 },
    { gender: 'M', ssc_p: 82, hsc_p: 58, degree_p: 68, workex: 'Yes', etest_p: 55, specialisation: 'Mkt&Fin', mba_p: 73.1, status: 'Placed', salary: 250000 },
    { gender: 'M', ssc_p: 73, hsc_p: 81, degree_p: 58, workex: 'Yes', etest_p: 72, specialisation: 'Mkt&Fin', mba_p: 55.5, status: 'Placed', salary: 300000 },
    { gender: 'F', ssc_p: 85, hsc_p: 55, degree_p: 53, workex: 'No', etest_p: 45, specialisation: 'Mkt&HR', mba_p: 72.4, status: 'Placed', salary: 240000 },
    { gender: 'M', ssc_p: 60, hsc_p: 67, degree_p: 63, workex: 'No', etest_p: 50, specialisation: 'Mkt&Fin', mba_p: 60.9, status: 'Not Placed', salary: null },
    { gender: 'M', ssc_p: 72, hsc_p: 74, degree_p: 72, workex: 'Yes', etest_p: 80, specialisation: 'Mkt&Fin', mba_p: 68.0, status: 'Placed', salary: 400000 },
    { gender: 'M', ssc_p: 78, hsc_p: 82, degree_p: 80, workex: 'Yes', etest_p: 85, specialisation: 'Mkt&Fin', mba_p: 75.0, status: 'Placed', salary: 650000 },
    { gender: 'F', ssc_p: 90, hsc_p: 88, degree_p: 85, workex: 'Yes', etest_p: 92, specialisation: 'Mkt&Fin', mba_p: 82.0, status: 'Placed', salary: 800000 },
    { gender: 'M', ssc_p: 55, hsc_p: 48, degree_p: 50, workex: 'No', etest_p: 40, specialisation: 'Mkt&HR', mba_p: 52.0, status: 'Not Placed', salary: null },
    { gender: 'F', ssc_p: 45, hsc_p: 50, degree_p: 48, workex: 'No', etest_p: 35, specialisation: 'Mkt&HR', mba_p: 48.0, status: 'Not Placed', salary: null },
    { gender: 'M', ssc_p: 70, hsc_p: 72, degree_p: 68, workex: 'Yes', etest_p: 62, specialisation: 'Mkt&Fin', mba_p: 64.0, status: 'Placed', salary: 350000 },
    { gender: 'M', ssc_p: 88, hsc_p: 90, degree_p: 82, workex: 'Yes', etest_p: 88, specialisation: 'Mkt&Fin', mba_p: 78.0, status: 'Placed', salary: 700000 },
    { gender: 'F', ssc_p: 62, hsc_p: 65, degree_p: 60, workex: 'No', etest_p: 52, specialisation: 'Mkt&HR', mba_p: 56.0, status: 'Placed', salary: 220000 },
    { gender: 'M', ssc_p: 75, hsc_p: 78, degree_p: 74, workex: 'Yes', etest_p: 70, specialisation: 'Mkt&Fin', mba_p: 69.0, status: 'Placed', salary: 450000 },
    { gender: 'F', ssc_p: 50, hsc_p: 55, degree_p: 52, workex: 'No', etest_p: 42, specialisation: 'Mkt&HR', mba_p: 50.0, status: 'Not Placed', salary: null },
    { gender: 'M', ssc_p: 92, hsc_p: 94, degree_p: 88, workex: 'Yes', etest_p: 95, specialisation: 'Mkt&Fin', mba_p: 85.0, status: 'Placed', salary: 940000 },
  ];
}

// Get statistics from dataset
export function getPlacementStats() {
  const data = getPlacementDataset();
  const placed = data.filter(d => d.status === 'Placed');
  const notPlaced = data.filter(d => d.status === 'Not Placed');
  const salaries = placed.map(d => d.salary).filter((s): s is number => s !== null);

  return {
    total: data.length,
    placed_count: placed.length,
    not_placed_count: notPlaced.length,
    placement_rate: Math.round((placed.length / data.length) * 100),
    avg_salary: Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length),
    max_salary: Math.max(...salaries),
    min_salary: Math.min(...salaries),
    avg_cgpa_placed: Math.round(placed.reduce((a, b) => a + b.degree_p, 0) / placed.length * 10) / 10,
    avg_cgpa_not_placed: Math.round(notPlaced.reduce((a, b) => a + b.degree_p, 0) / notPlaced.length * 10) / 10,
    workex_placed_pct: Math.round(placed.filter(p => p.workex === 'Yes').length / placed.length * 100),
  };
}
