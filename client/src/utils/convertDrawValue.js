export const coordinateToPath = (coordinate, offset) => {
    let result = [];

    let data = []

    for (let i = 0; i < coordinate.length; i++) {
        if (i % 2 === 0) {
            data.push(coordinate[i] + offset.x);
        }
        if (i % 2 === 1) {
            data.push(coordinate[i] + offset.y);
        }
    }

    result.push(['M', data[0], data[1]]);
    let tempValue = [];
    for (let i = 2; i < data.length - 2; i++) {
        if (tempValue.length === 0) {
            tempValue.push('Q');
        }
        tempValue.push(data[i]);

        if (tempValue.length === 5) {
            result.push(tempValue);
            tempValue = [];
        }
    }
    result.push(['L', data[data.length - 2], data[data.length - 1]]);
    return result;
};

export const pathToCoordinate = (path, offset) => {
    try {
        let result = [];
        let data = path
            .flat()
            .filter(element => element !== 'M' && element !== 'Q' && element !== 'L');

        for (let i = 0; i < data.length; i++) {
            if (i % 2 === 0) {
                result.push(data[i] - offset.x);
            }
            if (i % 2 === 1) {
                result.push(data[i] - offset.y);
            }
        }
        return result;
    } catch (e) {
        console.log('[ERROR] ' + e.message);
    }
};
