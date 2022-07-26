import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styles from './ARCList.module.css';
import { Avatar, Comment, Typography, notification } from 'antd';
import { checkTokenExpire } from '../../utils/auth';
import { getLocalTime } from '../../utils/getLocalTime';

const { Text } = Typography;

const HistoryList = () => {
    const { id } = useParams();
    const [data, setData] = useState([]);

    const fetchHistory = async guide_id => {
        const request = await axios.get(
            `/api/guide_history?guide_id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, guide_history } = request.data;
        if (is_success) {
            setData(guide_history);
        } else {
            notification.error({
                message: 'Unexpected error',
                description: 'There was an error while fetching the history list',
            });
        }
    };

    const getCommentAvatar = (profile_url, name) =>
        profile_url ? (
            <Avatar className={styles.CommenterAvatar} src={`/${profile_url}`} size="default" />
        ) : (
            <Avatar className={styles.CommenterAvatar} size="default">
                {name &&
                    `${name.split(' ')[0][0].toUpperCase()}${name.split(' ')[1][0].toUpperCase()}`}
            </Avatar>
        );

    useEffect(() => {
        fetchHistory(id);
    }, [id]);

    return (
        <div className={styles.HistoryContainer}>
            {data.map(({ id, comment, version, name, time_updated, profile_url }) => (
                <Comment
                    key={id}
                    author={name || 'Anonymous'}
                    content={
                        <div className={styles.HistoryDetailContainer}>
                            <Text className={styles.HistoryItemText}>
                                {version || 'Version N/A'} - {comment || 'No Comment'}
                            </Text>
                        </div>
                    }
                    datetime={getLocalTime(time_updated).fullDate}
                    avatar={getCommentAvatar(profile_url, name)}
                />
            ))}
        </div>
    );
};

export default HistoryList;
