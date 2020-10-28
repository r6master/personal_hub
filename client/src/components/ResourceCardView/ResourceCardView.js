import React, { Component } from 'react';
import { Card, Col, Empty, Row } from 'antd';
import { connect } from 'react-redux';
import { fetchResourceData } from '../../actions';
import styles from './ResourceCardView.module.css';

class ResourceCardView extends Component {
  constructor(props) {
    super(props);
    this.handleImageError = this.handleImageError.bind(this);
  }

  handleImageError(e) {
    e.target.onerror = null;
    e.target.src = '/icon/image.png';
  }

  renderCard() {
    return this.props.resources.data.map(
      ({ id, title, thumbnail_url, type, url }) => {
        const getImageSrc = () => {
          if (type === 'image') {
            return `/${url}`;
          }
          if (thumbnail_url) {
            return `/${thumbnail_url}`;
          }
          return `/icon/${type}.png`;
        };

        return (
          <Col span={6} key={id} className={styles.Column}>
            <Card
              hoverable
              onClick={() => this.props.fetchResourceData(id)}
              cover={
                <div className={styles.ImageContainer}>
                  <img
                    alt='thumbnail'
                    onError={this.handleImageError}
                    src={getImageSrc()}
                    className={styles.Image}
                  />
                </div>
              }
            >
              <Card.Meta title={title} description={type} />
            </Card>
          </Col>
        );
      }
    );
  }

  render() {
    if (this.props.resources.data.length === 0) {
      return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }

    return (
      <div className={styles.Container}>
        <Row gutter={16}>{this.renderCard()}</Row>
      </div>
    );
  }
}

function mapStateToProps({ resources }) {
  return {
    resources,
  };
}

export default connect(mapStateToProps, { fetchResourceData })(
  ResourceCardView
);
