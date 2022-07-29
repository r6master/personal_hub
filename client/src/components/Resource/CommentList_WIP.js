import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchComments, fetchResourceComments } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import { Avatar, Popper } from '@mui/material';
import { CommenterAvatar } from './Style/ResourceStyle';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import axios from 'axios';
import Save from '../Common/Icon/Save';
import Cross from '../Common/Icon/Cross';
import UserAvatar from '../Common/ETC/UserAvatar';
import ReactLoading from 'react-loading';
import styles from './Style/Resource.module.css';
import Notification from '../Common/ETC/Notification';
import { checkTokenExpire, fetchToken } from '../../utils/auth';

import {
    Delete as DeleteIcon,
    SubdirectoryArrowRight as EnterIcon,
    Error as ErrorIcon,
    Edit as EditIcon,
} from '@mui/icons-material';

const CommentList = props => {
    const dispatch = useDispatch();
    const current_user = useSelector(state => state.current_user);
    const comments = useSelector(state => state.resource_comments);
    const resource = useSelector(state => state.resources.resource);

    const [newComment, setNewComment] = useState('');
    const [editComment, setEditComment] = useState('');
    const [reply, setReply] = useState('');
    const [showLoadMore, setShowLoadMore] = useState(true);
    const [mentionedUser, setMentionedUser] = useState({ name: null, id: null });
    const [selectedParentId, setSelectedParentId] = useState(null);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEditingMode, setIsEditingMode] = useState(false);

    const [isModifying, setIsModifying] = useState(false);
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        const getComments = async () =>
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
        if (resource.id) {
            getComments();
        }
    }, [resource.id, showLoadMore, fetchResourceComments]);

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNewComment = e => {
        if (e.key === 'Enter') {
            return !newComment || /^ *$/.test(newComment) ? null : handlePost();
        }
    };
    const handleReply = e => {
        if (e.key === 'Enter') return !reply || /^ *$/.test(reply) ? null : handlePost();
    };

    const handleEditComment = (e, id) => {
        if (e.key === 'Enter') {
            return !editComment || /^ *$/.test(editComment) ? null : handleEdit(id);
        }
    };

    const handlePost = async () => {
        const formData = {
            resource_id: resource.id,
            parent_id: selectedParentId,
            comment: selectedParentId ? reply.trim() : newComment.trim(),
            mentioned_user_id: mentionedUser.id,
        };
        const request = await axios.post(
            '/api/resource_comment',
            formData,
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
        } else {
            setNotification({
                open: true,
                message: 'Comment post error - There was an error while trying to post a comment',
                type: 'error',
            });
        }
        setSelectedParentId(null);
        selectedParentId ? setReply('') : setNewComment('');
    };

    const handleEdit = async id => {
        setIsModifying(true);
        try {
            await axios.put(
                '/api/resource_comment',
                { id, comment: editComment.trim() },
                await checkTokenExpire(),
            );
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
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
        setIsModifying(false);
    };

    const handleDelete = async id => {
        setIsModifying(true);
        try {
            await axios.delete('/api/resource_comment', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { id },
            });
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } catch (err) {
            setNotification({
                open: true,
                message:
                    'Comment delete error - There was an error while trying to delete the comment',
                type: 'error',
            });
        }
        setIsModifying(false);
    };

    const getCommentAvatar = (profile_url, commenter) =>
        profile_url ? (
            <Avatar
                className={styles.CommenterAvatar}
                src={`/${profile_url}`}
                size="default"
                sx={CommenterAvatar}
            />
        ) : (
            <Avatar className={styles.CommenterAvatar} size="default" sx={CommenterAvatar}>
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
                    onKeyDown={e => handleEditComment(e, id)}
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

    const getCommentActions = ({ comment_id, commenter, commenter_id, comment, parent_id }) => {
        const ReplyAction = () =>
            selectedCommentId !== comment_id ? (
                <span
                    key={comment_id}
                    className="commentAction"
                    onClick={() => {
                        setMentionedUser({ id: commenter_id, name: commenter });
                        setSelectedParentId(parent_id || comment_id);
                        setSelectedCommentId(null);
                        setIsEditingMode(false);
                    }}
                >
                    <EnterIcon sx={{ fontSize: 16 }} /> Reply
                </span>
            ) : null;

        const EditOrSave = () => {
            if (commenter_id !== current_user.data.id) return null;
            if (selectedCommentId === comment_id && isEditingMode) {
                return (
                    <span
                        key={comment_id}
                        onClick={() => handleEdit(comment_id)}
                        className={
                            !editComment || /^ *$/.test(editComment)
                                ? `${styles.DisabledAction} commentAction`
                                : 'commentAction'
                        }
                    >
                        <Save size={'16px'} /> Save
                    </span>
                );
            }

            return (
                <span
                    key={comment_id}
                    className="commentAction"
                    onClick={() => {
                        setSelectedCommentId(comment_id);
                        setSelectedParentId(null);
                        setEditComment(comment);
                        setIsEditingMode(true);
                    }}
                >
                    <EditIcon sx={{ fontSize: 16 }} /> Edit
                </span>
            );
        };
        const DeleteOrCancel = () => {
            const [anchorEl, setAnchorEl] = useState(null);

            const openDeletePopup = event => {
                setAnchorEl(event.currentTarget);
            };
            const closeDeletePopup = () => {
                setAnchorEl(null);
            };

            const handleDeleteConfirm = () => {
                setSelectedCommentId(comment_id);
                handleDelete(comment_id);
            };
            const open = Boolean(anchorEl);
            if (commenter_id !== current_user.data.id) return null;
            if (selectedCommentId === comment_id && isEditingMode) {
                return (
                    <span
                        className="commentAction"
                        onClick={() => {
                            setSelectedCommentId(null);
                            setEditComment('');
                            setIsEditingMode(false);
                        }}
                    >
                        <Cross size=".8rem" /> Cancel
                    </span>
                );
            }
            return (
                <>
                    <span className="commentAction" onClick={openDeletePopup} key={comment_id}>
                        <DeleteIcon sx={{ fontSize: 16 }} /> Delete
                    </span>
                    <Popper anchorEl={anchorEl} open={open} placement={'top'}>
                        <div className="DeletePopup">
                            <span>
                                <ErrorIcon /> Are you sure you want to delete this comment?
                            </span>
                            <div className="PopupButtons">
                                <ButtonBaseFrame
                                    title="No"
                                    width="30px"
                                    height={'30px'}
                                    baseColor="gray"
                                    onClick={closeDeletePopup}
                                />
                                <ButtonBaseFrame
                                    title="Yes"
                                    width="30px"
                                    height={'30px'}
                                    baseColor="red"
                                    onClick={handleDeleteConfirm}
                                />
                            </div>
                        </div>
                    </Popper>
                </>
            );
        };

        if (isModifying && selectedCommentId === comment_id) {
            return [<ReactLoading type="spinningBubbles" color="#000" height={60} width={60} />];
        }
        return [<ReplyAction />, <EditOrSave />, <DeleteOrCancel />];
    };

    const renderComment = ({
        id,
        profile_url,
        commenter,
        time_commented,
        comment,
        commenter_id,
        parent_id,
        mentioned_user,
    }) => {
        return (
            <div className={parent_id ? 'Comment ChildComment' : 'Comment'} key={id}>
                <div className="CommenterAvatar">{getCommentAvatar(profile_url, commenter)}</div>
                <div className="CommentDetails">
                    <div className="CommentAuthor">
                        {getCommentAuthor(commenter, time_commented)}
                    </div>
                    <div className="CommentContent">
                        {parent_id
                            ? getCommentContent(id, comment, mentioned_user)
                            : getCommentContent(id, comment)}
                    </div>
                    <div className="CommentActions">
                        {getCommentActions({
                            comment,
                            commenter,
                            commenter_id,
                            parent_id,
                            comment_id: id,
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const renderReplyInput = id =>
        selectedParentId === id && (
            <div className={styles.InputContainer}>
                <UserAvatar user={current_user.data} />
                <div className="ReplyInput">
                    {mentionedUser && (
                        <div className="MentionedUser">{`@${mentionedUser.name}`}</div>
                    )}
                    <input
                        autoFocus
                        autoComplete="off"
                        className={styles.Input}
                        type="text"
                        placeholder="Add a reply..."
                        value={reply}
                        onChange={e => setReply(e.target.value)}
                        onKeyDown={handleReply}
                    />
                </div>
            </div>
        );

    return (
        <>
            <div className={styles.InputContainer}>
                <UserAvatar user={current_user.data} />
                <input
                    className={styles.Input}
                    type="text"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    onKeyDown={handleNewComment}
                    onFocus={() => {
                        setSelectedCommentId(null);
                        setSelectedParentId(null);
                        setIsEditingMode(false);
                        setReply('');
                        setMentionedUser({ name: null, id: null });
                    }}
                />
            </div>
            <div
                className={
                    comments.data.length === 0 ? styles.EmptyContainer : styles.CommentsContainer
                }
            >
                {comments.is_fetching && (
                    <div className={styles.SpinContainer}>
                        <ReactLoading type="spinningBubbles" color="#000" height={60} width={60} />
                        <span>Please wait while fetching the comments...</span>
                    </div>
                )}
                {comments.data.length === 0 && (
                    <p className={styles.NoCommentsText}>Be the first person to comment</p>
                )}
                {comments.data.map(comment => (
                    <div className="CommentBox" key={comment.id}>
                        {renderComment(comment)}
                        {comment.children.map(child => renderComment(child))}
                        {renderReplyInput(comment.id)}
                    </div>
                ))}
                {comments.total_count > 10 && showLoadMore && (
                    <div className={styles.LoadMoreContainer}>
                        <ButtonBaseFrame
                            title="Load More"
                            onClick={async () => {
                                await dispatch(fetchComments(resource.id, null));
                                setShowLoadMore(false);
                            }}
                            width="6rem"
                            height="30px"
                        />
                    </div>
                )}
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default CommentList;
