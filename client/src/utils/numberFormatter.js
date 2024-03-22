export const formatDiskSize = (number, decimalPoint) => {
    if(number) {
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
    } else {
        return 'n/a';
    }
};

export const formatDiskSizeFromMB = (number, decimalPoint) => {
    return formatDiskSize(number * 1000000, decimalPoint);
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

export const calculateRatioMaxed100 = (number1, number2, decimalPoint, isNotPercent) => {
    // calculate ratio of two numbers, if the ratio is greater than 100% than return 100%
    // also display decimal point as parameter
    if(number1 === 0 || number2 === 0) {
        return 0;
    }
    let ratio;
    if(isNotPercent) {
        ratio = (number1 / number2);

        if (ratio > 1) {
            ratio = 1;
        }
    } else {
        ratio = (number1 / number2) * 100;

        if (ratio > 100) {
            ratio = 100;
        }
    }

    return ratio.toFixed(decimalPoint);
}

export const calculateRatio = (number1, number2, decimalPoint, isNotPercent) => {
    // calculate ratio of two numbers, if the ratio is greater than 100% than return 100%
    // also display decimal point as parameter
    if(number1 === 0 || number2 === 0) {
        return 0;
    }
    let ratio;
    if(isNotPercent) {
        ratio = (number1 / number2);
    } else {
        ratio = (number1 / number2) * 100;
    }

    return ratio.toFixed(decimalPoint);
}