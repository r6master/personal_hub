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
    const todayUtcTime = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), today.getHours(), today.getMinutes(), today.getSeconds());
    const diffDays = Math.round(Math.abs((todayUtcTime - timestamp) / oneDay));
    const utcDate = new Date(timestamp);
    const newDate = new Date(utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000);
    const hours = utcDate.getHours();
    newDate.setHours(hours);
    const fullDateTime = utcDate.toLocaleString();
    const fullDate = utcDate.toLocaleDateString();
    const isSeoul = Intl.DateTimeFormat().resolvedOptions().locale.includes('ko');
    const diffHours = Math.floor((today - timestamp) / (60 * 60 * 1000));
    const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 0, 0, 0);
    const lastDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1, 23, 59, 59);
    if (utcDate.getTime() >= startDate.getTime() && utcDate.getTime() <= lastDate.getTime()) {
        return {
            daysAgo: isSeoul
                ? `어제`
                : `yesterday`,
            fullDateTime,
            fullDate,
        };
    } else if (diffDays === 0 || diffDays === 1) {
        if (diffHours === 0) {
            const diffMinutes = Math.floor((today - timestamp) / (60 * 1000));

            if (diffMinutes === 0) {
                return {
                    daysAgo: isSeoul ? `지금` : `Now`,
                    fullDateTime,
                    fullDate,
                    minutesAgo: diffMinutes,
                };
            }
            return {
                daysAgo: isSeoul
                    ? `${diffMinutes}분 전`
                    : `${diffMinutes}m ago`,
                fullDateTime,
                fullDate,
                minutesAgo: diffMinutes,
            };
        } else {
            return {
                daysAgo: isSeoul
                    ? `${diffHours}시간 전`
                    : `${diffHours}h ago`,
                fullDateTime,
                fullDate,
                hoursAgo: diffHours,
            };
        }
    } else if (diffDays >= 30) {
        if (diffDays > 365)
            return {
                daysAgo: newDate.toLocaleDateString('local', {
                    year: 'numeric',
                    month: isSeoul ? 'numeric' : 'short',
                    day: 'numeric',
                }),
                fullDateTime,
                fullDate,
            };

        return {
            daysAgo: newDate.toLocaleDateString('local', {
                month: isSeoul ? 'numeric' : 'short',
                day: 'numeric',
            }),
            fullDateTime,
            fullDate,
        };
    } else if (diffDays < 7 && diffHours >= 24) {
        return {
            daysAgo: isSeoul
                ? `${diffDays}일 전`
                : `${diffDays}d ago`,
            fullDateTime,
            fullDate,
        };
    } else if (diffDays >= 7) {
        return {
            daysAgo: isSeoul
                ? `${Math.floor(diffDays / 7)}주 전`
                : `${Math.floor(diffDays / 7)}w ago`,
            fullDateTime,
            fullDate,
        };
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
