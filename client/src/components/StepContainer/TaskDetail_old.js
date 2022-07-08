import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { Button, Card, Checkbox, Form, Icon, Input, Radio, Row } from 'antd';
import { TextField, Tooltip } from '@material-ui/core';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import ActionItem from './ActionItem';
import FileUploader from '../FileUploader';
import Toolbar from '../Toolbar';
import {
    addAction,
    addTask,
    addTaskAttach,
    addTaskAttachFromServer,
    addGuideToTask,
    changeTaskAttachTitle,
    changeTaskInput,
    deleteAllTaskAttach,
    deleteTaskAttach,
    deleteTask,
    selectTask,
    selectToolbar,
} from '../../actions';
import styles from './StepContainer.module.css';

const { TextArea } = Input;

class TaskDetail extends Component {
    constructor(props) {
        super(props);
        this.state = {
            previewModalVisible: false,
            previewType: null,
            previewUrl: null,
        };
        this.onSetPreviewModalVisibility = this.onSetPreviewModalVisibility.bind(this);
        this.handleDetailClick = this.handleDetailClick.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        this.handleMandatoryChange = this.handleMandatoryChange.bind(this);
        this.taskRef = createRef();
    }

    componentDidMount() {
        this.onScrollToTask();
    }

    componentDidUpdate() {
        this.onScrollToTask();
    }

