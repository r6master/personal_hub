export const calculatePresenterCoordSync = (screenDom, renderSize, pan) => {
    let areaOfInterestRatioTop = 0;
    let areaOfInterestRatioLeft = 0
    let areaOfInterestRatioWidth = 1;
    let areaOfInterestRatioHeight = 1;

    try {
        let screenSize = getTargetScreenSize(screenDom);
        console.log(`presenter zoom ratio: ${renderSize.width / screenSize.width}`);

        //calculate pan ratio top
        if (renderSize.width != 0) {
            areaOfInterestRatioLeft = pan.left / renderSize.width;
            areaOfInterestRatioWidth = screenSize.width / renderSize.width;
        }
        if (renderSize.height != 0) {
            areaOfInterestRatioTop = pan.top / renderSize.height;
            areaOfInterestRatioHeight = screenSize.height / renderSize.height;
        }
    } catch (error) {
        console.log(error.message);
    }

    console.log(`presenter coord sync : top,left(${areaOfInterestRatioTop.toFixed(2)},${areaOfInterestRatioLeft.toFixed(2)}), width*height(${areaOfInterestRatioWidth.toFixed(2)}*${areaOfInterestRatioHeight.toFixed(2)})`);
    return  {left: areaOfInterestRatioLeft, top: areaOfInterestRatioTop, width: areaOfInterestRatioWidth, height: areaOfInterestRatioHeight};
    // let areaOfInterestCenter = 0;
    // let panRatioLeft = 0
    // let panRatioRight = 0;

    // try {
    //     let screenSize = getTargetScreenSize(screenDom);

    //     //calculate pan ratio top
    //     if (screenSize.height != 0) {
    //         // panRatioTop = pan.top / screenSize.height;
    //         areaOfInterestCenter = (pan.top + (screenSize.height / 2)) / renderSize.height;
    //     }
        
    //     //calculate pan ratio left/right
    //     if (screenSize.width != 0) {
    //         panRatioLeft = pan.left / screenSize.width;
    //         panRatioRight = (renderSize.width-(pan.left+screenSize.width))/screenSize.width;
    //     }
    // } catch (error) {
    //     console.log(error.message);
    // }

    // console.log(`presenter coord sync : pan top(${pan.top}), AoI(${areaOfInterestCenter.toFixed(2)}), pan margin ratio(${panRatioLeft.toFixed(2)}, ${panRatioRight.toFixed(2)})`);
    // return  {center: areaOfInterestCenter, left: panRatioLeft, right: panRatioRight};
}

export const calculateAudienceCoordSync = (screenDom, contentSize, syncRatio) => {
    let panTop = 0;
    let panLeft = 0;
    let panRight = 0;
    let zoomRatio = 1;

    try {
        const screenSize = getTargetScreenSize(screenDom);
        let allowanceHorizontal, allowanceVertical;
        let renderSizeWidth, renderSizeHeight;
        let areaOfInterestTop, areaOfInterestLeft;
        let areaOfInterestCenterTop, areaOfInterestCenterLeft;

        //calculate zoom allowance for each axis
        allowanceHorizontal = screenSize.width / contentSize.width / syncRatio.width;
        allowanceVertical = screenSize.height / contentSize.height / syncRatio.height;

        //determine zoom ratio
        zoomRatio = Math.min(allowanceHorizontal, allowanceVertical);
        console.log(`zoom value: ${zoomRatio}`);

        //calculate rendering size
        renderSizeWidth = contentSize.width * zoomRatio;
        renderSizeHeight = contentSize.height * zoomRatio;

        //calculate area of interest
        areaOfInterestTop = renderSizeHeight * syncRatio.top;
        areaOfInterestLeft = renderSizeWidth * syncRatio.left;
        areaOfInterestCenterTop = areaOfInterestTop + screenSize.height * 0.5;
        areaOfInterestCenterLeft = areaOfInterestLeft + screenSize.width * 0.5;

        //calculate pan
        panTop = areaOfInterestCenterTop - (screenSize.height * 0.5);
        panLeft = areaOfInterestCenterLeft - (screenSize.width * 0.5);

    } catch (error) {
        console.log(error.message);
    }

    console.log(`audience coord sync : top, left(${panTop}, ${panLeft}) `);
    return  {top: panTop, left: panLeft, zoom: zoomRatio};
    // let panTop = 0;
    // let panLeft = 0;
    // let panRight = 0;
    // let zoomRatio = 1;

    // try {
    //     let screenSize = getTargetScreenSize(screenDom);

    //     //calculate actual pan as pixel
    //     const renderMarginLeft = screenSize.width * syncRatio.left;
    //     const renderMarginRight = screenSize.width * syncRatio.right;

    //     // calculate rendering content size
    //     const renderSizeWidth = screenSize.width + (renderMarginLeft + renderMarginRight);

    //     //calculate zoom ratio
    //     if (screenSize.width != 0) {
    //         zoomRatio = renderSizeWidth / contentSize.width;
    //     }

    //     const renderSizeHeight = contentSize.height * zoomRatio;
       
    //     //calculate pan values
    //     panTop = syncRatio.center * renderSizeHeight - (screenSize.height / 2);
    //     panLeft = screenSize.width * syncRatio.left;
    //     panRight = screenSize.width * syncRatio.right;

    // } catch (error) {
    //     console.log(error.message);
    // }

    // console.log(`audience coord sync : Pan top(${panTop.toFixed(0)}) AOI(${syncRatio.center}), pan margin(${panLeft.toFixed(0)}, ${panRight.toFixed(0)})-> estimated zoom : ${zoomRatio}`);
    // return  {top: panTop, left: panLeft, right: panRight, zoom: zoomRatio};
}

export const getTargetScreenSize = (dom) => {
    let size = {}
    
    try {
        const width = document.getElementsByClassName(dom)[0].clientWidth;
        const height = document.getElementsByClassName(dom)[0].clientHeight;

        size = {};
        size.width = width;
        size.height = height;
    } catch(error) {
        console.log(error.message);

        size.width = document.width();
        size.height = document.height();
    }

    return size;
}
