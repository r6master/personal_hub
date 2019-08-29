import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Row, Col } from 'antd';
import { fetchFileList, fetchFileTypeId } from '../../actions';
import ResourceFileList from '../ResourceFileList/ResourceFileList';
import FileData from '../FileData/FileData';

const { Title } = Typography;

class Resource extends Component {
  componentDidMount() {
    this.props.fetchFileList('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
    this.props.fetchFileTypeId('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
  }

  componentDidUpdate(prevProps) {
    if (this.props.file_list.type_id !== prevProps.file_list.type_id) {
      this.props.fetchFileList(this.props.file_list.type_id);
      this.props.fetchFileTypeId(this.props.file_list.type_id);
    }
  }

  render() {
    return (
      <div>
        <Title level={3}>Resource Management</Title>
        {/* Gutter is the space or gap between each columns inside a row */}
        <Row gutter={16}>
          {/* Out of 24(100%), decide how many columns(%) each component will use to display on each screen sizes. EX) FileList will use 75% (18/24) of the row to render itself on screen sizes that are xl and lg */}
          <Col xl={18} lg={18} md={16} sm={12} xs={24}>
            <ResourceFileList />
          </Col>
          <Col xl={6} lg={6} md={8} sm={12} xs={24}>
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

export default connect(mapStateToProps, { fetchFileList, fetchFileTypeId })(Resource);