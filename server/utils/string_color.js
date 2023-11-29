const logger = require("./logger")("string_color.js");

const PALLETE = [
    'DA4453',   //grapefruit
    'F6BB42',   //sunflower
    '37BC9B',   //mint
    '4A89DC',   //blue jeans
    'D770AD',   //pink rose
    'AAB2BD',   //medium gray
    'E9573F',   //bittersweet
    '8CC152',   //grass
    '3BAFDA',   //aqua
    '967ADC',   //lavender
    '434A54',   //dark gray
];

exports.randomString = () => {
    const chars = 'abcdefghiklmnopqrstuvwxyz'
    const stringLength = 8
    let randomstring = ''
    for (let i = 0; i < stringLength; i++) {
        const rnum = Math.floor(Math.random() * chars.length)
        randomstring += chars.substring(rnum, rnum + 1)
    }
    return randomstring
}

exports.randomColor = string => {
    let hash = 0;
    let i;

    /* eslint-disable no-bitwise */
    for (i = 0; i < string.length; i += 1) {
        hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = '#';

    for (i = 0; i < 3; i += 1) {
        const value = (hash >> (i * 8)) & 0xff;
        color += `00${value.toString(16)}`.substr(-2);
    }
    /* eslint-enable no-bitwise */

    return color;
};

exports.extractColorFromName = (firstName, lastName) => {
    let color;

    try {
        //이름 기반으로 컬러 팔레트 인덱스 결정
        const asciiFirst = firstName.charCodeAt(0);
        const asciiLast = lastName.charCodeAt(0);

        const colorIndex = (asciiFirst + asciiLast) % 11;
        color = PALLETE[colorIndex];
    } catch (error) {
        logger.error(error);

        //에러 발생시 첫번째 컬러를 기본색으로 결정
        color = PALLETE[0];
    }

    return color;
}

exports.extractColorFromOrder = (index) => {
    let color;

    try {
        //순서 기반으로 컬러 팔레트 인덱스 결정
        color = PALLETE[index];
    } catch (error) {
        logger.error(error);

        //에러 발생시 첫번째 컬러를 기본색으로 결정
        color = PALLETE[0];
    }

    return color;
}