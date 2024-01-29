export const returnDisplay = ({isDesktop, isTablet, isMobile}) => {
    let display = null
    if(isDesktop){
        display = 'desktop'
    }
    if(isMobile){
        display = 'mobile'
    }
    if(isTablet){
        display = 'tablet'
    }

    if(display){
        return display
    }
    
}