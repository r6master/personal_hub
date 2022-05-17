export const coordinateToPath = coordinate => {
    let result = [];

    result.push(['M', coordinate[0], coordinate[1]]);
    let tempValue = [];
    for (let i = 2; i < coordinate.length - 2; i++) {
        if (tempValue.length === 0) {
            tempValue.push('Q');
        }
        tempValue.push(coordinate[i]);

        if (tempValue.length === 5) {
            result.push(tempValue);
            tempValue = [];
        }
    }
    result.push(['L', coordinate[coordinate.length - 2], coordinate[coordinate.length - 1]]);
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
