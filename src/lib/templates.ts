import type { SimulationModel } from '../types';

export const TEMPLATES: SimulationModel[] = [
  {
    id: 'hookes-law',
    name: "Hooke's Law",
    description: "The force needed to extend or compress a spring by some distance is proportional to that distance.",
    variables: [
      { id: 'k', name: 'k', label: 'Spring Constant', value: 10, min: 1, max: 100, step: 1, unit: 'N/m' },
      { id: 'x', name: 'x', label: 'Displacement', value: 0.5, min: 0, max: 2, step: 0.01, unit: 'm' },
    ],
    equations: [
      { id: 'f', expression: 'k * x', outputName: 'Force', unit: 'N', color: '#22d3ee' },
      { id: 'pe', expression: '0.5 * k * x^2', outputName: 'Potential Energy', unit: 'J', color: '#818cf8' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'x', label: 'Displacement (m)', min: 0, max: 2, points: 100 },
      yAxes: ['Force', 'Potential Energy'],
    },
  },
  {
    id: 'projectile-motion',
    name: 'Projectile Motion',
    description: 'The motion of an object projected into the air, subject only to gravitational acceleration.',
    variables: [
      { id: 'v0', name: 'v0', label: 'Initial Velocity', value: 20, min: 1, max: 100, step: 1, unit: 'm/s' },
      { id: 'theta', name: 'theta', label: 'Launch Angle', value: 45, min: 0, max: 90, step: 1, unit: '°' },
      { id: 'g', name: 'g', label: 'Gravity', value: 9.81, min: 1, max: 20, step: 0.01, unit: 'm/s²' },
    ],
    equations: [
      { id: 'R', expression: '(v0^2 * sin(2 * theta * pi / 180)) / g', outputName: 'Range', unit: 'm', color: '#22d3ee' },
      { id: 'H', expression: '(v0^2 * sin(theta * pi / 180)^2) / (2 * g)', outputName: 'Max Height', unit: 'm', color: '#818cf8' },
      { id: 'T', expression: '(2 * v0 * sin(theta * pi / 180)) / g', outputName: 'Total Time', unit: 's', color: '#34d399' },
    ],
    chartConfig: {
      type: 'scatter',
      xAxis: { variableId: 'theta', label: 'Angle (°)', min: 0, max: 90, points: 90 },
      yAxes: ['Range', 'Max Height'],
    },
  },
  {
    id: 'ohms-law',
    name: "Ohm's Law & Power",
    description: "Calculates current and power dissipation in a simple resistive circuit based on voltage and resistance.",
    variables: [
      { id: 'V', name: 'V', label: 'Voltage', value: 12, min: 0, max: 240, step: 1, unit: 'V' },
      { id: 'R', name: 'R', label: 'Resistance', value: 10, min: 1, max: 1000, step: 1, unit: 'Ω' },
    ],
    equations: [
      { id: 'I', expression: 'V / R', outputName: 'Current', unit: 'A', color: '#f87171' },
      { id: 'P', expression: 'V^2 / R', outputName: 'Power', unit: 'W', color: '#fbbf24' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'V', label: 'Voltage (V)', min: 0, max: 240, points: 100 },
      yAxes: ['Current', 'Power'],
    },
  },
  {
    id: 'thin-lens',
    name: 'Thin Lens Equation',
    description: 'Relates the focal length of a lens to the object and image distances.',
    variables: [
      { id: 'f', name: 'f', label: 'Focal Length', value: 10, min: 1, max: 50, step: 1, unit: 'cm' },
      { id: 'do', name: 'do', label: 'Object Distance', value: 25, min: 11, max: 100, step: 1, unit: 'cm' },
    ],
    equations: [
      { id: 'di', expression: '1 / (1/f - 1/do)', outputName: 'Image Distance', unit: 'cm', color: '#34d399' },
      { id: 'm', expression: '-(1 / (1/f - 1/do)) / do', outputName: 'Magnification', unit: '', color: '#fbbf24' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'do', label: 'Object Distance (cm)', min: 11, max: 100, points: 80 },
      yAxes: ['Image Distance'],
    },
  },
  {
    id: 'compound-interest',
    name: 'Compound Interest',
    description: 'Interest calculated on both the initial principal and accumulated interest over time.',
    variables: [
      { id: 'P', name: 'P', label: 'Principal', value: 1000, min: 100, max: 10000, step: 100, unit: '$' },
      { id: 'r', name: 'r', label: 'Annual Rate', value: 0.05, min: 0.01, max: 0.2, step: 0.01, unit: '%' },
      { id: 'n', name: 'n', label: 'Compounding Periods', value: 12, min: 1, max: 365, step: 1, unit: '/yr' },
      { id: 't', name: 't', label: 'Time', value: 10, min: 1, max: 50, step: 1, unit: 'yr' },
    ],
    equations: [
      { id: 'A', expression: 'P * (1 + r/n)^(n * t)', outputName: 'Total Amount', unit: '$', color: '#818cf8' },
      { id: 'I', expression: 'P * (1 + r/n)^(n * t) - P', outputName: 'Total Interest', unit: '$', color: '#ec4899' },
    ],
    chartConfig: {
      type: 'area',
      xAxis: { variableId: 't', label: 'Time (yr)', min: 0, max: 50, points: 50 },
      yAxes: ['Total Amount', 'Total Interest'],
    },
  },
  {
    id: 'chemical-kinetics',
    name: 'Chemical Reaction Rate',
    description: 'Concentration decay of a reactant in a first-order chemical reaction.',
    variables: [
      { id: 'C0', name: 'C0', label: 'Initial Conc.', value: 1.0, min: 0.1, max: 10, step: 0.1, unit: 'M' },
      { id: 'k', name: 'k', label: 'Rate Constant', value: 0.1, min: 0.01, max: 1, step: 0.01, unit: 's⁻¹' },
      { id: 't', name: 't', label: 'Time', value: 10, min: 0, max: 100, step: 1, unit: 's' },
    ],
    equations: [
      { id: 'Ct', expression: 'C0 * exp(-k * t)', outputName: 'Concentration', unit: 'M', color: '#818cf8' },
      { id: 'Rate', expression: 'k * C0 * exp(-k * t)', outputName: 'Reaction Rate', unit: 'M/s', color: '#f472b6' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 't', label: 'Time (s)', min: 0, max: 100, points: 100 },
      yAxes: ['Concentration', 'Reaction Rate'],
    },
  },
  {
    id: 'wave-speed',
    name: 'Wave Speed & Frequency',
    description: 'Speed of a wave relative to its frequency and wavelength, including period calculation.',
    variables: [
      { id: 'f', name: 'f', label: 'Frequency', value: 50, min: 1, max: 1000, step: 1, unit: 'Hz' },
      { id: 'lambda', name: 'lambda', label: 'Wavelength', value: 0.5, min: 0.01, max: 10, step: 0.01, unit: 'm' },
    ],
    equations: [
      { id: 'v', expression: 'f * lambda', outputName: 'Phase Velocity', unit: 'm/s', color: '#22d3ee' },
      { id: 'T', expression: '1 / f', outputName: 'Period', unit: 's', color: '#34d399' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'f', label: 'Frequency (Hz)', min: 1, max: 1000, points: 100 },
      yAxes: ['Phase Velocity', 'Period'],
    },
  },
  {
    id: 'fourier-series',
    name: 'Fourier Series Approximation',
    description: 'Deconstruct periodic signals into a sum of sine and cosine waves.',
    variables: [
      { id: 'f', name: 'f', label: 'Fundamental Freq', value: 1, min: 0.1, max: 10, step: 0.1, unit: 'Hz' },
      { id: 'a1', name: 'a1', label: 'Cos Coeff (a1)', value: 1.27, min: -5, max: 5, step: 0.01, unit: '' },
      { id: 'b1', name: 'b1', label: 'Sin Coeff (b1)', value: 0, min: -5, max: 5, step: 0.01, unit: '' },
      { id: 'b2', name: 'b2', label: 'Sin Coeff (b2)', value: 0.42, min: -5, max: 5, step: 0.01, unit: '' },
      { id: 't', name: 't', label: 'Time (t)', value: 0, min: 0, max: 10, step: 0.01, unit: 's' },
    ],
    equations: [
      { id: 'f_t', expression: 'a1*sin(2*pi*f*t) + b1*sin(3*2*pi*f*t)/3 + b2*sin(5*2*pi*f*t)/5', outputName: 'Fourier Sum', unit: '', color: '#818cf8' },
      { id: 'h1', expression: 'a1*sin(2*pi*f*t)', outputName: 'Fundamental', unit: '', color: '#22d3ee' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 't', label: 'Time', min: 0, max: 2, points: 400 },
      yAxes: ['Fourier Sum', 'Fundamental'],
    },
  },
  {
    id: 'trig-functions',
    name: 'Trigonometric Functions',
    description: 'Compare Sine, Cosine, and Tangent — observe periodic behavior and relationships.',
    variables: [
      { id: 'a', name: 'a', label: 'Amplitude', value: 1, min: 0.1, max: 5, step: 0.1, unit: '' },
      { id: 'freq', name: 'freq', label: 'Frequency', value: 1, min: 0.1, max: 10, step: 0.1, unit: 'Hz' },
      { id: 'p', name: 'p', label: 'Phase Shift', value: 0, min: -3.14, max: 3.14, step: 0.01, unit: 'rad' },
      { id: 'theta', name: 'theta', label: 'Angle', value: 0.5, min: 0, max: 6.28, step: 0.01, unit: 'rad' },
    ],
    equations: [
      { id: 'sin_v', expression: 'a * sin(2 * pi * freq * theta + p)', outputName: 'Sine', unit: '', color: '#22d3ee' },
      { id: 'cos_v', expression: 'a * cos(2 * pi * freq * theta + p)', outputName: 'Cosine', unit: '', color: '#818cf8' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'theta', label: 'Angle (rad)', min: 0, max: 6.28, points: 200 },
      yAxes: ['Sine', 'Cosine'],
    },
  },
  {
    id: 'poiseuille-flow',
    name: "Poiseuille's Law",
    description: "Flow rate of viscous fluid through a cylindrical pipe — radius has powerful 4th-power effect.",
    variables: [
      { id: 'P', name: 'P', label: 'Pressure Drop', value: 100, min: 0, max: 1000, step: 10, unit: 'Pa' },
      { id: 'r', name: 'r', label: 'Pipe Radius', value: 0.05, min: 0.01, max: 0.2, step: 0.005, unit: 'm' },
      { id: 'L', name: 'L', label: 'Pipe Length', value: 1, min: 0.5, max: 10, step: 0.5, unit: 'm' },
      { id: 'mu', name: 'mu', label: 'Viscosity', value: 0.001, min: 0.0001, max: 0.01, step: 0.0001, unit: 'Pa·s' },
    ],
    equations: [
      { id: 'Q', expression: '(pi * P * r^4) / (8 * mu * L)', outputName: 'Flow Rate', unit: 'm³/s', color: '#2dd4bf' },
    ],
    chartConfig: {
      type: 'area',
      xAxis: { variableId: 'r', label: 'Radius (m)', min: 0.01, max: 0.2, points: 80 },
      yAxes: ['Flow Rate'],
    },
  },
  {
    id: 'water-tank',
    name: 'Water Tank Simulation',
    description: 'Water level in a container based on inflow and outflow rates over time.',
    variables: [
      { id: 'inflow', name: 'inflow', label: 'Inflow', value: 10, min: 0, max: 50, step: 1, unit: 'L/s' },
      { id: 'out', name: 'out', label: 'Outflow', value: 5, min: 0, max: 50, step: 1, unit: 'L/s' },
      { id: 'time', name: 'time', label: 'Time', value: 20, min: 0, max: 100, step: 1, unit: 's' },
      { id: 'cap', name: 'cap', label: 'Capacity', value: 1000, min: 100, max: 5000, step: 100, unit: 'L' },
    ],
    equations: [
      { id: 'lvl', expression: 'min(cap, max(0, (inflow - out) * time))', outputName: 'Water Level', unit: 'L', color: '#0ea5e9' },
    ],
    chartConfig: {
      type: 'area',
      xAxis: { variableId: 'time', label: 'Time (s)', min: 0, max: 100, points: 100 },
      yAxes: ['Water Level'],
    },
  },
  {
    id: 'custom-model',
    name: 'Custom Model',
    description: 'Build your own mathematical model from scratch. Add variables and equations below.',
    variables: [
      { id: 'x', name: 'x', label: 'Input X', value: 1, min: 0, max: 10, step: 0.1, unit: '' },
      { id: 'a', name: 'a', label: 'Parameter A', value: 2, min: -10, max: 10, step: 0.1, unit: '' },
    ],
    equations: [
      { id: 'out', expression: 'a * x^2', outputName: 'Result', unit: '', color: '#22d3ee' },
    ],
    chartConfig: {
      type: 'line',
      xAxis: { variableId: 'x', label: 'Input X', min: 0, max: 10, points: 100 },
      yAxes: ['Result'],
    },
  },
];

export const TEMPLATE_MAP = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));
