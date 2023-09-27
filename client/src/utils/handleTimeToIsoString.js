export const handleTimeToIsoString = value => {
    let string = new Date(value * 1000).toISOString();
    let time = string.substring(11, 19).split(':');
    if (time[0] === '00') return string.substring(14, 19);
    if (1 <= Number(time[0]) < 10) return string.substring(12, 19);
    if (Number(time[0]) >= 10) return string.substring(11, 19);
};