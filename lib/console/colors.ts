/** Fixed categorical order (colour-blind checked). A brand keeps its colour in the chart, rail and feed. */
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
export const brandColor = (index: number) => SERIES[index % SERIES.length];
