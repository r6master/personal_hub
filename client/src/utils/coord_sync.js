import * as types from '../components/Space/type';
import * as logger from './logger';
/*
Sync Part
*/
export const calculatePresenterCoordSync = (screenSize, renderSize, pan) => {
    let areaOfInterestRatioTop = 0;
    let areaOfInterestRatioLeft = 0;
    let areaOfInterestRatioWidth = 1;
    let areaOfInterestRatioHeight = 1;

    try {
        //calculate pan ratio top
        if (renderSize.width !== 0) {
            areaOfInterestRatioLeft = pan.left / renderSize.width;
            areaOfInterestRatioWidth = screenSize.width / renderSize.width;
        }
        if (renderSize.height !== 0) {
            areaOfInterestRatioTop = pan.top / renderSize.height;
            areaOfInterestRatioHeight = screenSize.height / renderSize.height;
        }
    } catch (error) {
        console.log(error.message);
    }

    const sync = {
        left: areaOfInterestRatioLeft > 0 ? areaOfInterestRatioLeft : 0,

        top: areaOfInterestRatioTop > 0 ? areaOfInterestRatioTop : 0,

        width: areaOfInterestRatioWidth > 0 ? areaOfInterestRatioWidth : 0,

        height: areaOfInterestRatioHeight > 0 ? areaOfInterestRatioHeight : 0,
    };

    console.log(
        `presenter coord sync : top,left(${sync.top.toFixed(2)},${sync.left.toFixed(
            2,
        )}), width*height(${sync.width.toFixed(2)}*${sync.height.toFixed(2)})`,
    );
    return sync;
};

export const calculateAudienceCoordSync = (screenSize, contentSize, syncRatio) => {
    let panTop = 0;
    let panLeft = 0;
    let zoomRatio = 1;

    if(screenSize.width === 0 || screenSize.height === 0|| contentSize.width === 0|| contentSize.height === 0){
        return { top: 0, left: 0, zoom: 0 };
    }

    try {
        let renderSizeWidth, renderSizeHeight;
        let areaOfInterestTop, areaOfInterestLeft;
        let areaOfInterestCenterTop, areaOfInterestCenterLeft;


      //가로핏, 세로핏에 따른 줌배율 계산
      const zoomRatio =  adaptiveFitRatio(types.FIT_SIZE, screenSize, contentSize, syncRatio);
    //   zoomRatio = fitRatio / syncRatio.width;

        console.log(`calculated zoom value from sync ratio: ${zoomRatio}`);

        //calculate rendering size
        // renderSizeWidth = contentSize.width ;
        // renderSizeHeight = contentSize.height ;
        renderSizeWidth = contentSize.width * zoomRatio;
        renderSizeHeight = contentSize.height * zoomRatio;

        //calculate area of interest
        areaOfInterestTop = renderSizeHeight * syncRatio.top;
        areaOfInterestLeft = renderSizeWidth * syncRatio.left;
        areaOfInterestCenterTop = areaOfInterestTop + screenSize.height * 0.5;
        areaOfInterestCenterLeft = areaOfInterestLeft + screenSize.width * 0.5;

        //calculate pan
        panTop = areaOfInterestCenterTop - screenSize.height * 0.5;
        panLeft = areaOfInterestCenterLeft - screenSize.width * 0.5;

        return { top: panTop, left: panLeft, zoom: zoomRatio };
    } catch (error) {
        console.log(error.message);
    }

    console.log(`audience coord sync : top, left(${panTop}, ${panLeft}) `);
    // return { top: panTop, left: panLeft, zoom: zoomRatio };
};

const calculateAreaOfInterestCenter = (screenSize, pan) => {
    let areaOfInterestHorizontalCenter = 0;
    let areaOfInterestVerticalCenter = 0;

    try {
        areaOfInterestHorizontalCenter = pan.left + screenSize.width * 0.5;
        areaOfInterestVerticalCenter = pan.top + screenSize.height * 0.5;
    } catch (error) {
        console.log(error.message);
    }

    return {
        left: areaOfInterestHorizontalCenter,
        top: areaOfInterestVerticalCenter,
    };
};

export const calculateAreaOfInterestAdjustment = (screenSize, pan, oldZoom, newZoom) => {
    const areaOfInterestCenter = calculateAreaOfInterestCenter(screenSize, pan);
    let adjustment = {
        top: 0,
        left: 0,
    };
    if (oldZoom !== 0) {
        const newAreaOfInterestCenter = {
            top: areaOfInterestCenter.top * (newZoom / oldZoom),
            left: areaOfInterestCenter.left * (newZoom / oldZoom),
        };

        adjustment = {
            top: pan.top + newAreaOfInterestCenter.top - areaOfInterestCenter.top,
            left: pan.left + newAreaOfInterestCenter.left - areaOfInterestCenter.left,
        };
    }

    console.log(`ZOOM center adjustment: ${JSON.stringify(adjustment)}`);

    return adjustment;
};

/*
DOM Part
FIXME -> 이부분 나중에 분리
*/
export const getTargetScreenSize = dom => {
    let size = {};

    try {
        let width, height;
        if (document.getElementsByClassName(dom).length) {
            width = document.getElementsByClassName(dom)[0].clientWidth;
            height = document.getElementsByClassName(dom)[0].clientHeight;
        } else {
            width = document.getElementById(dom).clientWidth;
            height = document.getElementById(dom).clientHeight;
        }

        size = {};

        if(width === 0 || height ===0){
            width = document.body.clientWidth;
            height = document.body.clientHeight;
        }
        
        size.width = width;
        size.height = height;
    } catch (error) {
        console.log(error.message);

        size.width = document.body.clientWidth;
        size.height = document.body.clientHeight;
    }

    return size;
};

