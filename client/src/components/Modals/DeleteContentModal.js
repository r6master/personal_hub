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
      const type_id = data.type_name === 'Element.Guide' ? '651dfce3-7412-4982-b4de-0fcf27036609' : '9d3447fc-e4b5-4687-9f69-017cdee3a7b8';
      const error_message = data.type_name === 'Element.Guide'
        ? 'This scenario is being referenced by other resource(s) and therefore cannot be deleted'
        : 'This resource is being referenced by other scenario(s) and therefore cannot be deleted';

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
                await axios.delete('/api/files', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id, company_id, type_id } });
                this.setState({ isDeleting: false });
                onOk();
                fetchFileList(type_id);
                message.info('Resource has been deleted successfully');
              } catch (err) {
                this.setState({ isDeleting: false });
                onCancel();
                message.error(error_message);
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