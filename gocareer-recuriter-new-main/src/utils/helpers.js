export const getInitials = (name = '') => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
export const truncate = (str, n = 60) => str?.length > n ? str.slice(0, n) + '...' : str;
