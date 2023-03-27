import * as React from 'react';
import '../../Style/Spaces.css';
import LocalVideo from './LocalVideo';
import RemoteVideo from './RemoteVideo';
import { useSelector } from 'react-redux';
import * as types from '../../type';

const WebRTC = props => {
    const {
        currentUserID,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        isQuickCapture,
        setIsQuickCapture,
        isNote,
    } = props;
    const space = useSelector(state => state.space);
    const attendees = useSelector(state => state.space.users.attendees);
    const [isCAM, setIsCAM] = React.useState(false);

    React.useEffect(async () => {
        let contents = space.contents.filter(
            element =>
                element.isActivated &&
                (element.info.type === types.SCREEN_SHARE_TOOL ||
                    element.info.type === types.AR_CAM_TOOL),
        );
        if (contents && contents.length > 0) {
            setIsCAM(true);
        } else {
            setIsCAM(false);
        }
    }, [space.contents]);

    const renderingRemoteVideo = () => {
        if (!attendees) return;

        let result = [];

        for (let userID of Object.keys(attendees)) {
            let content = space.contents.find(
                element =>
                    (element.openBy.id === userID &&
                        element.info.type === types.SCREEN_SHARE_TOOL) ||
                    (element.openBy.id === userID && element.info.type === types.AR_CAM_TOOL),
            );

            if (userID !== currentUserID) {
                result.push(
                    <RemoteVideo
                        key={userID}
                        spaceID={space.info.id}
                        userID={userID}
                        userStatus={attendees[userID].status}
                        content={content}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        currentUserID={userID}
                        isNote={isNote}
                    />,
                );
            } else {
                result.push(
                    <LocalVideo
                        key={space.info.id}
                        onNotificationOpen={onNotificationOpen}
                        currentUserID={userID}
                        spaceID={space.info.id}
                        onOpenShareVideoSteam={onOpenShareVideoSteam}
                        isShareVideoStream={isShareVideoStream}
                        content={content}
                        isComponentReset={isComponentReset}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        isNote={isNote}
                    />,
                );
            }
        }
        return result;
    };

    return <div className={isCAM ? 'WebRTCContainer' : 'VideoNone'}>{renderingRemoteVideo()}</div>;
};
export default WebRTC;
