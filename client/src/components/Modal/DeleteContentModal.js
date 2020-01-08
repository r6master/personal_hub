import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchFileList } from '../../actions';

const SCENARIO_TYPE_ID = '651dfce3-7412-4982-b4de-0fcf27036609';
const TOKEN = localStorage.getItem('token');

class DeleteContentModal extends Component {
  render() {
    const { fetchFileList, file_data: { data }, visible, onOk, onCancel } = this.props;

    return (
      <Modal
        destroyOnClose
        title='Delete Scenario'
        footer={null}
        closable={false}
        visible={visible}
        onOk={onOk}
        onCancel={onCancel}
      >
        <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this scenario? This action is irreversible</p>
        <p>Name: {data.scenario_name}</p>
        <Button
          type='danger'
          style={{ marginRight: '0.5rem' }}
          onClick={async () => {
            try {
              await axios.delete('/api/files', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { id: data.scenario_id, type_id: SCENARIO_TYPE_ID } });
              onOk();
              fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
              message.success('Scenario has been deleted successfully');
            } catch (err) {
              onCancel();
              message.error('Something went wrong! Scenario could not be deleted');
            }
          }}
        >
          Delete
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </Modal >
    );
  }
}

function mapStateToProps({ file_data }) {
  return {
    file_data
  };
}

export default connect(mapStateToProps, { fetchFileList })(DeleteContentModal);