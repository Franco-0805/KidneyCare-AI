export const mockReport = {
  reportDate: "2026-08-07",
  status: "completed",

  indicators: [
    {
      name: "Uric Acid",
      value: 460,
      unit: "µmol/L",
      status: "high",
      meaning: "Measures the amount of uric acid in the blood."
    },
    {
      name: "eGFR",
      value: 96,
      unit: "mL/min/1.73m²",
      status: "normal",
      meaning: "Estimates kidney filtration function."
    },
    {
      name: "Creatinine",
      value: 82,
      unit: "µmol/L",
      status: "normal",
      meaning: "Measures the level of creatinine in the blood, an indicator of kidney function."
    },
    {
      name: "Urine Protein",
      value: "Negative",
      unit: "",
      status: "normal",
      meaning: "Indicates the presence of protein in the urine."
    }
  ],

  possibleConditions: [
    "Hyperuricemia-related risk",
      ],

  followUp: [
    "Repeat serum uric acid test",
    "Review kidney function if clinically appropriate"
  ],

  summary:
    "Kidney filtration markers appear stable, while uric acid is elevated."
}