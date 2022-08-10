// parameter로 넘어온 날짜를 포맷에 맞게 출력해주는 로직

export const getLocalTime = date => {
    let timestamp;

    if (typeof date === 'string') {
        timestamp = Date.parse(date);
    } else {
        timestamp = date;
    }

    const oneDay = 24 * 60 * 60 * 1000;
    const today = new Date();
    const diffDays = Math.round(Math.abs((today - timestamp) / oneDay));
    const utcDate = new Date(timestamp);
    const newDate = new Date(utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000);
    const hours = utcDate.getHours();
    newDate.setHours(hours);
    const fullDateTime = newDate.toLocaleString();
    const fullDate = newDate.toLocaleDateString();

    if (diffDays === 0) {
        const diffHours = Math.floor((today - timestamp) / (60 * 60 * 1000));
        if (diffHours === 0) {
            const diffMinutes = Math.floor((today - timestamp) / (60 * 1000));
            return { daysAgo: 'Today', fullDateTime, fullDate, minutesAgo: diffMinutes };
        }
        return { daysAgo: 'Today', fullDateTime, fullDate, hoursAgo: diffHours };
    } else if (diffDays === 1) {
        return { daysAgo: 'Yesterday', fullDateTime, fullDate };
    } else if (diffDays === 7) {
        return { daysAgo: 'Last Week', fullDateTime, fullDate };
    } else if (diffDays >= 2) {
        return { daysAgo: `${diffDays} days ago`, fullDateTime, fullDate };
    } else {
        return {
            daysAgo: newDate.toLocaleDateString('local', {
                year: 'numeric',
                month: isSeoul ? 'numeric' : 'short',
                day: 'numeric',
            }),
            fullDateTime,
            fullDate,
        };
    }
};
