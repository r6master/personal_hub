/**
 * Formats seconds (number) to H:i:s format.
 * 00:12:00
 *
 * When "short" option is set to true, will return:
 * 0:50
 * 2:00
 * 12:00
 * 1:00:24
 * 10:00:00
 */
export function formatTimeHIS(seconds, short) {
    const pad = num => (num < 10 ? `0${num}` : num);

    const H = pad(Math.floor(seconds / 3600));
    const i = pad(Math.floor((seconds % 3600) / 60));
    const s = pad(seconds % 60);

    if (short) {
        let result = '';
        if (H > 0) result += `${+H}:`;
        result += `${H > 0 ? i : +i}:${s}`;
        return result;
    } else {
        return `${H}:${i}:${s}`;
    }
}

export function formatTimeYYMMDDHHmmss(date) {
    const dateText =
        ('00' + date.getFullYear()).slice(-2) +
        ('00' + (date.getMonth() + 1)).slice(-2) +
        ('00' + date.getDate()).slice(-2) +
        ('00' + date.getHours()).slice(-2) +
        ('00' + date.getMinutes()).slice(-2) +
        ('00' + date.getSeconds()).slice(-2);
    return dateText;
}

export function formatTimeYYMMDDHHmmssms(originalDate) {
    try {
        let current;

        if (originalDate) {
            current = originalDate;
        } else {
            current = new Date();
        }
        
        const year = ('00' + current.getFullYear()).slice(-2);
        const month = ('00' + current.getMonth()).slice(-2);
        const date = ('00' + current.getDate()).slice(-2);
        const hour = ('00' + current.getHours()).slice(-2);
        const minute = ('00' + current.getMinutes()).slice(-2);
        const second = ('00' + current.getSeconds()).slice(-2);
        const ms = ('000' + current.getMilliseconds()).slice(-3);
    
        return `${year}.${month}.${date},${hour}:${minute}:${second}.${ms}`;
    } catch (error) {
        console.log(error.message);
        return null;
    }
}

export function convertTimestampToLocalString(timestamp) {
    const time = new Date(timestamp);

    return time.toLocaleString();
}


export function extractYearMonth(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    return {year, month};
}