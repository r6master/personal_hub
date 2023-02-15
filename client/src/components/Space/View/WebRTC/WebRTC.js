import * as React from 'react';
import '../../Style/Spaces.css';
import LocalVideo from './LocalVideo';
import RemoteVideo from './RemoteVideo';
import { useSelector } from 'react-redux';

const WebRTC = props => {
    const {
        spaceID,
        currentUser,
        webRTCOption,
        isContents,
        onNotificationOpen,
        content,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isControl,
        isComponentReset,
    } = props;
    const space = useSelector(state => state.spaces.space);

    const renderingRemoteVideo = () => {
        if (!space.users) return;

        let result = [];

        for (let i = 0; i < space.users.length; i++) {
            if (space.users[i].user_id !== currentUser) {
                result.push(
                    <RemoteVideo
                        key={space.users[i].user_id}
                        isSound={webRTCOption && webRTCOption.isSound}
                        user={space.users[i]}
                        spaceID={spaceID}
                        content={content}
                    />,
                );
            }
        }

        return result;
    };

    return (
        <div className={isContents ? 'WebRTCContainer' : 'VideoNone'}>
            <LocalVideo
                onNotificationOpen={onNotificationOpen}
                muted
                currentUser={currentUser}
                spaceID={spaceID}
                isSound={false}
                onOpenShareVideoSteam={onOpenShareVideoSteam}
                isShareVideoStream={isShareVideoStream}
                content={content}
                isControl={isControl}
                isComponentReset={isComponentReset}
            />
            {renderingRemoteVideo()}
        </div>
    );
};
export default WebRTC;
