import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { FaRegComment } from 'react-icons/fa';
import { Button, Col, Card, Icon } from 'antd';
import { likeArc, unlikeArc, resetGuideLike } from '../../actions';
import styles from './ARCList.module.css';

const ARCCard = ({ data, onRowClick, onDoubleClick, selectedRow }) => {
    const dispatch = useDispatch();
    const currentUserId = useSelector(state => state.current_user.data.id);
    const {
        id,
        title,
        description,
        like_count,
        download_count,
        comment_count,
        thumbnail_url,
        is_liked,
    } = data;
    const history = useHistory();
    const handleCommentClick = () => history.push(`/3da/view/${id}?show_comments=true`);
    return (
        <Col xs={24} sm={12} md={12} lg={8} xl={6} key={id} className={styles.Column}>
            <Card
                hoverable
                actions={[
                    <div className={styles.ActionContainer}>
                        <Button className={styles.ActionButton} icon="download" shape="circle" />
                        <span>{download_count}</span>
                    </div>,
                    <div className={styles.ActionContainer}>
                        {is_liked ? (
                            <Button
                                className={styles.ActionButton}
                                shape="circle"
                                onClick={async () => {
                                    await dispatch(
                                        unlikeArc({
                                            guide_id: id,
                                            user_id: currentUserId,
                                        }),
                                    );
                                    await dispatch(resetGuideLike());
                                }}
                            >
                                <Icon
                                    className={styles.LikeIcon}
                                    type={data.is_liking ? 'loading' : 'like'}
                                    theme={data.is_liking ? 'outlined' : 'filled'}
                                />
                            </Button>
                        ) : (
                            <Button
                                className={styles.ActionButton}
                                shape="circle"
                                onClick={() => {
                                    dispatch(
                                        likeArc({
                                            guide_id: id,
                                            user_id: currentUserId,
                                        }),
                                    );
                                    dispatch(resetGuideLike());
                                }}
                            >
                                <Icon type={data.is_liking ? 'loading' : 'like'} />
                            </Button>
                        )}
                        <span>{like_count}</span>
                    </div>,
                    <div className={styles.ActionContainer}>
                        <Button
                            className={styles.ActionButton}
                            shape="circle"
                            onClick={handleCommentClick}
                        >
                            <FaRegComment className={styles.ActionIcon} />
                        </Button>
                        <span>{comment_count}</span>
                    </div>,
                ]}
                className={selectedRow === data.tableData?.id ? styles.SelectedCard : ''}
                onClick={e => onRowClick(e, data.id)}
                onDoubleClick={() => onDoubleClick(data.id)}
                cover={
                    <img
                        alt="thumbnail"
                        src={thumbnail_url ? `/${thumbnail_url}` : '/icon/model.png'}
                        className={thumbnail_url ? styles.Image : styles.IconImage}
                    />
                }
            >
                <Card.Meta title={title} description={description || 'N/A'} />
            </Card>
        </Col>
    );
};

export default ARCCard;
