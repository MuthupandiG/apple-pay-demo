/** Design tokens + formatting helpers. Change the look of the whole app here. */
export const colors = {
  bg: '#F2F5F8',
  surface: '#FFFFFF',
  ink: '#0C1B2E',
  muted: '#667386',
  line: '#DCE3EA',
  brand: '#1F5EFF',
  brandSoft: '#E8EEFF',
  success: '#12805C',
  successSoft: '#E3F4EC',
  danger: '#C23B3B',
  dangerSoft: '#FBE9E9',
  warn: '#9A6700',
  warnSoft: '#FFF3D6',
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 };
export const radius = { sm: 10, md: 14, lg: 20 };

export const formatMoney = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatDateTime = (ts) => new Date(ts).toLocaleString();
