import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Modal } from 'antd';
import DataTable from '../DataTable';
import { authorizeRequest } from '../../utils/token';

const columns = [
  {
    title: 'Title',
    field: 'title'
  },
  {
    title: 'Description',
    field: 'description'
  },
  {
    title: 'Type',
    field: 'type'
  }
];

class AttachGuideModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: [],
      isFetching: false
    };
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const request = await axios.get(`/api/attachable_guide?privacy_level=3&company_id=2&group_id=26`, authorizeRequest());
    this.setState({
      data: request.data,
      isFetching: false
    });
  }

  render() {
    return (
      <Modal
        centered
        destroyOnClose
        footer={null}
        onCancel={this.props.onCancel}
        visible={this.props.visible}
        width={'60%'}
      >
        <DataTable
          columns={columns}
          data={this.state.data}
          onRowClick={data => {
            this.props.onRowClick(data);
            this.props.onCancel();
          }}
        />
      </Modal>
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    guide
  };
};

export default connect(mapStateToProps)(AttachGuideModal);