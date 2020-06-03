import React, { Component } from 'react';
import { connect } from 'react-redux';
import { FiPackage } from 'react-icons/fi';
import { Avatar, Button, List, Modal, Upload } from 'antd';
import { getBase64Async } from '../../utils/getBase64Async';
import { changeJobAttach, fetchResourceList } from '../../actions';
import AttachModal from '../Modals/AttachModal';
import styles from './FileUploader.module.css';

class FileUploader extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      resourceListModalVisible: false
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  componentDidUpdate(_prevProps, prevState) {
    if (!prevState.resourceListModalVisible && this.state.resourceListModalVisible) {
      this.props.fetchResourceList();
    }
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onResourceListModalOpen() {
    this.setState({ resourceListModalVisible: true });
  }

  onResourceListModalCancel() {
    this.setState({ resourceListModalVisible: false });
  }

  render() {
    return (
      <>
        <div>
          <Upload
            multiple
            action='/api/job'
            beforeUpload={() => false}
            className={this.props.className}
            fileList={this.props.fileList && this.props.fileList.map((file, index) => ({
              ...file,
              uid: index
            }))}
            listType='picture'
            onChange={this.props.onLocalAttachChange}
            onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
            onRemove={this.props.onRemove}
            previewFile={file => this.onFilePreview(file)}
          >
            <Button
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              icon='laptop'
            >
              Local
            </Button>
          </Upload>
          <Button
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            icon='cloud-server'
            onClick={() => this.onResourceListModalOpen()}
          >
            Server
          </Button>
        </div>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <Modal
          footer={null}
          onCancel={() => this.onResourceListModalCancel()}
          visible={this.state.resourceListModalVisible}
        >
          <List
            dataSource={this.props.resources.data}
            itemLayout='horizontal'
            header='List of Resources'
            renderItem={file => (
              <List.Item
                className={styles.ListItem}
                onClick={() => {
                  this.props.onServerAttachChange(file);
                  this.onResourceListModalCancel();
                }}
              >
                <List.Item.Meta
                  avatar={file.url.includes('model/')
                    ? (
                      <Avatar className={styles.Avatar}>
                        <FiPackage />
                      </Avatar>
                    )
                    : <Avatar src={`/${file.url}`} />}
                  title={file.title}
                  description={file.description}
                />
              </List.Item>
            )}
          />
        </Modal>
      </>
    );
  }
}

function mapStateToProps({ resources }) {
  return {
    resources
  };
};

export default connect(mapStateToProps, { changeJobAttach, fetchResourceList })(FileUploader);