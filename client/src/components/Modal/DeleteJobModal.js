import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchJobList } from '../../actions';
import styles from './Modal.module.css';

const TOKEN = localStorage.getItem('token');

class DeleteJobModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { fetchJobList, job_data: { data }, visible, onOk, onCancel } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          title='Delete Job'
          footer={null}
          closable={false}
          visible={visible}
          onOk={onOk}
          onCancel={onCancel}
        >
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this job? This action is irreversible</p>
          <p>Title: {data.title}</p>
          <Button
            className={styles.ModalBtn}
            icon='delete'
            loading={this.state.isDeleting}
            type='danger'
            onClick={async () => {
              try {
                this.setState({ isDeleting: true });
                await axios.delete('/api/job', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { data } });
                this.setState({ isDeleting: false });
                onOk();
                fetchJobList();
                message.info('Job has been deleted successfully');
              } catch (err) {
                this.setState({ isDeleting: false });
                onCancel();
                console.log(err.response)
                message.error('Unexpected error! Job could not be deleted');
              }
            }}
          >
            Delete
          </Button>
          <Button icon='close' onClick={onCancel}>Cancel</Button>
        </Modal >
      );
    }

    return null;
  }
}

function mapStateToProps({ job_data }) {
  return {
    job_data
  };
}

export default connect(mapStateToProps, { fetchJobList })(DeleteJobModal);