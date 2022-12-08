import * as types from '../components/Space/type';

export const coordinateToPath = coordinate => {
    let result = [];

    let data = [];

    for (let i = 0; i < coordinate.length; i++) {
        if (i % 2 === 0) {
            data.push(coordinate[i]);
        }
        if (i % 2 === 1) {
            data.push(coordinate[i]);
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

export const pathToCoordinate = path => {
    let result = [];
    let data = path.flat().filter(element => element !== 'M' && element !== 'Q' && element !== 'L');

    for (let i = 0; i < data.length; i++) {
        if (i % 2 === 0) {
            result.push(data[i]);
        }
        if (i % 2 === 1) {
            result.push(data[i]);
        }
    }
    return result;
};

export const pathToCoordinateRatio = (path, width, height) => {
    let result = [];
    let data = path.flat().filter(element => element !== 'M' && element !== 'Q' && element !== 'L');

    for (let i = 0; i < data.length; i++) {
        if (i % 2 === 0) {
            result.push(data[i] / width);
        }
        if (i % 2 === 1) {
            result.push(data[i] / height);
        }
    }
    return result;
};

export const coordinateToPathRatio = (coordinate, width, height) => {
    let result = [];

    let data = [];

    for (let i = 0; i < coordinate.length; i++) {
        if (i % 2 === 0) {
            data.push(coordinate[i] * width);
        }
        if (i % 2 === 1) {
            data.push(coordinate[i] * height);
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

export const colorCodeToColor = colorCode => {
    let color = null;
    switch (colorCode) {
        case types.MARK_UP_COLOR_BLACK.colorCode:
            color = types.MARK_UP_COLOR_BLACK;
            break;

        case types.MARK_UP_COLOR_WHITE.colorCode:
            color = types.MARK_UP_COLOR_WHITE;
            break;

        case types.MARK_UP_COLOR_BLUE.colorCode:
            color = types.MARK_UP_COLOR_BLUE;
            break;

        case types.MARK_UP_COLOR_YELLOW.colorCode:
            color = types.MARK_UP_COLOR_YELLOW;
            break;

        case types.MARK_UP_COLOR_GREEN.colorCode:
            color = types.MARK_UP_COLOR_GREEN;
            break;

        case types.MARK_UP_COLOR_RED.colorCode:
            color = types.MARK_UP_COLOR_RED;
            break;

        case types.MARK_UP_COLOR_BLACK.colorACode:
            color = types.MARK_UP_COLOR_BLACK;
            break;

        case types.MARK_UP_COLOR_WHITE.colorACode:
            color = types.MARK_UP_COLOR_WHITE;
            break;

        case types.MARK_UP_COLOR_BLUE.colorACode:
            color = types.MARK_UP_COLOR_BLUE;
            break;

        case types.MARK_UP_COLOR_YELLOW.colorACode:
            color = types.MARK_UP_COLOR_YELLOW;
            break;

        case types.MARK_UP_COLOR_GREEN.colorACode:
            color = types.MARK_UP_COLOR_GREEN;
            break;

        case types.MARK_UP_COLOR_RED.colorACode:
            color = types.MARK_UP_COLOR_RED;
            break;
        default:
            break;
    }
    return color;
};

export const colorTypeToColor = colorType => {
    let color = null;
    switch (colorType) {
        case types.MARK_UP_COLOR_BLACK.type:
            color = types.MARK_UP_COLOR_BLACK;
            break;

        case types.MARK_UP_COLOR_WHITE.type:
            color = types.MARK_UP_COLOR_WHITE;
            break;

        case types.MARK_UP_COLOR_BLUE.type:
            color = types.MARK_UP_COLOR_BLUE;
            break;

        case types.MARK_UP_COLOR_YELLOW.type:
            color = types.MARK_UP_COLOR_YELLOW;
            break;

        case types.MARK_UP_COLOR_GREEN.type:
            color = types.MARK_UP_COLOR_GREEN;
            break;

        case types.MARK_UP_COLOR_RED.type:
            color = types.MARK_UP_COLOR_RED;
            break;
        default:
            break;
    }
    return color;
};
