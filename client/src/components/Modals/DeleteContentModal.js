import axios from 'axios';
import React, { Component } from 'react';
import PDFViewer from 'pdf-viewer-reactjs';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchToken } from '../../utils/token';
import { fetchResourceList } from '../../actions';
import styles from './Modals.module.css';

class DeleteContentModal extends Component {
  state = {
    isDeleting: false
  };

  renderResourcePreview(type, url) {
    if (type.includes('image')) {
      return (
        <img
          alt='resource'
          src={`/${url}`}
          width={200}
        />
      );
    }

    if (type.includes('video')) {
      return (
        <video
          controls
          autoPlay={false}
          width={200}
        >
          <source src={`/${url}`} type='video/mp4' />
        </video>
      );
    }

    if (type.includes('pdf')) {
      return <PDFViewer document={{ url: `/${url}` }} />;
    }
  }

  render() {
    const { resource_data: { data }, visible, onOk, onCancel } = this.props;

    if (data) {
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
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this resource?</p>
          {data.type && this.renderResourcePreview(data.type, data.url)}
          <p>Title: {data.title}</p>
          <p>Description: {data.description || 'N/A'}</p>
          <p>Type: {data.type}</p>
          <p>Privacy Level: {data.privacy_level}</p>
          <p>Creator: {data.first_name}</p>
          <Button
            className={styles.ModalBtn}
            icon='delete'
            loading={this.state.isDeleting}
            type='danger'
            onClick={async () => {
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

function mapStateToProps({ resource_data }) {
  return {
    resource_data
  };
}

export default connect(mapStateToProps, { fetchResourceList })(DeleteContentModal);