    // 선택된 테스크로 스크롤 자동이동
    onScrollToTask() {
        if (
            this.taskRef.current &&
            this.props.selected_toolbar ===
                `list-step-${this.props.stepSequence}-task-${this.props.taskSequence}`
        ) {
            this.taskRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }

    onScrollToNewTask() {
        const activeTask = document.getElementById('active-task-detail');
        activeTask.scrollIntoView({ behavior: 'smooth' });
    }

    onSetPreviewModalVisibility(value) {
        this.setState({ previewModalVisible: value });
    }

    handleDetailClick(e) {
        e.stopPropagation();
        this.props.selectTask(
            this.props.stepSequence,
            this.props.taskSequence,
            this.props.taskIndex,
        );
        this.props.selectToolbar(
            `detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}`,
        );
    }

    handleInputChange(e) {
        this.props.changeTaskInput(
            e.target.name,
            e.target.value,
            this.props.taskSequence,
            this.props.stepSequence,
        );
    }

    handleMandatoryChange() {
        this.props.changeTaskInput(
            'is_mandatory',
            false,
            this.props.taskSequence,
            this.props.stepSequence,
        );
    }

    renderAttaches(data) {
        return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
            <Attach
                key={uid}
                thumbnail_url={thumbnail_url}
                title={title || name}
                type={type}
                url={url}
            >
                {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
                    <Icon
                        className={styles.AttachRemoveIcon}
                        type="close"
                        onClick={() =>
                            this.props.deleteTaskAttach(
                                uid,
                                this.props.taskSequence,
                                this.props.stepSequence,
                            )
                        }
                    />
                )}
                <TextField
                    value={title}
                    InputProps={{
                        disableUnderline: true,
                        readOnly:
                            this.props.guide_mode === 'CREATE' || this.props.is_modifying
                                ? false
                                : true,
                    }}
                    onChange={e =>
                        this.props.changeTaskAttachTitle({
                            uid,
                            stepSequence: this.props.stepSequence,
                            taskSequence: this.props.taskSequence,
                            title: e.target.value,
                        })
                    }
                />
            </Attach>
        ));
    }

    renderActionItem() {
        return this.props.actions.map(({ result, sequence, title }, index) => (
            <ActionItem
                actionIndex={index}
                actionSequence={sequence}
                isReport={this.props.isReport}
                key={index}
                multiple={false}
                result={result}
                stepSequence={this.props.stepSequence}
                taskSequence={this.props.taskSequence}
                taskType={this.props.taskType}
                title={title}
            />
        ));
    }

    renderRadioActionItem() {
        return this.props.actions.map(({ result, sequence, title }, index) => (
            <div className={styles.RadioContainer} key={index}>
                <Radio disabled checked={result === 'true'} value={result || ''} />
                <ActionItem
                    actionIndex={index}
                    actionSequence={sequence}
                    isReport={this.props.isReport}
                    key={index}
                    multiple={true}
                    stepSequence={this.props.stepSequence}
                    taskSequence={this.props.taskSequence}
                    taskType={this.props.taskType}
                    title={title}
                />
            </div>
        ));
    }

    renderCheckActionItem() {
        return this.props.actions.map(({ result, sequence, title }, index) => (
            <div className={styles.CheckContainer} key={index}>
                <Checkbox
                    disabled
                    checked={result === 'true'}
                    value={result || ''}
                    className={styles.ActionCheckbox}
                />
                <ActionItem
                    actionIndex={index}
                    actionSequence={sequence}
                    isReport={this.props.isReport}
                    key={index}
                    multiple={true}
                    stepSequence={this.props.stepSequence}
                    taskSequence={this.props.taskSequence}
                    taskType={this.props.taskType}
                    title={title}
                />
            </div>
        ));
    }

    renderUpload() {
        return (
            <Form.Item label="Attachment">
                <div>
                    <FileUploader
                        className="task-attachments"
                        onLocalAttach={({ file }) =>
                            this.props.addTaskAttach(
                                file,
                                this.props.taskSequence,
                                this.props.stepSequence,
                            )
                        }
                        onServerAttach={file =>
                            this.props.addTaskAttachFromServer(
                                file,
                                this.props.taskSequence,
                                this.props.stepSequence,
                            )
                        }
                        onGuideAttach={guide =>
                            this.props.addGuideToTask(
                                guide,
                                this.props.taskSequence,
                                this.props.stepSequence,
                            )
                        }
                        onRemove={file =>
                            this.props.deleteTaskAttach(
                                file.uid,
                                this.props.taskSequence,
                                this.props.stepSequence,
                            )
                        }
                    />
                    {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
                        <Button
                            ghost
                            className={styles.CancelAttachBtn}
                            icon="close"
                            shape="circle"
                            size="small"
                            type="danger"
                            onClick={() => {
                                this.props.changeTaskInput(
                                    'has_attachments',
                                    false,
                                    this.props.taskSequence,
                                    this.props.stepSequence,
                                );
                                this.props.deleteAllTaskAttach(
                                    this.props.taskSequence,
                                    this.props.stepSequence,
                                );
                            }}
                        />
                    )}
                </div>
                <Row className={styles.AttachRow} type="flex">
                    {this.renderAttaches(this.props.attaches)}
                </Row>
            </Form.Item>
        );
    }

    renderToolbar() {
        const tools = [
            {
                description: 'Add Task',
                disabled: false,
                url: '/icon/plus.png',
                onClick: async e => {
                    e.stopPropagation();
                    await this.props.addTask(this.props.stepSequence, this.props.taskSequence);
                    await this.props.selectTask(
                        this.props.stepSequence,
                        this.props.taskSequence + 1,
                        this.props.taskIndex + 1,
                    );
                    await this.props.selectToolbar(
                        `detail-step-${this.props.stepSequence}-task-${
                            this.props.taskSequence + 1
                        }`,
                    );
                    this.onScrollToNewTask();
                },
            },
            {
                description: 'Remove Task',
                disabled: false,
                url: '/icon/minus.png',
                onClick: async e => {
                    e.stopPropagation();
                    await this.props.deleteTask(this.props.stepSequence, this.props.taskIndex);
                    await this.props.selectTask(this.props.stepSequence, '', '');
                    await this.props.selectToolbar('');
                },
            },
            {
                description: 'Mandatory Task',
                disabled: this.props.isMandatory,
                url: '/icon/flag.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.changeTaskInput(
                        'is_mandatory',
                        true,
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Attachment',
                disabled: this.props.hasAttachments || this.props.attaches.length > 0,
                url: '/icon/paper-clip.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.changeTaskInput(
                        'has_attachments',
                        true,
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Radio',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/radio.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'RADIO',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Checkbox',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/checkbox.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'CHECK',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Text',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/text.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'TEXT',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Number',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/number.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'NUMBER',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Photo',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/photo.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'PHOTO',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Video',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/video.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'VIDEO',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
            {
                description: 'Add Barcode',
                disabled: this.props.taskType !== 'NONE',
                url: '/icon/barcode.png',
                onClick: e => {
                    e.stopPropagation();
                    this.props.addAction(this.props.stepSequence, this.props.taskSequence, 0);
                    this.props.changeTaskInput(
                        'type',
                        'BARCODE',
                        this.props.taskSequence,
                        this.props.stepSequence,
                    );
                },
            },
        ];
        return (
            <Toolbar
                type="TASK"
                tools={this.props.guide_type === 'CHECKLIST' ? tools : tools.slice(0, 4)}
            />
        );
    }

    render() {
        return (
            <div ref={this.taskRef}>
                <Card
                    id={
                        this.props.stepSequence === this.props.selected_task.stepSequence &&
                        this.props.taskSequence === this.props.selected_task.taskSequence
                            ? 'active-task-detail'
                            : null
                    }
                    className={`
          ${styles.FadeIn} 
          ${
              this.props.stepSequence === this.props.selected_task.stepSequence &&
              this.props.taskSequence === this.props.selected_task.taskSequence
                  ? styles.ActiveTaskDetail
                  : ''
          }
          `}
                    onClick={this.handleDetailClick}
                >
                    <Form.Item>{`Task ${this.props.taskSequence} of ${this.props.tasks.length}`}</Form.Item>
                    <Form.Item label="Title" required>
                        <TextArea
                            autoSize
                            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                            name="title"
                            onChange={this.handleInputChange}
                            value={this.props.title}
                        />
                    </Form.Item>
                    <Form.Item label="Description">
                        <TextArea
                            autoSize
                            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                            name="description"
                            onChange={this.handleInputChange}
                            value={this.props.description}
                        />
                    </Form.Item>
                    {(this.props.hasAttachments || this.props.attaches.length > 0) &&
                        this.renderUpload()}
                    {this.props.isMandatory && (
                        <Form.Item className={styles.UploadForm} label="Mandatory">
                            <Tooltip title="This task is mandatory">
                                <img src="/icon/flag.png" alt="flag" width={24} />
                            </Tooltip>
                            {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
                                <Button
                                    ghost
                                    className={styles.CancelBtn}
                                    icon="close"
                                    shape="circle"
                                    size="small"
                                    type="danger"
                                    onClick={this.handleMandatoryChange}
                                />
                            )}
                        </Form.Item>
                    )}
                    {this.props.actions.length > 0 && (
                        <Form.Item
                            className={`${
                                this.props.taskType === 'PHOTO' && this.props.isReport
                                    ? ''
                                    : styles.UploadForm
                            }`}
                            label="Actions"
                        >
                            {this.props.taskType === 'RADIO'
                                ? this.renderRadioActionItem()
                                : this.props.taskType === 'CHECK'
                                ? this.renderCheckActionItem()
                                : this.renderActionItem()}
                        </Form.Item>
                    )}
                </Card>
                {this.props.selected_toolbar ===
                    `detail-step-${this.props.stepSequence}-task-${this.props.taskSequence}` &&
                    (this.props.guide_mode === 'CREATE' || this.props.is_modifying) &&
                    this.renderToolbar()}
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

function mapStateToProps({ guide, guide_mode, is_modifying, selected_task, selected_toolbar }) {
    return {
        guide_mode,
        is_modifying,
        selected_task,
        selected_toolbar,
        guide_type: guide.data.type,
    };
}

export default connect(mapStateToProps, {
    addAction,
    addTask,
    addTaskAttach,
    addTaskAttachFromServer,
    addGuideToTask,
    changeTaskAttachTitle,
    changeTaskInput,
    deleteAllTaskAttach,
    deleteTaskAttach,
    deleteTask,
    selectTask,
    selectToolbar,
})(TaskDetail);
