import React from 'react';
import styles from '../Style/SpaceResponsive.module.css';
import { resetSpaceSelectedNote } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';
import ContentListItem from '../View/Contents/ContentListItem';
function ContentListMobile({ isContentList, onContentListOpen, onOpenCloud,onOpenLocal,onOpenCamera, onOpenScreenShare }) {
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const spaceContents = useSelector(state => state.space.contents);
    const spaceController = useSelector(state => state.space.controller);

    const [isMobileDevice, setIsMobileDevice] = React.useState(false)

    React.useEffect(() => {
        if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)){
          // true for mobile device
          setIsMobileDevice(true)
          console.log(true)
        }else{
          // false for not mobile device
          setIsMobileDevice(false)
          console.log(false)
        }
            }, []);

    const handleCloudOpen = () => {
        onOpenCloud()
        onContentListOpen();
    }

    return (
        <>
            {isContentList && (
                <div
                    className={
                       `${styles.SpaceMenuMobile} ${styles.ContainerOnRight}` 
                    }
                    // key={spaceInfo}
                >
                    
                    <div
                        className={styles.ContentListBoxMobile}
                        onClick={() => {
                            dispatch(resetSpaceSelectedNote());
                        }}
                    >
                        <div className={`Title2 ${styles.MenuTitleMobile}`}>Content List</div>
                        <div className={styles.ContentListItemContainerMobile}>
                        {spaceContents.length !== 0 &&
                            spaceContents.map(element => {
                                if (!element?.info) return null;
                                return (
                                    <ContentListItem
                                        key={element.info.id}
                                        content={element}
                                        isControl={spaceController === currentUser.data.id}
                                        onContentListOpen={onContentListOpen}
                                    />
                                );
                            })}
                            </div>
                    </div>
                    <div className={styles.AddContent}>
                        <hr style={{width:'90%'}}/>
                    <div className={`Title2 ${styles.MenuTitleMobile}`}>+ Add Content</div>
                    <div className={`ButtonText1 ${styles.SpaceMenuItemMobile} ${spaceController !== currentUser.data.id ? styles.MenuItemMobileDisabled : ''}`} onClick={handleCloudOpen}>Cloud</div>
                    <div className={`ButtonText1 ${styles.SpaceMenuItemMobile} ${spaceController !== currentUser.data.id ? styles.MenuItemMobileDisabled : ''}`} onClick={onOpenLocal}>Local</div>
                    <div className={`ButtonText1 ${styles.SpaceMenuItemMobile} ${spaceController !== currentUser.data.id ? styles.MenuItemMobileDisabled : ''}`} onClick={onOpenCamera}>Camera</div>
                    {!isMobileDevice && <div className={`ButtonText1 ${styles.SpaceMenuItemMobile} ${spaceController !== currentUser.data.id ? styles.MenuItemMobileDisabled : ''}`} onClick={onOpenScreenShare}>Screen Share</div>}
                    </div>
                </div>
            )}
            {/* {isContentList && <div className={styles.overlay} onClick={onContentListOpen}></div>} */}
        </>
    );
}

export default ContentListMobile;
