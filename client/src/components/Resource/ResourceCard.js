import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { FaRegComment } from 'react-icons/fa';
import { Button, Col, Card, Icon } from 'antd';
import { likeResource, unlikeResource, resetResourceLike } from '../../actions';
import styles from './Style/Resource.module.css';

const ResourceCard = ({ data, onRowClick, onDoubleClick, selectedRow }) => {
  const dispatch = useDispatch();
  const history = useHistory();
  const currentUserId = useSelector(state => state.current_user.data.id);

  const {
    id,
    title,
    description,
    thumbnail_url,
    type,
    url,
    like_count,
    download_count,
    comment_count,
    is_liked,
  } = data;

  const handleImageError = e => {
    // 원본 이미지가 없을시 디폴트 이미지 로고 출력
    e.target.onerror = null;
    e.target.src = '/icon/image.png';
    e.target.className = styles.IconImage;
  };

  // 이미지 type 에 맞게 src 출력
  const getImageSrc = () => {
    if (type === 'image') {
      return {
        src: `/${url}`,
        type: 'image',
      };
    }
    if (thumbnail_url) {
      return {
        src: `/${thumbnail_url}`,
        type: 'image',
      };
    }
    return {
      src: `/icon/${type}.png`,
      type: 'icon',
    };
  };
  return (
    <Col
      xs={24}
      sm={12}
      md={12}
      lg={8}
      xl={6}
      key={id}
      className={styles.Column}
    >
      <Card
        hoverable
        actions={[
          <div className={styles.ActionContainer}>
            <Button
              className={styles.ActionButton}
              icon='download'
              shape='circle'
            />
            <span>{download_count}</span>
          </div>,
          <div className={styles.ActionContainer}>
            {is_liked ? (
              <Button
                className={styles.ActionButton}
                shape='circle'
                onClick={() => {
                  dispatch(
                    unlikeResource({
                      resource_id: id,
                      user_id: currentUserId,
                    })
                  );
                  dispatch(resetResourceLike());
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
                shape='circle'
                onClick={() => {
                  dispatch(
                    likeResource({
                      resource_id: id,
                      user_id: currentUserId,
                    })
                  );
                  dispatch(resetResourceLike());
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
              shape='circle'
              onClick={() => history.push(`/resource/view/${id}`)}
            >
              <FaRegComment className={styles.ActionIcon} />
            </Button>
            <span>{comment_count}</span>
          </div>,
        ]}
        className={
          selectedRow === data.tableData?.id ? styles.SelectedCard : ''
        }
        onClick={e => onRowClick(e, data)}
        onDoubleClick={() => onDoubleClick(id)}
        cover={
          <img
            alt='thumbnail'
            onError={handleImageError}
            src={getImageSrc().src}
            className={
              getImageSrc().type === 'image' ? styles.Image : styles.IconImage
            }
          />
        }
      >
        <Card.Meta title={title} description={description || 'N/A'} />
      </Card>
    </Col>
  );
};

export default ResourceCard;
