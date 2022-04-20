import React, { useEffect, useState } from 'react';
import '../../../Style/Spaces.css';
import LocalVideo from './LocalVideo';
import RemoteVideo from './RemoteVideo';
import { useSelector } from 'react-redux';

const WebRTC = props => {
    const { spaceID, currentUser, webRTCOption, isContents, handleNotificationOpen, getImage } =
        props;
    const space = useSelector(state => state.spaces.space);

    const renderingRemoteVideo = () => {
        if (!space.users) return;

        let result = [];

        for (let i = 0; i < space.users.length; i++) {
            console.log('asdasdasdasd', space.users[i].id);
            if (space.users[i].user_id !== currentUser && space.users[i].remoteStream) {
                result.push(
                    <RemoteVideo
                        key={space.users[i].user_id}
                        isSound={webRTCOption.isSound}
                        user={space.users[i]}
                        spaceID={spaceID}
                        getImage={getImage}
                    />,
                );
            }
        }

        return result;
    };

    return (
        <div className={isContents ? 'WebRTCContainer' : 'VideoNone'}>
            <LocalVideo
                handleNotificationOpen={handleNotificationOpen}
                muted
                currentUser={currentUser}
                spaceID={spaceID}
                isSound={false}
                getImage={getImage}
            />
            {renderingRemoteVideo()}
        </div>
    );
};
export default WebRTC;
