const units = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export const durationToMs = (value) => {
  if (typeof value === "number") return value * 1000;

  const duration = String(value || "").trim().toLowerCase();
  const match = duration.match(/^(\d+)([smhd])?$/);

  if (!match) {
    throw new Error(`Invalid duration value: ${value}`);
  }

  const amount = Number(match[1]);
  const unit = match[2] || "s";
  return amount * units[unit];
};

export const dateFromNow = (duration) =>
  new Date(Date.now() + durationToMs(duration)).toISOString();
