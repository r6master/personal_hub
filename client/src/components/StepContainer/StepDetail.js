import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Form, Icon, InputNumber, Upload } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import TaskDetail from './TaskDetail';
import { getBase64Async } from '../../utils/getBase64Async';
import { addTask, changeStepAttach, changeStepInput, selectStep, selectTask, selectToolbar } from '../../actions';
import styles from './StepContainer.module.css';

class StepDetail extends Component {
  constructor(props) {
    super(props);
    this.onSetPreviewModalVisibility = this.onSetPreviewModalVisibility.bind(this);
    this.onSetPreviewType = this.onSetPreviewType.bind(this);
    this.onSetPreviewUrl = this.onSetPreviewUrl.bind(this);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.stepRef = createRef();
  }

  componentDidMount() {
    this.onScrollToTaskDetail();
  }

  componentDidUpdate() {
    this.onScrollToTaskDetail();
  }

  onScrollToTaskDetail() {
    if (this.props.selected_toolbar === `list-step-${this.props.stepSequence}`) {
      this.stepRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }

  onSetPreviewModalVisibility(value) {
    this.setState({ previewModalVisible: value });
  }

  onSetPreviewType(type) {
    this.setState({ previewType: type });
  }

  onSetPreviewUrl(url) {
    this.setState({ previewUrl: url });
  }

  renderAttachments() {
    return this.props.attach.map(({ attach_title, attach_type, attach_url }) => (
      <div className={styles.AttachListItem} key={attach_url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={attach_type}
            url={`/resource/${attach_url}`}
          />
          <p>{attach_title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => {
              const newAttach = this.props.attach.filter(file => file.attach_url !== attach_url);
              this.props.changeStepAttach(newAttach, this.props.stepSequence);
            }}
          />
        )}
      </div>
    ));
  }

  renderTaskDetail() {
    return this.props.tasks.map(({ actions, attach, description, hasAttachments, newAttach, sequence, title, type }, index) => (
      <TaskDetail
        {...this.props}
        actions={actions}
        attach={attach}
        description={description}
        hasAttachments={hasAttachments}
        key={sequence}
        newAttach={newAttach}
        taskSequence={sequence}
        tasks={this.props.tasks}
        taskIndex={index}
        title={title}
        taskType={type}
      />
    ));
  }

  renderExpectedTime() {
    return (
      <Form.Item label='Expected Time (min)'>
        <InputNumber
          className={styles.Input}
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          min={0}
          max={100}
          onChange={value => this.props.changeStepInput('expected_time', value, this.props.stepSequence)}
          onFocus={e => e.target.select()}
          value={this.props.expectedTime}
        />
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Button
            ghost
            className={styles.CancelBtn}
            icon='close'
            shape='circle'
            size='small'
            type='danger'
            onClick={() => {
              this.props.changeStepInput('hasExpectedTime', false, this.props.stepSequence);
              this.props.changeStepInput('expected_time', 0, this.props.stepSequence)
            }}
          />
        )}
      </Form.Item>
    );
  }

  renderUpload() {
    return (
      <Form.Item className={styles.UploadForm} label='Attachment'>
        <div>
          <Upload
            multiple
            action='/api/job'
            beforeUpload={() => false}
            className='step-attachments'
            fileList={this.props.mode === 'VIEW' ? this.props.newAttach : this.props.attach}
            listType='picture'
            onChange={({ fileList }) => this.props.changeStepAttach(fileList, this.props.stepSequence, this.props.mode)}
            onPreview={({ originFileObj, type }) => {
              this.onSetPreviewType(type);
              this.onSetPreviewUrl(originFileObj.thumbUrl);
              this.onSetPreviewModalVisibility(true);
            }}
            onRemove={file => {
              const fileList = this.props.mode === 'VIEW' ? this.props.newAttach : this.props.attach;
              this.props.changeStepAttach(fileList.filter(({ uid }) => uid !== file.uid), this.props.stepSequence, this.props.mode);
            }}
            previewFile={async file => {
              const preview = await getBase64Async(file);
              file.thumbUrl = preview;
              if (file.type.includes('video')) return '/icon/video.png';
              if (file.type.includes('pdf')) return '/icon/pdf.png';
              return preview;
            }}
          >
            <Button
              ghost
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              icon='upload'
              type='primary'
            >
              Upload
            </Button>
          </Upload>
          {(this.props.mode === 'CREATE' || this.props.isModifying) && (
            <Button
              ghost
              className={styles.CancelAttachBtn}
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => {
                this.props.changeStepInput('hasAttachments', false, this.props.stepSequence);
                this.props.changeStepAttach([], this.props.stepSequence);
              }}
            />
          )}
        </div>
        <div className={styles.AttachContainer}>
          {(this.props.mode === 'VIEW' && this.props.attach) && this.renderAttachments()}
        </div>
      </Form.Item>
    );
  }

  renderToolbar() {
    return (
      <div className={styles.Toolbar}>
        <Button
          className={styles.ToolBtn}
          disabled={this.props.hasExpectedTime || this.props.expectedTime > 0}
          icon='clock-circle'
          shape='circle'
          size='small'
          onClick={() => this.props.changeStepInput('hasExpectedTime', true, this.props.stepSequence)}
        />
        <Button
          className={styles.ToolBtn}
          disabled={this.props.hasAttachments || this.props.attach.length > 0}
          icon='paper-clip'
          shape='circle'
          size='small'
          onClick={() => this.props.changeStepInput('hasAttachments', true, this.props.stepSequence)}
        />
        <Button
          className={styles.ToolBtn}
          disabled={this.props.tasks.length > 0}
          icon='cluster'
          shape='circle'
          size='small'
          onClick={() => this.props.addTask(this.props.stepSequence, 0)}
        />
      </div>
    );
  }

  render() {
    return (
      <div ref={this.stepRef}>
        <div
          className={`${styles.StepDetail} ${this.props.stepSequence === this.props.selected_step.sequence ? styles.ActiveStepDetail : ''}`}
          onClick={() => {
            this.props.selectStep(this.props.stepSequence, this.props.stepIndex);
            this.props.selectTask(this.props.stepSequence, '', '');
            this.props.selectToolbar(`detail-step-${this.props.stepSequence}`);
          }}
        >
          <Form.Item label='Title' required>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              onChange={e => this.props.changeStepInput('title', e.target.value, this.props.stepSequence)}
              value={this.props.title}
            />
          </Form.Item>
          <Form.Item label='Description'>
            <DebounceInput
              className={`ant-input ${(this.props.mode === 'VIEW' && !this.props.isModifying) && 'ant-input-disabled'} ${styles.Input}`}
              debounceTimeout={300}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              element='textarea'
              onChange={e => this.props.changeStepInput('description', e.target.value, this.props.stepSequence)}
              value={this.props.description}
            />
          </Form.Item>
          {(this.props.hasExpectedTime || this.props.expectedTime > 0) && this.renderExpectedTime()}
          {(this.props.hasAttachments || this.props.attach.length > 0) && this.renderUpload()}
          {this.renderTaskDetail()}
        </div>
        {(this.props.selected_toolbar === `detail-step-${this.props.stepSequence}` && (this.props.mode === 'CREATE' || this.props.isModifying)) && this.renderToolbar()}
        <AttachModal
          handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </div>
    );
  }
}

function mapStateToProps({ job, selected_step, selected_toolbar }) {
  return {
    job,
    selected_step,
    selected_toolbar
  };
};

export default connect(mapStateToProps, { addTask, changeStepAttach, changeStepInput, selectStep, selectTask, selectToolbar })(StepDetail);