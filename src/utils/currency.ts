export const formatPrice = (value: number) => {
    if (!value) return '--';
    return `${parseFloat((value / 1000).toFixed(2))}K VND`;
}
