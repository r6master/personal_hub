import React, { useEffect, useState } from 'react';
import { Avatar } from '@mui/material';
import axios from 'axios';
import { useParams } from 'react-router';
import { checkTokenExpire } from '../../utils/auth';
import { getLocalTime } from '../../utils/getLocalTime';
import Notification from '../Common/ETC/Notification';
import styles from './ARCList.module.css';
import { CommenterAvatar } from './Styles/ARCStyle';

function HistoryList(props) {
    const { id } = useParams();
    const [data, setData] = useState([]);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        fetchHistory(id);
    }, [id]);

    const fetchHistory = async guide_id => {
        const request = await axios.get(
            `/api/guide_history?guide_id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, guide_history } = request.data;
        if (is_success) {
            setData(guide_history);
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the history list',
                type: 'error',
            });
        }
    };

    const getCommentAvatar = (profile_url, name) =>
        profile_url ? (
            <Avatar
                className={styles.CommenterAvatar}
                src={`/${profile_url}`}
                size="default"
                sx={CommenterAvatar}
            />
        ) : (
            <Avatar className={styles.CommenterAvatar} size="default" sx={CommenterAvatar}>
                {name &&
                    `${name.split(' ')[0][0].toUpperCase()}${name.split(' ')[1][0].toUpperCase()}`}
            </Avatar>
        );

    const getAuthor = (name, time_updated) => {
        return (
            <div className="HistoryAuthor">
                <span>{name || 'Anonymous'}</span>
                <span>{getLocalTime(time_updated).fullDate}</span>
            </div>
        );
    };

    const getContent = (version, comment) => (
        <div className={styles.HistoryContent}>
            <span className={styles.HistoryItemText}>
                {version || 'Version N/A'} - {comment || 'No Comment'}
            </span>
        </div>
    );

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className={styles.HistoryContainer}>
            {data.map(({ id, version, comment, name, time_updated, profile_url }) => (
                <div className="History">
                    <div className="HistoryAvatar">{getCommentAvatar(profile_url, name)}</div>
                    <div className="HistoryDetails">
                        {getAuthor(name, time_updated)}
                        {getContent(version, comment)}
                    </div>
                </div>
            ))}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
}

export default HistoryList;
