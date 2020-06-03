import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchFileList } from '../../actions';
import { fetchToken } from '../../utils/token';
import styles from './Modals.module.css';

class DeleteContentModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { fetchFileList, file_data: { data }, visible, onOk, onCancel } = this.props;

    if (data) {
      const { id, company_id } = data;

      return (
        <Modal
          destroyOnClose
          title='Delete Resource'
          footer={null}
          closable={false}
          visible={visible}
          onOk={onOk}
          onCancel={onCancel}
        >
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this resource? This action is irreversible</p>
          <p>Title: {data.title}</p>
          <Button
            className={styles.ModalBtn}
            icon='delete'
            loading={this.state.isDeleting}
            type='danger'
            onClick={async () => {
              try {
                this.setState({ isDeleting: true });
                await axios.delete('/api/files', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id, company_id } });
                this.setState({ isDeleting: false });
                onOk();
                message.info('Resource has been deleted successfully');
              } catch (err) {
                this.setState({ isDeleting: false });
                onCancel();
                message.error('Resource could not be deleted');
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

function mapStateToProps({ file_data }) {
  return {
    file_data
  };
}

export default connect(mapStateToProps, { fetchFileList })(DeleteContentModal);