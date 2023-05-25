export const getScreenContainDrawSizeRatio = (width, height, screenWidth, screenHeight) => {
    let ratio = 1;

    let widthRatio = screenWidth / width;
    if (height * ratio > screenHeight) {
        widthRatio = screenHeight / height;
    }

    let heightRatio = screenHeight / height;
    if (width * ratio > screenWidth) {
        heightRatio = screenWidth / width;
    }

    ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

    return ratio;
};

export const getBasedOnLargeSizeDrawSize = (stdSize, sourceSize) => {
    let result = {};
    const xWidth = stdSize.height * (sourceSize.width / sourceSize.height);
    const yHeight = stdSize.width * (sourceSize.height / sourceSize.width);

    if (xWidth <= stdSize.width) {
        result = {
            width: xWidth,
            height: stdSize.height,
        };
    } else {
        result = {
            width: stdSize.width,
            height: yHeight,
        };
    }

    return result;
};
