import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';

const VideoViewer = props => {
    const { content, isControl, isActivated } = props;
    const dispatch = useDispatch();
    const agoraUser = useSelector(state => state.space.agora.users);
    const attendees = useSelector(state => state.space.attendees);
    const space = useSelector(state => state.space);

    React.useEffect(async () => {
        try {
            const agora = agoraUser[attendees[content.open_by.id].agora.uid];
            if (agora && agora.videoTrack) {
                agora.videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: false,
                });
                if(attendees[content.open_by.id].agora.uid === space.agora.uid){
                    agora.videoTrack.on('track-ended', () => {
                        onOpenShareVideoSteam(false);
                        if (!isMobile) {
                            notifyCloseContent(content.info.id);
                        }
                    });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [agoraUser, attendees]);

    return <div className="CamViewer" id={`${content.info.type}_${content.open_by.id}`}></div>;
};

export default VideoViewer;
