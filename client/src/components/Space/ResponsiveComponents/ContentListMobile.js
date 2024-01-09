import React from 'react';
import styles from '../Style/SpaceResponsive.module.css'
import { resetSpaceSelectedNote } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';
import ContentListItem from '../View/Contents/ContentListItem';
function ContentListMobile({isContentList}) {
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const spaceContents = useSelector(state => state.space.contents);
    const spaceController = useSelector(state => state.space.controller);
    return (
        <div
        className={
            isContentList
                ? `${styles.ContentListMobile} ContainerOn`
                : ` ContainerOff`
        }
        // key={spaceInfo}
    >
        {isContentList && (
            <div
                className="ContentListBox"

                onClick={() => {
                    dispatch(resetSpaceSelectedNote());
                }}
            >
                {
                    spaceContents.length !== 0 &&
                    spaceContents.map(element => {
                        if (!element?.info) return null;
                        return (
                            <ContentListItem
                                key={element.info.id}
                                content={element}
                                isControl={spaceController === currentUser.data.id}
             
                            />
                        );
                    })}
            </div>
        )}
    </div>
    );
}

export default ContentListMobile;