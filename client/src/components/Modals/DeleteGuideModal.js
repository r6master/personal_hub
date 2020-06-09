import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchGuideList } from '../../actions';
import { fetchToken } from '../../utils/token';
import styles from './Modals.module.css';

class DeleteGuideModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { fetchGuideList, guide: { data }, visible, onOk, onCancel } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          title='Delete Guide'
          footer={null}
          closable={false}
          visible={visible}
          onOk={onOk}
          onCancel={onCancel}
        >
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this guide? This action is irreversible</p>
          <p>Title: {data.title}</p>
          <Button
            className={styles.ModalBtn}
            icon='delete'
            loading={this.state.isDeleting}
            type='danger'
            onClick={async () => {
              try {
                this.setState({ isDeleting: true });
                await axios.delete('/api/guide', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { data } });
                this.setState({ isDeleting: false });
                onOk();
                fetchGuideList();
                message.info('Guide has been deleted successfully');
              } catch (err) {
                this.setState({ isDeleting: false });
                onCancel();
                message.error('Unexpected error! Guide could not be deleted');
              }
            }}
          >
            Delete
          </Button>
          <Button icon='close' onClick={onCancel}>Cancel</Button>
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