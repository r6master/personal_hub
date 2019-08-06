import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Row, Col } from 'antd';
import { fetchFileList } from '../../actions';
import FileList from '../FileList/FileList';
import FileData from '../FileData/FileData';

const { Title } = Typography;

class Home extends Component {
  render() {
    return (
      <div>
        <Title level={3}>Contents Management</Title>
        <Row gutter={16}>
          <Col xl={18} lg={18} md={16} sm={12} xs={24}>
            <FileList />
          </Col>
          <Col xl={6} lg={6} md={8} sm={12} xs={12}>
            <FileData />
          </Col>
        </Row>
      </div>
    );
  }
}

const mapStateToProps = ({ current_user, file_list }) => {
  return {
    current_user,
    file_list
  };
};

export default connect(mapStateToProps, { fetchFileList })(Home);