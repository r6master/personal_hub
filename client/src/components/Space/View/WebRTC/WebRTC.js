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
    } = props;
    const space = useSelector(state => state.space);
    const attendees = useSelector(state => state.space.users.attendees);
    const content = useSelector(state => state.space.activatedContent);

    const renderingRemoteVideo = () => {
        if (!attendees) return;

        let result = [];

        for (let userID of Object.keys(attendees)) {
            if (userID !== currentUserID) {
                result.push(
                    <RemoteVideo
                        spaceID={space.info.id}
                        userID={userID}
                        userStatus={attendees[userID].status}
                        content={content}
                    />,
                );
            } else {
                result.push(
                    <LocalVideo
                        onNotificationOpen={onNotificationOpen}
                        currentUserID={userID}
                        spaceID={space.info.id}
                        onOpenShareVideoSteam={onOpenShareVideoSteam}
                        isShareVideoStream={isShareVideoStream}
                        content={content}
                        isComponentReset={isComponentReset}
                    />,
                );
            }
        }
        return result;
    };

    return (
        <div
            className={
                content &&
                (content.info.type === types.MODEL_TOOL ||
                    content.info.type === types.AR_CAM_TOOL ||
                    content.info.type === types.SCREEN_SHARE_TOOL)
                    ? 'WebRTCContainer'
                    : 'VideoNone'
            }
        >
            {renderingRemoteVideo()}
        </div>
    );
};
export default WebRTC;
