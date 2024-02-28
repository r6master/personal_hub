import React from 'react';
import UserAvatar from '../../Common/Info/UserAvatar';
import Crown from '../../Common/Icon/Crown';
import styles from '../Style/Space.module.css';
import { useSelector } from 'react-redux';
import Mute from '../../Common/Icon/Mute';

const compareProps = (prev, next) => {
    return (
        prev.userId === next.userId &&
        prev.size === next.size 
    );
};

function AttendeeAvatar({userId, size}) {
    const spaceController = useSelector(state => state.space.controller);
    const spaceAttendees = useSelector(state => state.space.attendees);
    const spaceAttendeesStatus = useSelector(state => state.space.attendees_status);

    const [user, setUser] = React.useState(null)
    const [volume, setVolume] = React.useState(null)

    React.useEffect(()=> {
        if(userId){
            setUser({mute: spaceAttendeesStatus[userId]?.mute, ...spaceAttendees[userId]?.info})
        }
    },[userId])

    React.useEffect(()=> {
        if(spaceAttendeesStatus?.[userId]?.mic_volume !== volume){
            setVolume(spaceAttendeesStatus[userId]?.mic_volume)
            // console.log(`${userId} :`,spaceAttendeesStatus[userId].mic_volume)
        }
   
        if(spaceAttendeesStatus?.[userId]?.mute !== user?.mute){
            setUser(prev => {  
                return{...prev, mute: spaceAttendeesStatus[userId].mute }})
        }

    },[spaceAttendeesStatus, userId])
    // },[spaceAttendeesStatus?.[userId]?.mic_volume])

    return (
        <>
        {user ?<> <div
        className={`Avatar ${styles.AttendeeAvatar}`}
    >
        {spaceController === userId ? (
        <div className={styles.ControllerCrown}>
            <Crown />
        </div>) : null}
        
        <UserAvatar
            // className={styles.PulseAnimationContainer}
            user={{
                first_name: user.first_name,
                last_name: user.last_name,
                profile_url: user.profile_url,
            }}
            size={size ? size : 48}
            borderColor={user.border_color}
        />
        {user?.mute ? (
            <div className={'MuteIcon'}>
                <Mute />
                </div>
        ) : null}
    </div>
    <div className={volume ? styles.pulse_animation : ""}></div> </>: null}
    </>
    );
}

export default React.memo(AttendeeAvatar,compareProps);