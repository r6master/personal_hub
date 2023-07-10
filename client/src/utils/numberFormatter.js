export const formatDiskSize = (number, decimalPoint) => {
    const si = [
        { value: 1, symbol: 'B' },
        { value: 1e3, symbol: 'KB' },
        { value: 1e6, symbol: 'MB' },
        { value: 1e9, symbol: 'GB' },
        { value: 1e12, symbol: 'TB' },
        { value: 1e15, symbol: 'PB' },
        { value: 1e18, symbol: 'EB' },
    ];
    const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
    let i;
    for (i = si.length - 1; i > 0; i--) {
        if (number >= si[i].value) {
            break;
        }
    }
    return (number / si[i].value).toFixed(decimalPoint).replace(rx, '$1') + si[i].symbol;
};

export const formatNumber = (number, decimalPoint) => {
    // parameter 로 넘어온 숫자를 포맷해주는 로직
    // 예) 1,500 -> 1.5K
    const si = [
        { value: 1, symbol: '' },
        { value: 1e3, symbol: 'k' },
        { value: 1e6, symbol: 'M' },
        { value: 1e9, symbol: 'G' },
        { value: 1e12, symbol: 'T' },
        { value: 1e15, symbol: 'P' },
        { value: 1e18, symbol: 'E' },
    ];
    const rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
    let i;
    for (i = si.length - 1; i > 0; i--) {
        if (number >= si[i].value) {
            break;
        }
    }
    return (number / si[i].value).toFixed(decimalPoint).replace(rx, '$1') + si[i].symbol;
};