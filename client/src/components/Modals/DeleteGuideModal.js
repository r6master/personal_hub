import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, message } from 'antd';
import { fetchGuideList } from '../../actions';
import { fetchToken } from '../../utils/token';

class DeleteGuideModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    const { fetchGuideList, guide: { data }, onOk, onCancel } = this.props;
    try {
      this.setState({ isDeleting: true });
      await axios.delete('/api/guide', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { data } });
      this.setState({ isDeleting: false });
      onOk();
      fetchGuideList(0);
      message.info('Guide has been deleted successfully');
    } catch (err) {
      this.setState({ isDeleting: false });
      onCancel();
      message.error('Unexpected error! Guide could not be deleted');
    }
  }

  render() {
    const { guide: { data }, visible, onCancel } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          closable={false}
          title='Delete Guide'
          okButtonProps={{ icon: 'delete', type: 'danger', loading: this.state.isDeleting }}
          okText='Yes'
          cancelText='No'
          cancelButtonProps={{ icon: 'close' }}
          visible={visible}
          onOk={this.handleModalOk}
          onCancel={onCancel}
        >
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this guide? This action is irreversible</p>
          <p>Title: {data.title}</p>
        </Modal>
      );
    }

    return null;
  }
}

function mapStateToProps({ guide }) {
  return {
    guide
  };
}

export default connect(mapStateToProps, { fetchGuideList })(DeleteGuideModal);