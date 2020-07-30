import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Modal, message } from 'antd';
import { fetchToken } from '../../utils/token';
import { fetchResourceList } from '../../actions';
import Preview from '../Preview';

class DeleteContentModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    const { resource: { data }, onOk, onCancel } = this.props;
    try {
      this.setState({ isDeleting: true });
      await axios.delete('/api/resource', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: data.id, url: data.url } });
      this.setState({ isDeleting: false });
      onOk();
      this.props.fetchResourceList(data.type);
      message.info('Resource has been deleted successfully');
    } catch (err) {
      this.setState({ isDeleting: false });
      onCancel();
      message.error('Resource could not be deleted');
    }
  }

  render() {
    const { resource: { data }, visible, onCancel } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          title='Delete Resource'
          closable={false}
          visible={visible}
          okText='Yes'
          okButtonProps={{ icon: 'delete', loading: this.state.isDeleting, type: 'danger' }}
          cancelButtonProps={{ icon: 'close' }}
          onOk={this.handleModalOk}
          onCancel={onCancel}
        >
          {data.type !== 'pdf' && (
            <Preview
              type={data.type}
              url={data.url}
              width='20em'
            />
          )}
          <p>The following resource will be deleted:</p>
          <h1>{data.title}</h1>
          <p>Are you sure you want to delete this resource?</p>
        </Modal>
      );
    }

    return null;
  }
}

function mapStateToProps({ resource }) {
  return {
    resource
  };
}

export default connect(mapStateToProps, { fetchResourceList })(DeleteContentModal);