import React, { Component } from 'react';
import { connect } from 'react-redux';
import { SortableElement, SortableHandle } from 'react-sortable-hoc';
import { Button, Collapse, Divider, Form, Icon, Input, InputNumber, Upload } from 'antd';
import { MdDragHandle } from 'react-icons/md';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import TaskItem from './TaskItem';
import { getBase64Async } from '../../utils/getBase64Async';
import { addStep, addTask, changeStepAttach, changeStepInput, deleteStep } from '../../actions';
import styles from './StepContainer.module.css';

const { Panel } = Collapse;
const { TextArea } = Input;

const DragHandle = SortableHandle(() => <MdDragHandle className={styles.DragIcon} />);

class StepItem extends Component {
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

  renderUpload() {
    return (
      <Upload
        multiple
        action='/api/job'
        beforeUpload={() => false}
        className='step-attachments'
        fileList={this.props.type === 'VIEW' ? this.props.newAttach : this.props.attach}
        listType='picture'
        onChange={({ fileList }) => {
          // this.props.onStepAttachChange(fileList, this.props.stepSequence);
          this.props.changeStepAttach(fileList, this.props.stepSequence);
        }}
        onPreview={({ originFileObj, type }) => {
          this.onSetPreviewType(type);
          this.onSetPreviewUrl(originFileObj.thumbUrl);
          this.onSetPreviewModalVisibility(true);
        }}
        onRemove={file => {
          const newAttach = this.props.type === 'VIEW' ? this.props.newAttach.filter(({ uid }) => uid !== file.uid) : this.props.attach.filter(({ uid }) => uid !== file.uid);
          // this.props.onStepAttachChange(newAttach, this.props.stepSequence);
          this.props.changeStepAttach(newAttach, this.props.stepSequence);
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
          disabled={this.props.type === 'VIEW' && !this.props.isModifying}
          icon='upload'
          type='primary'
        >
          Upload
      </Button>
      </Upload>
    );
  }

  renderAttachments() {
    return this.props.attach.map(({ attach_title, attach_type, attach_url }) => (
      <div className={styles.AttachListItem} key={attach_url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={attach_type}
            url={`/resource/${attach_type}/${attach_url}`}
          />
          <p>{attach_title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => {
              const newAttach = this.props.attach.filter(({ uid }) => uid !== attach_url);
              // this.props.onStepAttachChange(newAttach, this.props.stepSequence, 'VIEW');
              this.props.changeStepAttach(newAttach, this.props.stepSequence, 'VIEW');
            }}
          />
        )}
      </div>
    ));
  }

  renderAddTaskBtn() {
    return (
      <Button
        disabled={this.props.type === 'VIEW' && !this.props.isModifying}
        ghost
        icon='plus'
        type='primary'
        onClick={() => {
          // this.props.onTaskAdd(this.props.stepSequence, 0);
          this.props.addTask(this.props.stepSequence, 0);
        }}
      >
        Add Task
      </Button>
    );
  }

  renderTaskItem() {
    return this.props.tasks.map(({ actions, attach, description, newAttach, sequence, title, type }, i) => (
      <TaskItem
        {...this.props}
        actions={actions}
        attach={attach}
        description={description}
        key={sequence}
        newAttach={newAttach}
        taskSequence={sequence}
        tasks={this.props.tasks}
        taskIndex={i}
        title={title}
        taskType={type}
      />
    ));
  }

  render() {
    return (
      <Panel
        {...this.props}
        className={styles.FadeIn}
        header={<span className='dragging-header'>Step #{this.props.stepSequence} ({this.props.tasks.length})</span>}
        extra={
          <>
            {this.props.steps.data.length > 1 && (this.props.type === 'CREATE' || this.props.isModifying) && <DragHandle />}
            <Button
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              icon='plus'
              shape='circle'
              size='small'
              onClick={e => {
                e.stopPropagation();
                // this.props.onStepAdd();
                this.props.addStep(this.props.stepIndex)
              }}
            />
            <Divider type='vertical' />
            <Button
              disabled={this.props.type === 'VIEW' && !this.props.isModifying}
              icon='minus'
              shape='circle'
              size='small'
              type='danger'
              onClick={e => {
                e.stopPropagation();
                // this.props.onStepDelete();
                this.props.deleteStep(this.props.stepIndex)
              }}
            />
          </>
        }
      >
        <Form.Item label='Name' required>
          <Input
            className={styles.Input}
            disabled={this.props.type === 'VIEW' && !this.props.isModifying}
            onChange={(e) => {
              // this.props.onStepInputChange('title', e.target.value, this.props.stepSequence);
              this.props.changeStepInput('title', e.target.value, this.props.stepSequence);
            }}
            value={this.props.title}
          />
        </Form.Item>
        <Form.Item label='Description'>
          <TextArea
            className={styles.Input}
            disabled={this.props.type === 'VIEW' && !this.props.isModifying}
            onChange={e => {
              // this.props.onStepInputChange('description', e.target.value, this.props.stepSequence);
              this.props.changeStepInput('description', e.target.value, this.props.stepSequence);
            }}
            value={this.props.description}
          />
        </Form.Item>
        <Form.Item label='Expected Time (min)'>
          <InputNumber
            className={styles.Input}
            disabled={this.props.type === 'VIEW' && !this.props.isModifying}
            min={0}
            max={100}
            onChange={value => {
              // this.props.onStepInputChange('expected_time', value, this.props.stepSequence);
              this.props.changeStepInput('expected_time', value, this.props.stepSequence);
            }}
            onFocus={e => e.target.select()}
            value={this.props.expectedTime}
          />
        </Form.Item>
        <Form.Item label={(this.props.type === 'VIEW' && (this.props.isModifying || this.props.attach.length > 0)) ? 'Attachment' : ''}>
          {(this.props.type === 'CREATE' || this.props.isModifying) && this.renderUpload()}
          {(this.props.type === 'VIEW' && this.props.attach) && this.renderAttachments()}
        </Form.Item>
        {((this.props.type === 'CREATE' || this.props.isModifying) && this.props.tasks.length === 0) && this.renderAddTaskBtn()}
        {this.renderTaskItem()}
        <AttachModal
          handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
      </Panel>
    );
  }
}

function mapStateToProps({ steps }) {
  return {
    steps
  };
};

export default connect(mapStateToProps, { addStep, addTask, changeStepAttach, changeStepInput, deleteStep })(SortableElement(StepItem));