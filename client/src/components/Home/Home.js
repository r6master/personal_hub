import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography } from 'antd';
import { fetchFileList } from '../../actions';
import FileList from '../FileList/FileList';

const { Title } = Typography;

class Home extends Component {
  render() {
    return (
      <div>
        <Title level={3}>Contents Management</Title>
        <FileList />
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