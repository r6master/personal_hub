import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Icon, Modal, Upload, Select, notification } from 'antd';
import AttachModal from '../Modals/AttachModal';
import AttachGuideModal from '../Modals/AttachGuideModal';
import Attach from '../Attach';
import AttachableResourceTable from '../AttachableResourceTable';
import styles from './FileUploader.module.css';

const { Option } = Select;

class FileUploader extends Component {
  constructor(props) {
    super(props);
    this.state = {
      guideListModalVisible: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null,
      resourceListModalVisible: false,
      selectedResources: [],
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onGuideListModalOpen = this.onGuideListModalOpen.bind(this);
    this.onGuideListModalCancel = this.onGuideListModalCancel.bind(this);
    this.onResourceListModalOpen = this.onResourceListModalOpen.bind(this);
    this.onResourceListModalCancel = this.onResourceListModalCancel.bind(this);
    this.handlePreview = this.handlePreview.bind(this);
    this.handleSelect = this.handleSelect.bind(this);
    this.handleGuideAttach = this.handleGuideAttach.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
    this.renderAttach = this.renderAttach.bind(this);
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onGuideListModalOpen() {
    this.setState({ guideListModalVisible: true });
  }

  onGuideListModalCancel() {
    this.setState({ guideListModalVisible: false });
  }

  onResourceListModalOpen() {
    this.setState({ resourceListModalVisible: true });
  }

  onResourceListModalCancel() {
    this.setState({ resourceListModalVisible: false, selectedResources: [] });
    // this.setState({ resourceListModalVisible: false });
  }

  handlePreview({ originFileObj, type }) {
    this.setState({
      previewModalVisible: true,
      previewType: type,
      previewUrl: originFileObj.thumbUrl,
    });
  }

  handleSelect(rows) {
    // let data = [...rows];
    // console.log(data);
    // console.log(rows);
    this.setState({ selectedResources: rows });
    // if (this.state.selectedResources.find(({ id }) => id === data.id))
    //   return notification.warning({ message: 'Resource is already selected' });
    // else
    //   this.setState({
    //     selectedResources: [...this.state.selectedResources, data],
    //   });
  }

  handleGuideAttach(data) {
    this.props.onGuideAttach(data);
  }

  handleModalOk() {
    this.props.onServerAttach(this.state.selectedResources);
    this.onResourceListModalCancel();
    this.setState({ selectedResources: [] });
  }

  renderAttach() {
    return (
      <div className={styles.AttachContainer}>
        {this.state.selectedResources.map(
          ({ id, name, thumbnail_url, title, type, url }) => (
            <Attach
              key={id}
              thumbnail_url={thumbnail_url}
              title={title || name}
              type={type}
              url={url}
            >
              <Icon
                className={styles.AttachRemoveIcon}
                type='close'
                onClick={() =>
                  this.setState({
                    selectedResources: this.state.selectedResources.filter(
                      resource => resource.id !== id
                    ),
                  })
                }
              />
            </Attach>
          )
        )}
      </div>
    );
  }

  render() {
    return (
      <React.Fragment>
        <Select
          className={styles.SelectInput}
          disabled={
            this.props.guide_mode === 'VIEW' && !this.props.is_modifying
          }
          placeholder='Add'
        >
          <Option value='1'>
            <Upload
              multiple
              accept='.png, .jpg, .jpeg, .mp3,.wav,.ogg,.mp4,.avi,.mov,.wmv,.pdf,.txt'
              action='/api/file'
              beforeUpload={() => false}
              className={this.props.className}
              listType='picture'
              onChange={this.props.onLocalAttach}
              onPreview={this.handlePreview}
              onRemove={this.props.onRemove}
              showUploadList={false}
            >
              From Local
            </Upload>
          </Option>
          <Option value='2' onClick={this.onResourceListModalOpen}>
            From Server
          </Option>
          {this.props.className && (
            <Option value='3' onClick={this.onGuideListModalOpen}>
              Attach Guide
            </Option>
          )}
        </Select>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <Modal
          centered
          destroyOnClose
          onCancel={this.onResourceListModalCancel}
          onOk={this.handleModalOk}
          visible={this.state.resourceListModalVisible}
          okButtonProps={{
            disabled: !this.state.selectedResources.length > 0,
            icon: 'plus',
          }}
          cancelButtonProps={{ icon: 'close' }}
          okText='Add'
          cancelText='Close'
          width='60%'
        >
          <AttachableResourceTable
            onSelect={this.handleSelect}
            selectedResources={this.state.selectedResources}
          />
          {/* {this.renderAttach()} */}
        </Modal>
        {this.state.guideListModalVisible && (
          <AttachGuideModal
            visible={this.state.guideListModalVisible}
            width='60%'
            onCancel={this.onGuideListModalCancel}
            onRowClick={this.handleGuideAttach}
          />
        )}
      </React.Fragment>
    );
  }
}

function mapStateToProps({ guide_mode, is_modifying }) {
  return {
    guide_mode,
    is_modifying,
  };
}

export default connect(mapStateToProps)(FileUploader);
