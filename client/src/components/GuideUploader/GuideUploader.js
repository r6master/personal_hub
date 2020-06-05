import React, { Component } from 'react';
import { Button, Modal } from 'antd';
import styles from './GuideUploader.module.css';
import JobTable from '../JobTable';

class GuideUploader extends Component {
  constructor(props) {
    super(props);
    this.state = {
      guideListModalVisible: false
    };
  }

  onGuideListModalOpen() {
    this.setState({ guideListModalVisible: true });
  }

  onGuideListModalCancel() {
    this.setState({ guideListModalVisible: false });
  }

  render() {
    return (
      <>
        <Button
          className={styles.UploadBtn}
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          icon='cloud-server'
          onClick={() => this.onGuideListModalOpen()}
        >
          Upload Guide
        </Button>
        <Modal
          centered
          footer={null}
          onCancel={() => this.onGuideListModalCancel()}
          visible={this.state.guideListModalVisible}
          width={'60%'}
        >
          <JobTable
            onRowClick={data => {
              this.props.onGuideUploadChange(data);
              this.onGuideListModalCancel();
            }}
          />
        </Modal>
      </>
    );
  }
}

export default GuideUploader;