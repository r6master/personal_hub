import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { Card, Col } from 'antd';
import { fetchRelatedArc } from '../../actions';
import styles from './Style/Resource.module.css';

const RelatedARC = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const relatedArc = useSelector(state => state.related_arc);
  const {
    data: { id },
  } = useSelector(state => state.resource);

  useEffect(() => {
    const fetchData = async () => await dispatch(fetchRelatedArc(id));
    fetchData();
  }, [dispatch, id]);

  return (
    <div className={styles.RelatedArcContainer}>
      {relatedArc.data.map(({ id, title, description, thumbnail_url }) => (
        <Col
          xs={24}
          sm={24}
          md={24}
          lg={12}
          xl={12}
          key={id}
          className={styles.Column}
        >
          <Card
            hoverable
            onDoubleClick={() => history.push(`/3da/view/${id}`)}
            cover={
              <img
                alt='thumbnail'
                src={thumbnail_url ? `/${thumbnail_url}` : '/icon/model.png'}
                className={thumbnail_url ? styles.Image : styles.IconImage}
              />
            }
          >
            <Card.Meta title={title} description={description || 'N/A'} />
          </Card>
        </Col>
      ))}
    </div>
  );
};

export default RelatedARC;
