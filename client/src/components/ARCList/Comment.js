import { Avatar } from '@mui/material';
import axios from 'axios';
import React from 'react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchComments } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import Save from '../Common/Icon/Save';
import EditIcon from '@mui/icons-material/Edit';
import Cross from '../Common/Icon/Cross';
import DeleteIcon from '@mui/icons-material/Delete';
import EnterIcon from '@mui/icons-material/SubdirectoryArrowRight';
import styles from './ARCList.module.css';
import { checkTokenExpire } from '../../utils/auth';

const Comment = props => {
    const {
        comment: {
            comment,
            commenter,
            commenter_id,
            parent_id,
            time_commented,
            id: commentId,
            showLoadMore,
            profile_url,
        },
        handleReplyAction,
    } = props;
    const guide = useSelector(state => state.guide);

    const dispatch = useDispatch();
    const [editComment, setEditComment] = useState('');
    const [isModifying, setIsModifying] = useState(false);
    const [selectedCommentId, setSelectedCommentId] = useState(null);
    const [isEditingMode, setIsEditingMode] = useState(false);

    const handleEdit = async id => {
        setIsModifying(true);
        try {
            await axios.put(
                '/api/guide_comment',
                { id, comment: editComment.trim() },
                await checkTokenExpire(),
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

    // const getCommentActions = ({ comment_id, commenter, commenter_id, comment, parent_id }) => {
    //     const ReplyAction = () =>
    //         selectedCommentId !== comment_id ? (
    //             <span
    //                 onClick={() => {
    //                     handleReplyAction({ comment_id, commenter, commenter_id, parent_id });
    //                 }}
    //             >
    //                 <EnterIcon /> Reply
    //             </span>
    //         ) : null;
    //     const EditOrSave = () => {
    //         if (commenter_id !== current_user.data.id) return null;
    //         if (selectedCommentId === comment_id && isEditingMode) {
    //             return (
    //                 <span
    //                     onClick={() => handleEdit(comment_id)}
    //                     className={
    //                         !editComment || /^ *$/.test(editComment) ? styles.DisabledAction : ''
    //                     }
    //                 >
    //                     <Save />
    //                 </span>
    //             );
    //         }
    //         return (
    //             <span
    //                 onClick={() => {
    //                     setSelectedCommentId(comment_id);
    //                     setSelectedParentId(null);
    //                     setEditComment(comment);
    //                     setIsEditingMode(true);
    //                 }}
    //             >
    //                 <EditIcon /> Edit
    //             </span>
    //         );
    //     };
    //     const DeleteOrCancel = () => {
    //         if (commenter_id !== current_user.data.id) return null;
    //         if (selectedCommentId === comment_id && isEditingMode) {
    //             return (
    //                 <span
    //                     onClick={() => {
    //                         setSelectedCommentId(null);
    //                         setEditComment('');
    //                         setIsEditingMode(false);
    //                     }}
    //                 >
    //                     <Cross /> Cancel
    //                 </span>
    //             );
    //         }
    //         return (
    //             <Popconfirm
    //                 title="Are you sure you want to delete this comment?"
    //                 onConfirm={() => {
    //                     setSelectedCommentId(comment_id);
    //                     handleDelete(comment_id);
    //                 }}
    //                 okText="Yes"
    //                 okButtonProps={{ type: 'danger', ghost: true }}
    //                 cancelText="No"
    //             >
    //                 <DeleteIcon /> Delete
    //             </Popconfirm>
    //         );
    //     };

    //     if (isModifying && selectedCommentId === comment_id) {
    //         return [<Icon type="loading" />];
    //     }
    //     return [<ReplyAction />, <EditOrSave />, <DeleteOrCancel />];
    // };

    return (
        <div className="CommentBox">
            <div className="CommenterAvatar">{getCommentAvatar(profile_url, commenter)}</div>
            <div>
                <div className="CommentAuthor">{getCommentAuthor(commenter, time_commented)}</div>
                <div className="CommentContent">{getCommentContent(commentId, comment)}</div>
                <div className="CommentActions"></div>
            </div>
        </div>
    );
};

export default Comment;
