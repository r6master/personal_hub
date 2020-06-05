import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Button, Form, Icon, InputNumber } from 'antd';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import FileUploader from '../FileUploader';
import GuideUploader from '../GuideUploader';
import TaskDetail from './TaskDetail';
import Toolbar from '../Toolbar';
import {
  addTask,
  changeStepAttach,
  changeStepAttachFromServer,
  changeStepGuideUpload,
  changeStepInput,
  deleteStepAttachFromServer,
  deleteStepGuideUpload,
  selectStep,
  selectTask,
  selectToolbar
} from '../../actions';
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

  renderAttaches(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => {
              const fileList = data.filter(file => file.url !== url);
              this.props.changeStepAttach(fileList, this.props.stepSequence);
            }}
          />
        )}
      </div>
    ));
  }

  renderAttachesFromServer(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        <Icon
          className={styles.AttachRemoveIcon}
          type='delete'
          onClick={() => this.props.deleteStepAttachFromServer(url, this.props.stepSequence)}
        />
      </div>
    ));
  }

  renderGuideAttaches(data) {
    return data.map(({ guide_id, title }) => (
      <div className={styles.AttachListItem} key={guide_id}>
        <h1>{title}</h1>
        <Icon
          style={{ color: 'red' }}
          type='delete'
          onClick={() => this.props.deleteStepGuideUpload(guide_id, this.props.stepSequence)}
        />
      </div>
    ));
  }

  renderTaskDetail() {
    return this.props.tasks.map(({ actions, attaches, attaches_from_server, description, guide_attaches, hasAttachments, new_attaches, sequence, title, type }, index) => (
      <TaskDetail
        {...this.props}
        actions={actions}
        attaches={attaches}
        attachesFromServer={attaches_from_server}
        description={description}
        guideAttaches={guide_attaches}
        hasAttachments={hasAttachments}
        key={sequence}
        newAttaches={new_attaches}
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
        <div className={styles.FileUploaderContainer}>
          <FileUploader
            className='step-attachments'
            fileList={this.props.mode === 'VIEW' ? this.props.newAttaches : this.props.attaches}
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onLocalAttachChange={({ fileList }) => this.props.changeStepAttach(fileList, this.props.stepSequence, this.props.mode)}
            onServerAttachChange={file => this.props.changeStepAttachFromServer(file, this.props.stepSequence, this.props.mode)}
            onRemove={file => {
              const fileList = this.props.mode === 'VIEW' ? this.props.newAttaches : this.props.attaches;
              this.props.changeStepAttach(fileList.filter(({ uid }) => uid !== file.uid), this.props.stepSequence, this.props.mode);
            }}
          />
          <GuideUploader
            isModifying={this.props.isModifying}
            mode={this.props.mode}
            onGuideUploadChange={guide => this.props.changeStepGuideUpload(guide, this.props.stepSequence)}
          />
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
          {(this.props.mode === 'VIEW' && this.props.attaches) ? this.renderAttaches(this.props.attaches) : this.renderAttachesFromServer(this.props.attachesFromServer)}
          {this.renderGuideAttaches(this.props.guideAttaches)}
        </div>
      </Form.Item>
    );
  }

  renderToolbar() {
    const tools = [
      {
        disabled: this.props.hasExpectedTime || this.props.expectedTime > 0,
        icon: 'clock-circle',
        onClick: () => this.props.changeStepInput('hasExpectedTime', true, this.props.stepSequence)
      },
      {
        disabled: this.props.hasAttachments || this.props.attaches.length > 0,
        icon: 'paper-clip',
        onClick: () => this.props.changeStepInput('hasAttachments', true, this.props.stepSequence)
      },
      {
        disabled: this.props.tasks.length > 0,
        icon: 'cluster',
        onClick: () => this.props.addTask(this.props.stepSequence, 0)
      }
    ];
    return <Toolbar tools={tools} />;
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
          {(this.props.hasAttachments || this.props.attaches.length > 0) && this.renderUpload()}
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

export default connect(
  mapStateToProps,
  {
    addTask,
    changeStepAttach,
    changeStepAttachFromServer,
    changeStepGuideUpload,
    changeStepInput,
    deleteStepAttachFromServer,
    deleteStepGuideUpload,
    selectStep,
    selectTask,
    selectToolbar
  })(StepDetail);