export const updateCanvasTranslate = (canvas, renderingSize, screenSize, yAdjustment, isImage) => {
    try {
        //dom size
        canvas.style.width = renderingSize.width + 'px';
        canvas.style.height = renderingSize.height + 'px';

        //transform
        if (yAdjustment || yAdjustment === 0) {
            canvas.style.top = `${yAdjustment}px`;
            // canvas.style.transform = `translateY(${yAdjustment}px)`;

            if (renderingSize.width > screenSize.width) {
                canvas.style.left = '0px';
                canvas.style.marginLeft = ""
                // canvas.style.transform = canvas.style.transform + ' translateX(0%)';
            } else {
                canvas.style.left = '50%';
                canvas.style.marginLeft = `-${renderingSize.width/2}px`
                // canvas.style.transform = canvas.style.transform + ' translateX(-50%)';
            }
        } else {
            if (isImage) {
     
                if (renderingSize.width > screenSize.width) {
                    canvas.style.left = '0px';
                    canvas.style.marginLeft = ""
 
                } else {
                    canvas.style.left = '50%';

                    canvas.style.marginLeft = `-${renderingSize.width/2}px`
    
                }

                if (renderingSize.height > screenSize.height) {
                    canvas.style.top = '0px';
                    canvas.style.marginTop = ""
 
                } else {
                    canvas.style.top = '50%';

                    canvas.style.marginTop = `-${renderingSize.height/2}px`

                }
         
            } else {
                canvas.style.left = '0px';
                canvas.style.transform = 'translateX(0%)';
            }
        }
    } catch (error) {
        console.log(error.message);
    }
};

export const updateFabricSize = (fabricObject, renderingSize, zoom) => {
    try {
        //fabric resize
        if (fabricObject.lowerCanvasEl) {
            fabricObject.zoomToPoint({ x: 0, y: 0 }, zoom);
            fabricObject.setWidth(renderingSize.width);
            fabricObject.setHeight(renderingSize.height);
            fabricObject.renderAll(fabricObject);
        }
    } catch (error) {
        console.log(error.message);
    }
};

export const calculateScrollArea = (maxWidth, totalHeight, zoomRatio) => {
    let scrollWidth;
    let scrollHeight;

    try {
        scrollWidth = maxWidth * zoomRatio;
        scrollHeight = totalHeight * zoomRatio;

        console.log(`scroll area: ${scrollWidth}*${scrollHeight}`);
    } catch (error) {
        scrollWidth = maxWidth;
        scrollHeight = totalHeight;

        console.log(`calculating scroll area failed: ${error.message}`);
    }

    return { width: scrollWidth + 'px', height: scrollHeight + 'px' };
};

export const setScrollPosition = (targetDOM, targetPosition) => {
    try {
        // console.log(`setting scroll position ${JSON.stringify(targetPosition)}`);
        if (
            targetPosition.top <= targetDOM.scrollHeight &&
            targetPosition.left <= targetDOM.scrollWidth
        ) {
            // update scroll position
            targetDOM.scrollTop = targetPosition.top;
            targetDOM.scrollLeft = targetPosition.left;
        }
    } catch (error) {
        console.log(`can not adjust scroll position ${error.message}`);
    }
};

export const checkDeviceScreenLimit = renderingPageSize => {
    const LIMIT_SIZE = 16777216; // 4096*4096

    let isRistrict = false;

    if (
        renderingPageSize.width *
            window.devicePixelRatio *
            renderingPageSize.height *
            window.devicePixelRatio >=
        LIMIT_SIZE
    ) {
        isRistrict = true;
    }

    return isRistrict;
};

export const calculateFitRatio = (mode, screenSize, contentSize) => {
    //fit mode: width, height, size
    let zoomRatio = 1.0;

    try {
        if(mode === types.FIT_WIDTH) {
            zoomRatio = screenSize.width / contentSize.width;
        } else if(mode === types.FIT_HEIGHT) {
            zoomRatio = screenSize.height / contentSize.height;
        } else if(mode === types.FIT_SIZE) {
            let widthRatio = screenSize.width / contentSize.width;
            let heightRatio = screenSize.height / contentSize.height;

            zoomRatio = Math.min(widthRatio, heightRatio);
        }
    } catch (error) {
        logger.error(error.message);
    }

    logger.debug(`fit ratio calculated : ${zoomRatio}`);

    return zoomRatio;
}

export const adaptiveFitRatio = (mode, screenSize, contentSize, syncRatio) => {
    //fit mode: width, height, size
    let fitRatio = 1.0;
    let zoomRatio = 1.0;

    try {
        if(mode === types.FIT_WIDTH) {
            fitRatio = screenSize.width / contentSize.width;
            zoomRatio = fitRatio / syncRatio.width;
        } else if(mode === types.FIT_HEIGHT) {
            fitRatio = screenSize.height / contentSize.height;
            zoomRatio = fitRatio / syncRatio.height;
        } else if(mode === types.FIT_SIZE) {
            let widthRatio = screenSize.width / contentSize.width;
            let heightRatio = screenSize.height / contentSize.height;

            fitRatio = Math.min(widthRatio, heightRatio);
            // fitRatio = Math.min(widthRatio, heightRatio, syncRatio.width, syncRatio.height);

            zoomRatio = fitRatio / Math.min(syncRatio.width, syncRatio.height);
        }
    } catch (error) {
        logger.error(error.message);
    }

    logger.debug(`fit ratio calculated : ${fitRatio}`);

    return zoomRatio;
}
