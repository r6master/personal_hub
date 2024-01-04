import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ContentListItem from '../View/Contents/ContentListItem';
import { resetSpaceSelectedNote } from '../../../actions';

function ContentList({isContentList, isSplitView}) {
    const dispatch = useDispatch();

    // const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceContents = useSelector(state => state.space.contents);
    const spaceController = useSelector(state => state.space.controller);
    /** Safari가 13+ 버전 이상인지 체크 **/
    // const isSafariOver13 =
    //     window.DeviceOrientationEvent !== undefined &&
    //     typeof window.DeviceOrientationEvent.requestPermission === 'function';

    // const requestPermissionSafari = () => {
    //     if (isSafariOver13) {
    //         window.DeviceMotionEvent.requestPermission()
    //             .then(state => {
    //                 if (state === 'granted') {
    //                     /** 모션 이벤트 권한 허용을 눌렀을때 **/
    //                     window.addEventListener('devicemotion', () => {});
    //                 } else if (state === 'denied') {
    //                     /** 모션 이벤트 권한 취소를 눌렀을때 **/
    //                     /** Safari 브라우저를 종료하고 다시 접속하도록 유도하는 UX 화면 필요 **/
    //                 }
    //             })
    //             .catch(e => {
    //                 console.error(e);
    //             });
    //     } else {
    //         window.addEventListener('devicemotion', () => {});
    //     }
    // };

    return (
        <div
        className={
            isContentList
                ? 'ContentLeftOptionContainer ContainerOn'
                : 'ContentLeftOptionContainer ContainerOff'
        }
        key={spaceInfo}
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
                                isSplitView={isSplitView}
                            />
                        );
                    })}
            </div>
        )}
    </div>
    );
}

export default React.memo(ContentList);