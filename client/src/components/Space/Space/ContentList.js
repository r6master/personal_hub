import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import CloudIcon from '../../Common/Icon/Cloud';
import ScreenShare from '../../Common/Icon/ScreenShare';
// import { resetSpaceSelectedNote } from '../../../../actions';
import { isMobile } from 'react-device-detect';
import Cam from '../../Common/Icon/Cam';
import ContentListItem from '../View/Contents/ContentListItem';
import { resetSpaceSelectedNote } from '../../../actions';
function ContentList({isContentList, isVideoChapterOpen , onOpenScreenShare, onClickOpenContentButton, isSplitView}) {
    const dispatch = useDispatch();

    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);

    /** Safari가 13+ 버전 이상인지 체크 **/
    const isSafariOver13 =
        window.DeviceOrientationEvent !== undefined &&
        typeof window.DeviceOrientationEvent.requestPermission === 'function';

    const requestPermissionSafari = () => {
        if (isSafariOver13) {
            window.DeviceMotionEvent.requestPermission()
                .then(state => {
                    if (state === 'granted') {
                        /** 모션 이벤트 권한 허용을 눌렀을때 **/
                        window.addEventListener('devicemotion', () => {});
                    } else if (state === 'denied') {
                        /** 모션 이벤트 권한 취소를 눌렀을때 **/
                        /** Safari 브라우저를 종료하고 다시 접속하도록 유도하는 UX 화면 필요 **/
                    }
                })
                .catch(e => {
                    console.error(e);
                });
        } else {
            window.addEventListener('devicemotion', () => {});
        }
    };


    const contentOpenButton = (
        <StyledToolTip title={'Open Content'} arrow>
            <button
                className={
                    'OptionButton ' +
                    (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
                }
                onClick={() => {
                    onClickOpenContentButton();
                    dispatch(resetSpaceSelectedNote());
                }}
            >
                <CloudIcon size={24} color={'#000000'} />
                {isContentList || isVideoChapterOpen ? (
                    <label className="Caption1">Open Content</label>
                ) : null}
            </button>
        </StyledToolTip>
    );

    const camOpenButton = (
        <StyledToolTip title={'Screen Share'} arrow>
            <button
                className={
                    'OptionButton ' +
                    (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
                }
                onClick={() => {
                    requestPermissionSafari();
                    onOpenScreenShare(true);
                    dispatch(resetSpaceSelectedNote());
                }}
            >
                {isMobile ? (
                    <>
                        <Cam size={24} color={'#000000'} />
                        {isContentList || isVideoChapterOpen ? (
                            <label className="Caption1">Camera</label>
                        ) : null}
                    </>
                ) : (
                    <>
                        <ScreenShare size={24} color={'#000000'} />
                        {isContentList || isVideoChapterOpen ? (
                            <label className="Caption1">Screen Share</label>
                        ) : null}
                    </>
                )}
            </button>
        </StyledToolTip>
    );


    return (
        <div
        className={
            isContentList
                ? 'ContentLeftOptionContainer ContainerOn'
                : 'ContentLeftOptionContainer ContainerOff'
        }
        key={space.info.id}
    >
        {space.controller === currentUser.data.id ? (
            <div
                className={
                    isContentList || isVideoChapterOpen
                        ? 'ContentTopOptionContainer OnList'
                        : 'ContentTopOptionContainer OffList'
                }
            >
                {contentOpenButton}
                <div
                    className={
                        isContentList || isVideoChapterOpen
                            ? 'SeparationOn'
                            : 'SeparationOff'
                    }
                />

                {camOpenButton}
            </div>
        ) : null}
        {isContentList && (
            <div
                className="ContentListBox"

                onClick={() => {
                    dispatch(resetSpaceSelectedNote());
                }}
            >
                {space &&
                    space.contents.length !== 0 &&
                    space.contents.map(element => {
                        if (!element?.info) return;
                        return (
                            <ContentListItem
                                key={element.info.id}
                                content={element}
                                isControl={space.controller === currentUser.data.id}
                                isSplitView={isSplitView}
                            />
                        );
                    })}
            </div>
        )}
    </div>
    );
}

export default ContentList;