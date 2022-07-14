import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../Common/ETC/UserAvatar';
import Comment from './Comment';
import ReactLoading from 'react-loading';
import styles from './ARCList.module.css';
import { useEffect } from 'react';
import { fetchComments } from '../../actions';
import { useState } from 'react';
import EditIcon from '@mui/icons-material/Edit';
import Save from '../Common/Icon/Save';
import Cross from '../Common/Icon/Cross';
import DeleteIcon from '@mui/icons-material/Delete';
import EnterIcon from '@mui/icons-material/SubdirectoryArrowRight';
import ErrorIcon from '@mui/icons-material/Error';
import { getLocalTime } from '../../utils/getLocalTime';
import { Avatar } from '@mui/material';
import axios from 'axios';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { Popper } from '@mui/material';
import BaseFrame from '../Common/Button/BaseFrame';
import { CommenterAvatar } from './Styles/ARCStyle';

const CommentList_WIP = props => {
    const dispatch = useDispatch();
    const current_user = useSelector(state => state.current_user);
    const comments = useSelector(state => state.comments);
    const guide = useSelector(state => state.guide);

    const [newComment, setNewComment] = useState('');
    const [editComment, setEditComment] = useState('');
    const [reply, setReply] = useState('');
    const [showLoadMore, setShowLoadMore] = useState(true);
    const [mentionedUser, setMentionedUser] = useState({ name: null, id: null });
    const [selectedParentId, setSelectedParentId] = useState(null);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEditingMode, setIsEditingMode] = useState(false);
    const [isPosting, setIsPosting] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [isModifying, setIsModifying] = useState(false);
    const [showDeletePopup, setShowDeletePopup] = useState(false);

    useEffect(() => {
        const getComments = async () =>
            await dispatch(fetchComments(guide.data.id, showLoadMore ? 10 : null));
        getComments();
    }, [guide.data.id, showLoadMore, fetchComments]);

    const handleEditComment = (e, id) => {
        if (e.key === 'Enter') {
            return !editComment || /^ *$/.test(editComment) ? null : handleEdit(id);
        }
    };
    const handleNewComment = e => {
        if (e.key === 'Enter') {
            console.log('dd');
            return !newComment || /^ *$/.test(newComment) ? null : handlePost();
        }
    };

    const handlePost = async () => {
        selectedParentId ? setIsReplying(true) : setIsPosting(true);
        const formData = {
            guide_id: guide.data.id,
            parent_id: selectedParentId,
            comment: selectedParentId ? reply.trim() : newComment.trim(),
            mentioned_user_id: mentionedUser.id,
        };
        const request = await axios.post('/api/guide_comment', formData, authorizeRequest());
        const { is_success } = request.data;
        if (is_success) {
            await dispatch(fetchComments(guide.data.id, showLoadMore ? 10 : null));
        } else {
            // notification.error({
            //     message: 'Comment post error',
            //     description: 'There was an error while trying to post a comment',
            // });
        }
        setSelectedParentId(null);
        selectedParentId ? setIsReplying(false) : setIsPosting(false);
        selectedParentId ? setReply('') : setNewComment('');
    };

    const handleEdit = async id => {
        setIsModifying(true);
        try {
            await axios.put(
                '/api/guide_comment',
                { id, comment: editComment.trim() },
                authorizeRequest(),
            );
            await dispatch(fetchComments(guide.data.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } catch (err) {
            // notification.error({
            //     message: 'Comment update error',
            //     description: 'There was an error while trying to update the comment',
            // });
        }
        setIsEditingMode(false);
        setIsModifying(false);
    };

    const handleDelete = async id => {
        setIsModifying(true);
        try {
            await axios.delete('/api/guide_comment', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { id },
            });
            await dispatch(fetchComments(guide.data.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } catch (err) {
            // notification.error({
            //     message: 'Comment delete error',
            //     description: 'There was an error while trying to delete the comment',
            // });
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
                        onClick={() => handleEdit(comment_id)}
                        className={
                            !editComment || /^ *$/.test(editComment) ? styles.DisabledAction : ''
                        }
                    >
                        <Save size={'16px'} />
                    </span>
                );
            }

            return (
                <span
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
                        onClick={() => {
                            setSelectedCommentId(null);
                            setEditComment('');
                            setIsEditingMode(false);
                        }}
                    >
                        <Cross size="1rem" /> Cancel
                    </span>
                );
            }
            return (
                <>
                    <span id={comment_id} onClick={openDeletePopup}>
                        <DeleteIcon sx={{ fontSize: 16 }} /> Delete
                    </span>
                    <Popper anchorEl={anchorEl} open={open} placement={'top'}>
                        <div className="DeletePopup">
                            <span>
                                <ErrorIcon /> Are you sure you want to delete this comment?
                            </span>
                            <div className="PopupButtons">
                                <BaseFrame
                                    title="No"
                                    width="30px"
                                    height={'30px'}
                                    baseColor="gray"
                                    onClick={closeDeletePopup}
                                />
                                <BaseFrame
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

        // if (isModifying && selectedCommentId === comment_id) {
        //     return [<Icon type="loading" />];
        // }
        return [<ReplyAction />, <EditOrSave />, <DeleteOrCancel />];
    };

    const renderComment = ({
        profile_url,
        commenter,
        time_commented,
        id,
        comment,
        commenter_id,
    }) => {
        return (
            <div className="CommentBox">
                <div className="CommenterAvatar">{getCommentAvatar(profile_url, commenter)}</div>
                <div>
                    <div className="CommentAuthor">
                        {getCommentAuthor(commenter, time_commented)}
                    </div>
                    <div className="CommentContent">{getCommentContent(id, comment)}</div>
                    <div className="CommentActions">
                        {getCommentActions({
                            comment,
                            commenter,
                            commenter_id,
                            parent_id: null,
                            comment_id: id,
                        })}
                    </div>
                </div>
            </div>
        );
    };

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
                {comments.data.map(
                    // ({
                    //     id,
                    //     comment,
                    //     commenter,
                    //     commenter_id,
                    //     profile_url,
                    //     time_commented,
                    //     children,
                    // }) => (
                    comment => (
                        // <Comment comment={comment} handleReplyAction={handleReplyAction} />
                        <>{renderComment(comment)}</>
                    ),
                )}
            </div>
        </>
    );
};

export default CommentList_WIP;
