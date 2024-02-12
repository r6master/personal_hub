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

export const getElementCoordByClass = className => {
    const element = document.querySelector(className);
    if (element) {
        const rect = element.getBoundingClientRect();
        return rect;
    } else {
        return null;
    }
};

export const calculateTableAvailableHeight = (topElementClass) => {
    //현재 화면에서 가용한 row의 갯수 결정

    //현재 화면의 높이
    const windowHeight = window.innerHeight;

    try {
        const tableBuffer = 16;
        //테이블이 가용한 위치는 검색창 기준
        const startRect = getElementCoordByClass(topElementClass);

        //테이블의 헤더 높이
        const header =
            document.querySelector('.CommonTableHeader')?.getBoundingClientRect().height ?? 48;
        //테이블 페이지 footer 높이
        const footer =
            document.querySelector('.PaginationLayout')?.getBoundingClientRect().height ?? 48;

        //가용한 높이
        return (windowHeight - startRect.bottom - header - footer - tableBuffer);
    } catch (error) {
        console.log(`calculateTableRowAvailableHeight error: ${error.message}`);
        return parseInt(windowHeight * 0.7);
    }
};

export const calculateAvailableTableRowCount = (topElementClass, rowHeight) => {
    try {
        const tableHeight = calculateTableAvailableHeight(topElementClass);
        const rowCount = parseInt(tableHeight / rowHeight);
    
        return Math.max(rowCount, 1);
    } catch (error) {
        console.log(`calculateTableRowCount error: ${error.message}`);
        return 10;
    }
}
