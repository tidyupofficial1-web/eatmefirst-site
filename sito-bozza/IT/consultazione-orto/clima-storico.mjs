function frostAnchor(daily, latitude) {
  const south = latitude < 0;
  const years = new Map();
  for (const [index, day] of (daily?.time || []).entries()) {
    const min = daily.temperature_2m_min?.[index];
    if (!Number.isFinite(min) || (Number(day.slice(5, 7)) >= 7) !== south) continue;
    const year = day.slice(0, 4);
    const record = years.get(year) || {count:0};
    record.count++;
    if (min <= 0) record.last = day.slice(5);
    years.set(year, record);
  }
  const complete = [...years.values()].filter(year => year.count >= 175);
  const frosts = complete.map(year => year.last).filter(Boolean).sort();
  if (complete.length < 20) return {status:'insufficiente'};
  if (!frosts.length) return {status:'assente'};
  if (frosts.length / complete.length < 0.7) return {status:'saltuaria'};
  return {status:'tipica', date:frosts[Math.floor(frosts.length / 2)]};
}

export function summarizeClimate(daily, latitude) {
  const samples = new Map();
  for (const [index, day] of (daily?.time || []).entries()) {
    const min = daily.temperature_2m_min?.[index];
    const key = day.slice(5);
    if (!Number.isFinite(min) || key === '02-29') continue;
    if (!samples.has(key)) samples.set(key, []);
    samples.get(key).push(min);
  }
  let minimum70 = null;
  if (samples.size === 365 && [...samples.values()].every(values => values.length >= 20)) {
    minimum70 = Object.fromEntries([...samples.entries()]
      .map(([day,values]) => [day,values.sort((a,b) => a-b)[values.length-Math.ceil(values.length*0.7)]]));
  }
  return {...frostAnchor(daily, latitude), minimum70};
}
