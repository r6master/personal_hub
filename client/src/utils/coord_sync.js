export const calculatePresenterCoordSync = (screenDom, renderSize, pan) => {
    let areaOfInterestCenter = 0;
    let panRatioLeft = 0
    let panRatioRight = 0;

    try {
        let screenSize = getTargetScreenSize(screenDom);

        //calculate pan ratio top
        if (screenSize.height != 0) {
            // panRatioTop = pan.top / screenSize.height;
            areaOfInterestCenter = (pan.top + (screenSize.height / 2)) / renderSize.height;
        }
        
        //calculate pan ratio left/right
        if (screenSize.width != 0) {
            panRatioLeft = pan.left / screenSize.width;
            panRatioRight = (renderSize.width-(pan.left+screenSize.width))/screenSize.width;
        }
    } catch (error) {
        console.log(error.message);
    }

    // console.log(`presenter coord sync : pan top(${pan.top}), AoI(${areaOfInterestCenter.toFixed(2)}), pan margin ratio(${panRatioLeft.toFixed(2)}, ${panRatioRight.toFixed(2)})`);
    return  {center: areaOfInterestCenter, left: panRatioLeft, right: panRatioRight};
}

export const calculateAudienceCoordSync = (screenDom, contentSize, syncRatio) => {
    let panTop = 0;
    let panLeft = 0;
    let panRight = 0;
    let zoomRatio = 1;

    try {
        let screenSize = getTargetScreenSize(screenDom);

        //calculate actual pan as pixel
        const renderMarginLeft = screenSize.width * syncRatio.left;
        const renderMarginRight = screenSize.width * syncRatio.right;

        // calculate rendering content size
        const renderSizeWidth = screenSize.width + (renderMarginLeft + renderMarginRight);

        //calculate zoom ratio
        if (screenSize.width != 0) {
            zoomRatio = renderSizeWidth / contentSize.width;
        }

        const renderSizeHeight = contentSize.height * zoomRatio;
       
        //calculate pan values
        panTop = syncRatio.center * renderSizeHeight - (screenSize.height / 2);
        panLeft = screenSize.width * syncRatio.left;
        panRight = screenSize.width * syncRatio.right;

    } catch (error) {
        console.log(error.message);
    }

    // console.log(`audience coord sync : Pan top(${panTop.toFixed(0)}) AOI(${syncRatio.center}), pan margin(${panLeft.toFixed(0)}, ${panRight.toFixed(0)})-> estimated zoom : ${zoomRatio}`);
    return  {top: panTop, left: panLeft, right: panRight, zoom: zoomRatio};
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
