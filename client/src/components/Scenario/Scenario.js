import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Row, Col, Spin, Icon } from 'antd';
import { fetchFileList, fetchFileData, fetchFileTypeId } from '../../actions';
import FileData from '../FileData/FileData';
import styles from './Scenario.module.css';

const { Title } = Typography;

class Scenario extends Component {
  componentDidMount() {
    this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
    this.props.fetchFileTypeId('651dfce3-7412-4982-b4de-0fcf27036609');
  }

  renderLoader() {
    const { is_fetching } = this.props.file_list;

    // Show loading icon while file list is being fetched
    if (is_fetching) {
      return (
        <div className={styles.LoaderContainer}>
          <Spin indicator={<Icon type='loading' />} />
        </div>
      );
    }
    return null;
  }

  renderFileList() {
    const { data } = this.props.file_list;

    // If file list data is NOT empty, render files as icons
    if (data.length > 0) {
      return data.map(file => {
        return (
          <Col
            xl={3}
            lg={3}
            md={4}
            sm={6}
            xs={6}
            key={file.resource_id || file.id}
            className={styles.FileIconCol}
            onClick={() => this.props.fetchFileData(file)}
          >
            <Icon
              type='file'
              className={styles.FileIcon}
            />
            <Typography className={styles.FileText}>{file.resource_name || file.name}</Typography>
          </Col>
        );
      });
    }

    return null;
  }

  render() {
    return (
      <div>
        <Title level={3}>Scenario Management</Title>
        {/* Gutter is the space or gap between each columns inside a row */}
        <Row gutter={16}>
          {/* Out of 24(100%), decide how many columns(%) each component will use to display on each screen sizes. EX) FileList will use 75% (18/24) of the row to render itself on screen sizes that are xl and lg */}
          <Col xl={18} lg={18} md={16} sm={12} xs={24}>
            <div>
              {this.renderLoader()}
              {this.renderFileList()}
            </div>
          </Col>
          <Col xl={6} lg={6} md={8} sm={12} xs={24}>
            <FileData />
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = ({ file_list }) => {
  return {
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList, fetchFileData, fetchFileTypeId })(Scenario);