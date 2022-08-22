import { Avatar } from '@mui/material';
import axios from 'axios';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchComments } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './ARCList.module.css';
import { checkTokenExpire } from '../../utils/auth';
import Notification from '../Common/ETC/Notification';

const Comment = props => {
    const {
        comment: { comment, commenter, time_commented, id: commentId, showLoadMore, profile_url },
    } = props;
    const guide = useSelector(state => state.guide);

    const dispatch = useDispatch();
    const [editComment, setEditComment] = useState('');
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEditingMode, setIsEditingMode] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const handleEdit = async id => {
        try {
            await axios.put(
                '/api/guide_comment',
                { id, comment: editComment.trim() },
                await checkTokenExpire(),
            );
            await dispatch(fetchComments(guide.data.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } catch (err) {
            setNotification({
                open: true,
                message:
                    'Comment update error - There was an error while trying to update the comment',
                type: 'error',
            });
        }
        setIsEditingMode(false);
    };

    const getCommentAvatar = (profile_url, commenter) =>
        profile_url ? (
            <Avatar className={styles.CommenterAvatar} src={`/${profile_url}`} size="default" />
        ) : (
            <Avatar className={styles.CommenterAvatar} size="default">
                {commenter &&
                    `${commenter.split(' ')[0][0].toUpperCase()}${commenter
                        .split(' ')[1][0]
                        .toUpperCase()}`}
            </Avatar>
        );

    const getCommentAuthor = (commenter, time_commented) => {
        return (
            <>
                <span>{commenter || 'Anonymous'}</span>
                <span>{getLocalTime(time_commented).fullDate}</span>
            </>
        );
    };

    const getCommentContent = (id, comment, mentioned_user) => {
        if (selectedCommentId === id && isEditingMode) {
            return (
                <input
                    autoFocus
                    autoComplete="off"
                    className={styles.Input}
                    value={editComment}
                    placeholder="Edit a comment"
                    onChange={e => setEditComment(e.target.value)}
                    onPressEnter={() =>
                        !editComment || /^ *$/.test(editComment) ? null : handleEdit(id)
                    }
                />
            );
        }
        return mentioned_user ? (
            <div className={styles.MentionedContainer}>
                <span className={styles.MentionedText}>@{mentioned_user}</span>
                <span>{comment}</span>
            </div>
        ) : (
            <span>{comment}</span>
        );
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <div className="CommentBox">
            <div className="CommenterAvatar">{getCommentAvatar(profile_url, commenter)}</div>
            <div>
                <div className="CommentAuthor">{getCommentAuthor(commenter, time_commented)}</div>
                <div className="CommentContent">{getCommentContent(commentId, comment)}</div>
                <div className="CommentActions"></div>
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
};

export default Comment;
