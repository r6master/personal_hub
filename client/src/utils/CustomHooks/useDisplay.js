import React from 'react';
import { useMediaQuery } from 'react-responsive';
import { IS_DESKTOP, IS_MOBILE, IS_TABLET } from '../../constants/mediaQuery';

function useDisplay() {
    const isMobile = useMediaQuery(IS_MOBILE)
    const isTablet = useMediaQuery(IS_TABLET)
    const isDesktop = useMediaQuery(IS_DESKTOP)
    const [display, setDisplay] = React.useState(null)


    React.useEffect(()=> {
        setDisplay(prevState => {
        if(!isDesktop && !isMobile && !isTablet)return prevState
        if(isMobile)return 'mobile'
        if(isTablet)return 'tablet'
        if(isDesktop)return 'desktop'
        })

    },[isDesktop,isMobile,isTablet])

    return {display};
}

export default useDisplay;