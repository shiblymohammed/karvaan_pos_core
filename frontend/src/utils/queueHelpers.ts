export const formatDisplayToken = (num: string): string => {
  if (!num) return 'N/A';
  const parts = num.split('-');
  if (parts.length > 1) {
    return `#${parts[parts.length - 1]}`;
  }
  return num;
};

export const getTtsToken = (num: string): string => {
  if (!num) return '';
  const parts = num.split('-');
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  return num;
};
