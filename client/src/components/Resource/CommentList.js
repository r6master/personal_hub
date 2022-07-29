import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    Avatar,
    Comment,
    Icon,
    Input,
    Spin,
    Popconfirm,
    notification,
    Typography,
    Button,
} from 'antd';
import { fetchResourceComments } from '../../actions';
import styles from './Style/Resource.module.css';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import { getLocalTime } from '../../utils/getLocalTime';

const CommentList = () => {
    const [newComment, setNewComment] = useState('');
    const [editComment, setEditComment] = useState('');
    const [reply, setReply] = useState('');
    const [mentionedUser, setMentionedUser] = useState({ name: null, id: null });
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [selectedParentId, setSelectedParentId] = useState(null);
    const [isPosting, setIsPosting] = useState(false);
    const [isEditingMode, setIsEditingMode] = useState(false);
    const [isModifying, setIsModifying] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [showLoadMore, setShowLoadMore] = useState(true);

    const dispatch = useDispatch();

    const current_user = useSelector(state => state.current_user);
    const resource = useSelector(state => state.resources.resource);
    const resource_comments = useSelector(state => state.resource_comments);

    const handlePost = async () => {
        selectedParentId ? setIsReplying(true) : setIsPosting(true);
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
            notification.error({
                message: 'Comment post error',
                description: 'There was an error while trying to post a comment',
            });
        }
        setSelectedParentId(null);
        selectedParentId ? setIsReplying(false) : setIsPosting(false);
        selectedParentId ? setReply('') : setNewComment('');
    };

    const handleEdit = async id => {
        setIsModifying(true);
        const request = await axios.put(
            '/api/resource_comment',
            { id, comment: editComment.trim() },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;

        if (is_success) {
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } else {
            notification.error({
                message: 'Comment update error',
                description: 'There was an error while trying to update the comment',
            });
        }
        setIsEditingMode(false);
        setIsModifying(false);
    };

    const handleDelete = async id => {
        setIsModifying(true);
        const request = await axios.delete('/api/resource_comment', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id },
        });
        const { is_success } = request.data;
        if (is_success) {
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
            setSelectedCommentId(null);
        } else {
            notification.error({
                message: 'Comment delete error',
                description: 'There was an error while trying to delete the comment',
            });
        }
        setIsModifying(false);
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
                    <Icon type="enter" className={styles.EnterIcon} /> Reply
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
                        <Icon type="save" /> Save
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
                    <Icon type="edit" /> Edit
                </span>
            );
        };
        const DeleteOrCancel = () => {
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
                        <Icon type="close" /> Cancel
                    </span>
                );
            }
            return (
                <Popconfirm
                    title="Are you sure you want to delete this comment?"
                    onConfirm={() => {
                        setSelectedCommentId(comment_id);
                        handleDelete(comment_id);
                    }}
                    okText="Yes"
                    okButtonProps={{ type: 'danger', ghost: true }}
                    cancelText="No"
                >
                    <Icon type="delete" /> Delete
                </Popconfirm>
            );
        };

        if (isModifying && selectedCommentId === comment_id) {
            return [<Icon type="loading" />];
        }
        return [<ReplyAction />, <EditOrSave />, <DeleteOrCancel />];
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

    const getCommentContent = (id, comment, mentioned_user) => {
        if (selectedCommentId === id && isEditingMode) {
            return (
                <Input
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
            <span className={styles.MentionedContainer}>
                <Typography className={styles.MentionedText}>@{mentioned_user}</Typography>
                <Typography>{comment}</Typography>
            </span>
        ) : (
            <span>{comment}</span>
        );
    };

    useEffect(() => {
        const getComments = async () =>
            await dispatch(fetchResourceComments(resource.id, showLoadMore ? 10 : null));
        if (resource.id) {
            getComments();
        }
    }, [resource.id, showLoadMore, dispatch]);

    return (
        <React.Fragment>
            <div className={styles.InputContainer}>
                {current_user.data.profile_url ? (
                    <Avatar
                        className={styles.InputAvatar}
                        src={`/${current_user.data.profile_url}`}
                        size={36}
                    />
                ) : (
                    <Avatar className={styles.InputAvatar} size={36}>
                        {current_user.data.first_name[0].toUpperCase()}
                        {current_user.data.last_name[0].toUpperCase()}
                    </Avatar>
                )}
                <Input
                    autoComplete="off"
                    className={styles.Input}
                    type="text"
                    placeholder="Add a comment..."
                    // prefix={isPosting ? <Icon type="loading" /> : null}
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    onPressEnter={!newComment || /^ *$/.test(newComment) ? null : handlePost}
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
                    resource_comments.data.length === 0
                        ? styles.EmptyContainer
                        : styles.CommentsContainer
                }
            >
                {resource_comments.is_fetching && (
                    <div className={styles.SpinContainer}>
                        <Spin
                            delay={1000}
                            indicator={<Icon type="loading" />}
                            size="large"
                            tip="Please wait while fetching the comments..."
                        />
                    </div>
                )}
                {resource_comments.data.length === 0 && (
                    <p className={styles.NoCommentsText}>Be the first person to comment</p>
                )}
                {resource_comments.data.map(
                    ({
                        id,
                        comment,
                        commenter,
                        commenter_id,
                        profile_url,
                        time_commented,
                        children,
                    }) => (
                        <Comment
                            key={id}
                            actions={getCommentActions({
                                comment,
                                commenter,
                                commenter_id,
                                parent_id: null,
                                comment_id: id,
                            })}
                            author={commenter || 'Anonymous'}
                            className={styles.CommentContainer}
                            content={getCommentContent(id, comment)}
                            datetime={getLocalTime(time_commented).fullDate}
                            avatar={getCommentAvatar(profile_url, commenter)}
                        >
                            {children.map(
                                ({
                                    id,
                                    comment,
                                    commenter,
                                    commenter_id,
                                    profile_url,
                                    time_commented,
                                    parent_id,
                                    mentioned_user,
                                }) => (
                                    <Comment
                                        key={id}
                                        actions={getCommentActions({
                                            comment,
                                            commenter,
                                            commenter_id,
                                            parent_id,
                                            comment_id: id,
                                        })}
                                        author={commenter || 'Anonymous'}
                                        content={getCommentContent(id, comment, mentioned_user)}
                                        datetime={getLocalTime(time_commented).fullDate}
                                        avatar={getCommentAvatar(profile_url, commenter)}
                                    />
                                ),
                            )}
                            {selectedParentId === id && (
                                <div className={styles.InputContainer}>
                                    {current_user.data.profile_url ? (
                                        <Avatar
                                            className={styles.InputAvatar}
                                            src={`/${current_user.data.profile_url}`}
                                            size={24}
                                        />
                                    ) : (
                                        <Avatar className={styles.InputAvatar} size={24}>
                                            {current_user.data.first_name[0].toUpperCase()}
                                            {current_user.data.last_name[0].toUpperCase()}
                                        </Avatar>
                                    )}
                                    <Input
                                        autoFocus
                                        addonBefore={mentionedUser && `@${mentionedUser.name}`}
                                        autoComplete="off"
                                        className={styles.Input}
                                        type="text"
                                        placeholder="Add a reply..."
                                        // prefix={isReplying ? <Icon type="loading" /> : null}
                                        value={reply}
                                        onChange={e => setReply(e.target.value)}
                                        onPressEnter={
                                            !reply || /^ *$/.test(reply) ? null : handlePost
                                        }
                                    />
                                </div>
                            )}
                        </Comment>
                    ),
                )}
                {resource_comments.total_count > 10 && showLoadMore && (
                    <div className={styles.LoadMoreContainer}>
                        <Button
                            onClick={async () => {
                                await dispatch(fetchResourceComments(resource.id, null));
                                setShowLoadMore(false);
                            }}
                            type="primary"
                        >
                            Load More
                        </Button>
                    </div>
                )}
            </div>
        </React.Fragment>
    );
};

export default CommentList;
