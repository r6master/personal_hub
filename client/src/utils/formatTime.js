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

export function formatLocaleTimeFromTimezone(timezoneTime, defaultTime) {
    if(timezoneTime) {
        try {
            const date = new Date(timezoneTime); // Date 객체로 변환

            const localTimeString = date.toLocaleString(); // 로컬 시간 문자열로 변환
            
            return localTimeString;
        } catch (error) {
            //에러인 경우 현재 시간 출력
            return new Date().toLocaleString();
        }
    } else {
        //값이 없는 경우 기본 시간 출력
        return defaultTime;
    }
}

export function formatTimePast(epoch) {
    try {
        const currentTime = new Date();
        const givenTime = new Date(epoch); // Epoch 시간을 밀리초로 변환
        const difference = currentTime - givenTime;
    
        const minute = 60 * 1000;
        const hour = 60 * minute;
        const day = 24 * hour;
        const week = 7 * day;
        const year = 365.25 * day;
    
        function formatAMPM(date) {
            let hours = date.getHours();
            let minutes = date.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12; // 0 시는 12로 표시
            minutes = minutes < 10 ? '0' + minutes : minutes;
            const strTime = hours + ':' + minutes + ' ' + ampm;
            return strTime;
        }
    
        if (difference < minute) {
            return 'now';
        } else if (difference < hour) {
            return Math.round(difference / minute) + 'min ago';
        } else if (difference < day) {
            return formatAMPM(givenTime);
        } else if (difference < week) {
            return givenTime.toLocaleString('en-US', { weekday: 'short' }) + ' ' + formatAMPM(givenTime);
        } else if (difference < year) {
            return givenTime.toLocaleString('en-US', { month: 'short', day: 'numeric' }) + ', ' + formatAMPM(givenTime);
        } else {
            return givenTime.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + formatAMPM(givenTime);
        }
    } catch (error) {
        console.log(error.message);
        return 'N/A';
    }
}
